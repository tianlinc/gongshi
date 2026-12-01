# -*- coding: utf-8 -*-
"""
新工时系统客户端（10.111.36.3:8888，pig4cloud + Vue3）。

替代原来的 RDMClient（10.111.36.3:2029，JSF + Playwright）。对外方法名与
RDMClient 保持一致，Flask 路由和前端模板无需改动。

与 RDM 的关键差异：
  1. 登录是 OAuth2（password 模式），密码用 AES-CFB/NoPadding 前端加密，
     密钥和 IV 都取自前端 .env 的 VITE_PWD_ENC_KEY。
  2. 任务列表来自 weekly-matrix（按周返回「我能填的任务 × 7 天」），
     不再需要 Playwright 抓 JSF 表格。
  3. 写工时是两段式：先 POST/PUT 建草稿，再 POST /submit 提交审批。
     **提交后不可修改、不可删除**，只能等项目经理驳回。
  4. 补填窗口由服务端强校验（PJT_TIMESHEET_BACKFILL_DAYS，含今天），
     客户端只能提前拦截给出友好提示，绕不过去。
"""

import base64
import json
import logging
import os
import threading
import time
from datetime import datetime, timedelta

import requests
from Crypto.Cipher import AES

import rdm_config

log = logging.getLogger(__name__)

# 前端 .env 里写死的常量（摘自 VITE_PWD_ENC_KEY / VITE_OAUTH2_PASSWORD_CLIENT）
PWD_ENC_KEY = b'pigxpigxpigxpigx'          # 16 字节，同时作为 IV
OAUTH_BASIC = 'Basic ' + base64.b64encode(b'pig:pig').decode()   # cGlnOnBpZw==
TENANT_ID = '1'

# 任务状态：新系统枚举 -> 中文
STATUS_TEXT_MAP = {
    'UNRELEASED': '未发布',
    'NOT_STARTED': '未启动',
    'IN_PROGRESS': '进行中',
    'PAUSED': '已暂停',
    'PENDING_REVIEW': '待评审',
    'CLOSED': '已关闭',
}
# 旧前端按 status_code 上色（RN 进行中 / NR 未启动），保持同一套色值
STATUS_CODE_MAP = {
    'UNRELEASED': 'NR',
    'NOT_STARTED': 'NR',
    'IN_PROGRESS': 'RN',
    'PAUSED': 'PA',
    'PENDING_REVIEW': 'PR',
    'CLOSED': 'CL',
}
# 可以填报的任务状态
FILLABLE_STATUS = {'UNRELEASED', 'NOT_STARTED', 'IN_PROGRESS', 'PAUSED'}

# 已提交/已通过后，普通用户不能改
LOCKED_STATUS = {'SUBMITTED', 'APPROVED'}

RECORD_STATUS_TEXT = {
    'DRAFT': '草稿',
    'SUBMITTED': '提交待审批',
    'APPROVED': '审批通过',
    'REJECTED': '被驳回',
}

TASK_CACHE_TTL = 4 * 3600       # 与 RDM 版一致：任务缓存 4 小时
WINDOW_CACHE_TTL = 600          # 补填天数缓存 10 分钟
RECORD_CACHE_TTL = 15           # 记录列表进程内缓存（批量提交期间复用）


class NewSystemError(RuntimeError):
    """业务错误（服务端 code=1 或本地校验拦截），message 直接给用户看。"""


def normalize_to_monday(date_str: str) -> str:
    """把任意日期规整到所在周的周一（YYYY-MM-DD）。"""
    try:
        d = datetime.strptime(date_str, '%Y-%m-%d')
    except (TypeError, ValueError):
        raise ValueError(f'日期格式错误，应为 YYYY-MM-DD：{date_str!r}')
    return (d - timedelta(days=d.weekday())).strftime('%Y-%m-%d')


class NewTimesheetClient:
    """新工时系统客户端。方法签名与 RDMClient 对齐，便于 app.py 无缝切换。"""

    system = 'new'
    system_name = '新工时系统'

    def __init__(self, base_url=None):
        base = (base_url or rdm_config.get_new_base_url()).rstrip('/')
        # 允许配置成 http://host:8888 或 http://host:8888/api
        self.base_url = base
        self.api_base = base if base.endswith('/api') else base + '/api'

        self.session = requests.Session()
        # 内网直连，跳过系统代理（与 RDMClient 一致）
        self.session.trust_env = False
        self.session.headers.update({
            'User-Agent': ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
                           'AppleWebKit/537.36 (KHTML, like Gecko) '
                           'Chrome/120.0.0.0 Safari/537.36'),
            'Accept-Language': 'zh-CN,zh;q=0.9',
            'Accept': 'application/json, text/plain, */*',
        })

        self.token = ''
        self.token_deadline = 0.0
        self.username = ''
        self.user_id = ''
        self._password = ''          # 仅保存在内存，用于 token 过期自动重登
        self._window_days = None
        self._window_ts = 0.0
        self._record_cache = {}      # (task_id, date) -> record，submit_day 内复用
        self._all_records = None     # 全量记录短缓存，避免批量提交时反复拉列表
        self._all_records_ts = 0.0
        self._records_lock = threading.Lock()   # Flask threaded=True，防并发重复拉取

    # ------------------------------------------------------------------
    # 加密 / 登录
    # ------------------------------------------------------------------
    def encrypt_password(self, password: str) -> str:
        """AES-CFB/NoPadding，IV 等于 key，输出 base64 —— 与前端 CryptoJS 等价。"""
        cipher = AES.new(PWD_ENC_KEY, AES.MODE_CFB, iv=PWD_ENC_KEY, segment_size=128)
        raw = cipher.encrypt(password.encode('utf-8'))
        return base64.b64encode(raw).decode('ascii')

    def login(self, username, password):
        """OAuth2 password 模式登录，返回 {'success': bool, 'message': str}。"""
        username = (username or '').strip()
        password = password or ''
        if not username or not password:
            return {'success': False, 'message': '用户名或密码不能为空'}

        self.username = username
        self._password = password

        try:
            resp = self.session.post(
                f'{self.api_base}/auth/oauth2/token',
                params={
                    'username': username,
                    'grant_type': 'password',
                    'scope': 'server',
                },
                data={'password': self.encrypt_password(password)},
                headers={
                    'Authorization': OAUTH_BASIC,
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'skipToken': 'true',
                    'skipTenant': 'true',
                    'Enc-Flag': 'false',
                },
                timeout=20,
            )
        except requests.RequestException as e:
            return {'success': False, 'message': f'无法连接工时系统：{e}'}

        if resp.status_code != 200:
            return {'success': False,
                    'message': self._login_error(resp)}

        try:
            payload = resp.json()
        except ValueError:
            return {'success': False, 'message': '登录响应异常（非 JSON）'}

        token = payload.get('access_token')
        if not token:
            return {'success': False,
                    'message': payload.get('msg') or '登录失败：未返回 token'}

        self.token = token
        expires_in = payload.get('expires_in') or 43200
        # 提前 5 分钟过期，避免边界失败
        self.token_deadline = time.time() + float(expires_in) - 300
        self.user_id = str(payload.get('user_id') or '')

        # 校验 token 可用并拿用户信息（顺便确认租户）
        try:
            info = self._request('GET', '/admin/user/info')
            if isinstance(info, dict):
                self.user_id = str(info.get('userId') or self.user_id)
                self.username = info.get('username') or username
        except Exception as e:      # noqa: BLE001
            return {'success': False, 'message': f'获取用户信息失败：{e}'}

        print(f"[OK] 新工时系统登录成功 user={self.username} tenant={TENANT_ID}")
        return {'success': True, 'message': '登录成功'}

    @staticmethod
    def _login_error(resp):
        """把 OAuth2 的错误响应翻译成人话。"""
        try:
            data = resp.json()
        except ValueError:
            data = {}
        desc = (data.get('error_description') or data.get('msg')
                or data.get('error') or '')
        if resp.status_code == 401 or 'password' in str(desc).lower() or '用户名' in str(desc):
            return '用户名或密码错误'
        if resp.status_code == 429:
            return '登录过于频繁，请稍后再试'
        return f'登录失败（HTTP {resp.status_code}）{("：" + str(desc)) if desc else ""}'

    def _ensure_token(self):
        if not self.token:
            raise NewSystemError('未登录或登录已过期，请重新登录')
        if self.token_deadline and time.time() > self.token_deadline:
            print('[OK] token 临近过期，自动重新登录')
            result = self.login(self.username, self._password)
            if not result.get('success'):
                raise NewSystemError(result.get('message') or '登录已过期，请重新登录')

    # ------------------------------------------------------------------
    # 通用请求
    # ------------------------------------------------------------------
    def _request(self, method, path, params=None, json_body=None, retry=True):
        """调用 /api 下的接口，返回 data 字段；业务错误抛 NewSystemError。"""
        self._ensure_token()
        url = self.api_base + path
        headers = {
            'Authorization': 'Bearer ' + self.token,
            'TENANT-ID': TENANT_ID,
        }
        resp = self.session.request(method, url, params=params, json=json_body,
                                    headers=headers, timeout=30)

        if resp.status_code == 401 and retry:
            print('[OK] 收到 401，重新登录后重试')
            result = self.login(self.username, self._password)
            if not result.get('success'):
                raise NewSystemError(result.get('message') or '登录已过期，请重新登录')
            return self._request(method, path, params, json_body, retry=False)

        if resp.status_code == 403:
            raise NewSystemError('权限不足，无法访问该功能')

        if resp.status_code >= 400:
            raise NewSystemError(f'接口异常（HTTP {resp.status_code}）：{resp.text[:200]}')

        try:
            payload = resp.json()
        except ValueError:
            raise NewSystemError(f'接口返回非 JSON：{resp.text[:200]}')

        if isinstance(payload, dict) and 'ok' in payload:
            if not payload.get('ok'):
                raise NewSystemError(payload.get('msg') or '操作失败')
            return payload.get('data')
        return payload

    # ------------------------------------------------------------------
    # 补填窗口（系统参数 PJT_TIMESHEET_BACKFILL_DAYS）
    # ------------------------------------------------------------------
    def get_backfill_days(self, force=False):
        """读系统参数里配置的补填天数（含今天）。读不到时退回 1 天。"""
        now = time.time()
        if not force and self._window_days and now - self._window_ts < WINDOW_CACHE_TTL:
            return self._window_days
        days = 1
        try:
            value = self._request('GET', '/admin/param/publicValue/PJT_TIMESHEET_BACKFILL_DAYS')
            days = int(str(value).strip())
            if days <= 0:
                days = 1
        except Exception as e:      # noqa: BLE001
            log.warning('[X] 读取补填天数失败，按 1 天处理：%s', e)
        self._window_days = days
        self._window_ts = now
        return days

    def get_window_info(self):
        """返回补填窗口：{'days': n, 'earliest': 'YYYY-MM-DD', 'today': 'YYYY-MM-DD'}"""
        days = self.get_backfill_days()
        today = datetime.now().date()
        earliest = today - timedelta(days=days - 1)
        return {
            'days': days,
            'earliest': earliest.strftime('%Y-%m-%d'),
            'latest': today.strftime('%Y-%m-%d'),
            'today': today.strftime('%Y-%m-%d'),
        }

    def check_date_allowed(self, date_str):
        """本地预校验日期是否在补填窗口内，超窗直接抛 NewSystemError。"""
        info = self.get_window_info()
        if date_str > info['latest']:
            raise NewSystemError(f'{date_str} 是未来日期，系统不允许填报未来工时')
        if date_str < info['earliest']:
            raise NewSystemError(
                f'{date_str} 已超出补填窗口：系统只允许填报 {info["earliest"]} ~ '
                f'{info["latest"]}（最近 {info["days"]} 天）。'
                f'如需补更早的工时，需要管理员调大系统参数 PJT_TIMESHEET_BACKFILL_DAYS'
            )

    # ------------------------------------------------------------------
    # 任务列表（weekly-matrix 聚合）
    # ------------------------------------------------------------------
    def _month_week_starts(self, ref_date=None, months_back=0, months_forward=0):
        """返回覆盖「参考月 ± N 个月」的所有周一。"""
        ref = ref_date or datetime.now().date()
        starts = []
        for offset in range(-months_back, months_forward + 1):
            year = ref.year + (ref.month - 1 + offset) // 12
            month = (ref.month - 1 + offset) % 12 + 1
            first = datetime(year, month, 1).date()
            nxt = datetime(year + (month // 12), month % 12 + 1, 1).date()
            last = nxt - timedelta(days=1)
            cur = first - timedelta(days=first.weekday())
            while cur <= last:
                starts.append(cur.strftime('%Y-%m-%d'))
                cur += timedelta(days=7)
        return sorted(set(starts))

    def get_weekly_matrix(self, week_start):
        """取某一周的矩阵（rows × cells），附带 days/totals。"""
        week_start = normalize_to_monday(week_start)
        data = self._request('GET', '/project/timesheet/weekly-matrix',
                             params={'weekStart': week_start})
        return data or {}

    def get_my_tasks_http(self):
        """
        聚合「我能填的任务」。等价于 RDM 的「我负责 + 我参与」。

        做法：把当前月前后各一个月的每个周都拉一遍 weekly-matrix，按 taskId 去重。
        单个周只覆盖该周有效的任务，聚合后才能得到稳定的任务清单。
        """
        merged = {}
        for week_start in self._month_week_starts(months_back=1, months_forward=1):
            try:
                data = self.get_weekly_matrix(week_start)
            except NewSystemError as e:
                log.warning('[X] 拉取 %s 周矩阵失败：%s', week_start, e)
                continue
            for row in data.get('rows') or []:
                tid = row.get('taskId')
                if not tid:
                    continue
                if tid in merged:
                    merged[tid]['_weeks'] += 1
                    continue
                status = str(row.get('status') or '')
                merged[tid] = {
                    'task_id': tid,
                    'name': row.get('taskName') or '',
                    'project': row.get('projectName') or '',
                    'project_id': row.get('projectId') or '',
                    'status': STATUS_TEXT_MAP.get(status, status),
                    'status_code': STATUS_CODE_MAP.get(status, status),
                    'source': 'new',
                    'plan_start': row.get('startDate') or '',
                    'plan_end': row.get('endDate') or '',
                    'status_raw': status,
                    # 系统标记为不可填的任务（如父任务/已关闭）直接排除
                    '_disabled': bool(row.get('taskDisabled')),
                    '_weeks': 1,
                }

        tasks = []
        for t in merged.values():
            if t['_disabled']:
                continue
            if t['status_raw'] and t['status_raw'] not in FILLABLE_STATUS:
                continue
            t.pop('_disabled', None)
            t.pop('_weeks', None)
            tasks.append(t)

        # 进行中排前面，再按任务名排序，保证下拉顺序稳定
        tasks.sort(key=lambda x: (x['status_code'] != 'RN', x['name']))
        print(f"[OK] 聚合任务 {len(tasks)} 条 user={self.username}")
        return tasks

    # ------------------------------------------------------------------
    # 已填工时回显
    # ------------------------------------------------------------------
    def _fetch_all_records(self, force=False):
        """
        拉取当前用户全部工时记录（接口不支持过滤，按页取全量）。

        批量提交时每天都要查记录，这里做 15 秒进程内缓存；
        写操作后调用 _invalidate_records() 主动失效。
        """
        now = time.time()
        if (not force and self._all_records is not None
                and now - self._all_records_ts < RECORD_CACHE_TTL):
            return self._all_records

        # 并发请求（Flask threaded=True）只让一个线程去拉，其余等待后复用结果
        with self._records_lock:
            now = time.time()
            if (not force and self._all_records is not None
                    and now - self._all_records_ts < RECORD_CACHE_TTL):
                return self._all_records

            records = []
            current = 1
            while True:
                data = self._request('GET', '/project/timesheet/my',
                                     params={'current': current, 'size': 500})
                if not isinstance(data, dict):
                    break
                page = data.get('records') or []
                records.extend(page)
                total = int(data.get('total') or 0)
                if len(records) >= total or not page:
                    break
                current += 1

            self._all_records = records
            self._all_records_ts = now
            return records

    def _invalidate_records(self):
        """写操作后让记录缓存失效，保证后续读到最新状态。"""
        self._all_records = None
        self._all_records_ts = 0.0
        self._record_cache.clear()

    def get_week_existing(self, week_start: str):
        """整周已填工时：返回 {'entries': [{task_id, hours[7], completion_rates[7]}]}"""
        week_start = normalize_to_monday(week_start)
        data = self.get_weekly_matrix(week_start)
        days = data.get('days') or []
        entries = []
        for row in data.get('rows') or []:
            hours = [0.0] * 7
            for idx, cell in enumerate(row.get('cells') or []):
                if idx >= 7 or not cell:
                    continue
                try:
                    hours[idx] = float(cell.get('hours') or 0)
                except (TypeError, ValueError):
                    hours[idx] = 0.0
            entries.append({
                'task_id': row.get('taskId') or '',
                'hours': hours,
                # 新系统不返回完成率，只能留空
                'completion_rates': [None] * 7,
            })
        return {'week_start': week_start, 'days': days, 'entries': entries}

    def get_month_existing(self, year_month: str, task_id: str = None):
        """月度回显：{date: {'hour': 小时合计, 'rate': 完成率}}"""
        records = [r for r in self._fetch_all_records()
                   if str(r.get('workDate') or '').startswith(year_month)]
        if task_id:
            records = [r for r in records if r.get('wbsTaskId') == task_id]

        result = {}
        for rec in records:
            date_str = rec.get('workDate')
            if not date_str:
                continue
            try:
                hour = float(rec.get('workHours') or 0)
            except (TypeError, ValueError):
                hour = 0.0
            item = result.setdefault(date_str, {'hour': 0.0, 'rate': 0})
            item['hour'] = round(item['hour'] + hour, 1)
        return result

    def get_month_records(self, year_month: str, task_id: str = None):
        """月度记录明细（带状态/描述），供 UI 判断哪些天已提交不可改。"""
        records = [r for r in self._fetch_all_records()
                   if str(r.get('workDate') or '').startswith(year_month)]
        if task_id:
            records = [r for r in records if r.get('wbsTaskId') == task_id]
        return records

    def _find_record(self, task_id, date_str, force=False):
        """查某任务某天是否已有记录；force=True 时跳过短缓存直接重取。"""
        key = (task_id, date_str)
        if not force and key in self._record_cache:
            return self._record_cache[key]
        found = None
        for rec in self._fetch_all_records(force=force):
            if (rec.get('wbsTaskId') == task_id
                    and str(rec.get('workDate')) == date_str):
                found = rec
                break
        self._record_cache[key] = found
        return found

    def _upsert_cached_record(self, record):
        """写成功后把记录同步进内存缓存，避免批量提交时反复拉列表。"""
        if self._all_records is None:
            return
        rid = str(record.get('id'))
        for idx, rec in enumerate(self._all_records):
            if str(rec.get('id')) == rid:
                self._all_records[idx] = {**rec, **record}
                break
        else:
            self._all_records.append(record)
        self._record_cache[(record.get('wbsTaskId'), str(record.get('workDate')))] = record

    # ------------------------------------------------------------------
    # 写工时
    # ------------------------------------------------------------------
    def submit_day(self, task_id, name, day_index, date, hour,
                   completion_rate=None, week_start=None, desc=None):
        """
        保存并提交一天工时：草稿(POST/PUT) -> 提交审批(submit)。

        新系统与 RDM 的差异：
          - 同任务同日期只允许一条记录；已提交/已通过的记录不能改，只能等驳回。
          - workDesc 是必填项，这里默认用任务名。
        """
        task_id = (task_id or '').strip()
        date = (date or '').strip()
        task_name = (name or '').strip()
        if not task_id or not date:
            return {'success': False, 'message': '任务或日期为空'}

        # 1. 本地补填窗口预校验（超窗直接给出人话解释）
        try:
            self.check_date_allowed(date)
        except NewSystemError as e:
            return {'success': False, 'message': str(e)}

        work_desc = (desc or '').strip() or task_name or '工时填报'
        completion = 0
        if completion_rate is not None:
            try:
                completion = int(completion_rate)
            except (TypeError, ValueError):
                completion = 0

        # 2. 找已有记录，判断能否改
        try:
            existing = self._find_record(task_id, date, force=True)
        except NewSystemError as e:
            return {'success': False, 'message': str(e)}

        if existing and str(existing.get('status')) in LOCKED_STATUS:
            status_text = RECORD_STATUS_TEXT.get(str(existing.get('status')), existing.get('status'))
            return {
                'success': False,
                'message': (f'{date} 的工时{status_text}，系统不允许修改或删除。'
                            f'如需调整，请联系项目经理驳回后重填。'),
            }

        payload = {
            'wbsTaskId': task_id,
            'workDate': date,
            'workHours': hour,
            'workDesc': work_desc,
            'deliverable': '',
            'completion': completion,
            'confirmFlag': '1' if float(hour) > 16 else '0',
        }

        try:
            if existing:
                payload['id'] = existing.get('id')
                self._request('PUT', '/project/timesheet', json_body=payload)
                record_id = existing.get('id')
            else:
                payload['id'] = ''
                record_id = self._request('POST', '/project/timesheet', json_body=payload)

            # 3. 提交审批
            self._request('POST', '/project/timesheet/submit',
                          json_body={'timesheetIds': [str(record_id)]})
        except NewSystemError as e:
            self._invalidate_records()
            return {'success': False, 'message': str(e)}

        # 写成功后同步内存缓存：状态变为待审批，后续天数不必重新拉全量
        self._upsert_cached_record({
            'id': str(record_id),
            'wbsTaskId': task_id,
            'workDate': date,
            'workHours': hour,
            'workDesc': work_desc,
            'completion': completion,
            'status': 'SUBMITTED',
        })
        print(f"[OK] 新系统提交工时 task={task_id} date={date} hour={hour} "
              f"id={record_id} status={'update' if existing else 'create'}")
        return {'success': True, 'message': '提交成功', 'record_id': record_id,
                'updated': bool(existing)}

    # ------------------------------------------------------------------
    # 全员日报（新系统无此接口）
    # ------------------------------------------------------------------
    def get_team_logs(self, task_id: str) -> list:
        raise NewSystemError(
            '新工时系统暂未提供「全员工时明细」接口，'
            '该功能需要在工时审批页查看。'
        )

    # ------------------------------------------------------------------
    # 任务缓存（4 小时，落盘到 cache/）
    # ------------------------------------------------------------------
    def _get_cache_path(self):
        return os.path.join('cache', f'new_{self.username}_tasks.json')

    def _load_cache(self):
        path = self._get_cache_path()
        if not os.path.exists(path):
            return None
        try:
            with open(path, 'r', encoding='utf-8') as f:
                data = json.load(f)
            if time.time() - float(data.get('cached_ts') or 0) > TASK_CACHE_TTL:
                return None
            return data
        except Exception:      # noqa: BLE001
            return None

    def _write_cache(self, tasks):
        path = self._get_cache_path()
        try:
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, 'w', encoding='utf-8') as f:
                json.dump({
                    'cached_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                    'cached_ts': time.time(),
                    'tasks': tasks,
                }, f, ensure_ascii=False, indent=2)
        except Exception as e:      # noqa: BLE001
            log.warning('[X] 任务缓存写入失败：%s', e)

    # 旧路由会调用的兼容方法
    def _get_login_user_id(self):
        return self.user_id
