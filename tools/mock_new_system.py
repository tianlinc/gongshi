# -*- coding: utf-8 -*-
"""
本地 mock 版新工时系统，用于端到端联调（不接触真实系统、不需要真实密码）。

模拟的行为与真实系统一致的关键点：
  - 登录：OAuth2 password 模式，password 参数用 AES-CFB/NoPadding（IV=key）加密，
    mock 端**真的解密**并校验密码，从而验证客户端加密实现是否正确
  - 业务响应统一 {code, msg, data, ok}，失败为 HTTP 200 + code=1
  - 补填窗口 / 未来日期 / 重复记录 / 提交后不可改，四道校验都实现
"""
import base64
import json
import threading
from datetime import datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

from Crypto.Cipher import AES

KEY = b'pigxpigxpigxpigx'
USERNAME = 'tester'
PASSWORD = 'secret123'
TOKEN = 'mock-token-123456'
TENANT = '1'
BACKFILL_DAYS = 3


def decrypt_password(value: str) -> str:
    raw = base64.b64decode(value)
    return AES.new(KEY, AES.MODE_CFB, iv=KEY, segment_size=128).decrypt(raw).decode('utf-8')


def monday_of(d):
    return (d - timedelta(days=d.weekday())).strftime('%Y-%m-%d')


class State:
    def __init__(self):
        self.records = []
        self.next_id = 5000

    def window(self):
        today = datetime.now().date()
        return today - timedelta(days=BACKFILL_DAYS - 1), today


STATE = State()


class Handler(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    # ---------------- 工具 ----------------
    def log_message(self, *args):
        pass

    def _send(self, payload, status=200):
        body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json;charset=UTF-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _ok(self, data=None):
        self._send({'code': 0, 'msg': None, 'data': data, 'ok': True})

    def _fail(self, msg):
        self._send({'code': 1, 'msg': msg, 'data': None, 'ok': False})

    def _body(self):
        length = int(self.headers.get('Content-Length') or 0)
        if not length:
            return {}
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode('utf-8'))
        except Exception:      # noqa: BLE001
            return {}

    def _authed(self):
        return self.headers.get('Authorization') == 'Bearer ' + TOKEN

    # ---------------- 路由 ----------------
    def do_GET(self):
        parsed = urlparse(self.path)
        path, query = parsed.path, parse_qs(parsed.query)

        if path == '/api/admin/param/publicValue/PJT_TIMESHEET_BACKFILL_DAYS':
            return self._ok(str(BACKFILL_DAYS))
        if not self._authed():
            return self._send({'code': 1, 'msg': '无效令牌', 'ok': False}, status=401)

        if path == '/api/admin/user/info':
            return self._ok({'userId': '1001', 'username': USERNAME, 'tenantId': TENANT})

        if path == '/api/project/timesheet/weekly-matrix':
            week_start = (query.get('weekStart') or [monday_of(datetime.now().date())])[0]
            start = datetime.strptime(week_start, '%Y-%m-%d')
            days = [(start + timedelta(days=i)).strftime('%Y-%m-%d') for i in range(7)]
            cells = [None] * 7
            for rec in STATE.records:
                if rec['workDate'] in days:
                    cells[days.index(rec['workDate'])] = {
                        'id': rec['id'], 'hours': rec['workHours'],
                        'desc': rec['workDesc'], 'status': rec['status'], 'confirmFlag': '0',
                    }
            rows = []
            if days[0] == monday_of(datetime.now().date()):
                rows.append({
                    'taskId': 'task-1', 'taskName': '端到端测试任务',
                    'projectName': '测试项目', 'projectId': 'proj-1',
                    'status': 'IN_PROGRESS', 'startDate': '2026-01-01',
                    'endDate': '2026-12-31', 'taskDisabled': False, 'cells': cells,
                })
            return self._ok({'weekStart': week_start, 'days': days, 'rows': rows})

        if path == '/api/project/timesheet/my':
            return self._ok({'records': STATE.records, 'total': len(STATE.records)})

        return self._send({'timestamp': '', 'status': 404, 'error': 'Not Found',
                           'path': path}, status=404)

    def do_POST(self):
        parsed = urlparse(self.path)
        path, query = parsed.path, parse_qs(parsed.query)

        # 登录：不校验 token，但要校验 Basic 与**解密后的密码**
        if path == '/api/auth/oauth2/token':
            auth = self.headers.get('Authorization') or ''
            if auth != 'Basic ' + base64.b64encode(b'pig:pig').decode():
                return self._send({'error': 'invalid_client'}, status=401)
            length = int(self.headers.get('Content-Length') or 0)
            form = parse_qs(self.rfile.read(length).decode('utf-8')) if length else {}
            try:
                plain = decrypt_password((form.get('password') or [''])[0])
            except Exception:      # noqa: BLE001
                return self._send({'error': 'invalid_request',
                                   'error_description': 'password decrypt failed'}, status=400)
            if (query.get('username') or [''])[0] != USERNAME or plain != PASSWORD:
                return self._send({'error': 'invalid_grant',
                                   'error_description': '用户名或密码错误'}, status=401)
            return self._send({
                'access_token': TOKEN, 'refresh_token': 'refresh', 'expires_in': 43200,
                'token_type': 'bearer', 'username': USERNAME, 'user_id': '1001',
            })

        if not self._authed():
            return self._send({'code': 1, 'msg': '无效令牌', 'ok': False}, status=401)

        if path == '/api/project/timesheet':
            return self._create(self._body())

        if path == '/api/project/timesheet/submit':
            ids = {str(i) for i in (self._body().get('timesheetIds') or [])}
            for rec in STATE.records:
                if rec['id'] in ids:
                    rec['status'] = 'SUBMITTED'
            return self._ok(None)

        return self._send({'timestamp': '', 'status': 404, 'error': 'Not Found',
                           'path': path}, status=404)

    def do_PUT(self):
        path = urlparse(self.path).path
        if not self._authed():
            return self._send({'code': 1, 'msg': '无效令牌', 'ok': False}, status=401)
        if path == '/api/project/timesheet':
            return self._update(self._body())
        return self._send({'status': 404, 'error': 'Not Found', 'path': path}, status=404)

    def do_DELETE(self):
        path = urlparse(self.path).path
        if not self._authed():
            return self._send({'code': 1, 'msg': '无效令牌', 'ok': False}, status=401)
        if path.startswith('/api/project/timesheet/'):
            rid = path.rsplit('/', 1)[-1]
            for rec in list(STATE.records):
                if rec['id'] == rid:
                    if rec['status'] in ('SUBMITTED', 'APPROVED'):
                        return self._fail('当前状态不允许删除')
                    STATE.records.remove(rec)
                    return self._ok(None)
            return self._fail('记录不存在')
        return self._send({'status': 404, 'error': 'Not Found', 'path': path}, status=404)

    # ---------------- 业务校验（与真实系统对齐）----------------
    def _validate(self, body):
        earliest, today = STATE.window()
        try:
            work_date = datetime.strptime(body.get('workDate') or '', '%Y-%m-%d').date()
        except ValueError:
            return '日期格式错误'
        if work_date > today:
            return '不能填报未来日期的工时'
        if work_date < earliest:
            return f'只能补填{BACKFILL_DAYS}天内的工时'
        return None

    def _create(self, body):
        err = self._validate(body)
        if err:
            return self._fail(err)
        for rec in STATE.records:
            if (rec['wbsTaskId'] == body.get('wbsTaskId')
                    and rec['workDate'] == body.get('workDate')):
                return self._fail('该任务当日已填报工时')
        STATE.next_id += 1
        rid = str(STATE.next_id)
        STATE.records.append({
            'id': rid,
            'wbsTaskId': body.get('wbsTaskId'),
            'workDate': body.get('workDate'),
            'workHours': body.get('workHours'),
            'workDesc': body.get('workDesc'),
            'completion': body.get('completion'),
            'status': 'DRAFT',
        })
        return self._ok(rid)

    def _update(self, body):
        err = self._validate(body)
        if err:
            return self._fail(err)
        for rec in STATE.records:
            if rec['id'] == str(body.get('id')):
                if rec['status'] in ('SUBMITTED', 'APPROVED'):
                    return self._fail('当前状态不允许修改')
                rec.update({'workDate': body.get('workDate'),
                            'workHours': body.get('workHours'),
                            'workDesc': body.get('workDesc'),
                            'completion': body.get('completion')})
                return self._ok(None)
        return self._fail('记录不存在')


def start(port=8899):
    """在后台线程启动 mock 服务，返回 server 对象（调用方可 shutdown）。"""
    server = ThreadingHTTPServer(('127.0.0.1', port), Handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server


if __name__ == '__main__':
    srv = start()
    print('[OK] mock 新工时系统已启动 http://127.0.0.1:8899 '
          f'（账号 {USERNAME} / {PASSWORD}）')
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        srv.shutdown()
