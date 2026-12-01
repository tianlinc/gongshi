# -*- coding: utf-8 -*-
"""
端到端联调：Flask 应用 <-> mock 新工时系统（本地回环，不接触真实系统）。

覆盖真实链路每一环：
  登录页表单提交 -> /api/login -> AES-CFB 加密 -> mock 解密校验 -> token
  -> /api/tasks（跨周聚合）-> /api/timesheet-month（回显）
  -> /api/submit-day（建草稿 + submit）-> 再次提交同一天应被"已提交"拦下
  -> 窗口外日期应被拦下

运行：python tools/test_end_to_end.py
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.stdout.reconfigure(encoding='utf-8')

# 必须在 import app 之前设置，NewTimesheetClient 构造时读取
os.environ['GONGSHI_NEW_URL'] = 'http://127.0.0.1:8899'
os.environ.pop('TIMESHEET_SYSTEM', None)

from datetime import datetime, timedelta     # noqa: E402

from tools import mock_new_system as mock    # noqa: E402

SERVER = mock.start(8899)

import app as appmod                          # noqa: E402

FAILED = []


def check(name, cond, detail=''):
    print(f'  {"[OK]" if cond else "[X]"} {name}{("  " + detail) if detail else ""}')
    if not cond:
        FAILED.append(name)


def main():
    appmod.app.config['TESTING'] = True
    # 绕过 License 激活检查（与打包版行为一致：桌面版会自动放行）
    appmod.check_activated = lambda *a, **kw: (True, {'activated': True})
    client = appmod.app.test_client()

    print('\n[1] 登录（真实加密 + mock 解密校验）')
    r = client.post('/api/login', json={'username': mock.USERNAME, 'password': mock.PASSWORD})
    body = r.get_json()
    check('登录成功', body.get('success') is True, str(body))
    check('会话已建立', client.get('/dashboard').status_code == 200)

    print('\n[2] 错误密码')
    r = appmod.app.test_client().post('/api/login',
                                      json={'username': mock.USERNAME, 'password': 'wrong'})
    check('被拒绝且提示人话', r.get_json().get('success') is False
          and '用户名或密码错误' in r.get_json().get('message', ''),
          str(r.get_json()))

    print('\n[3] 任务列表')
    r = client.get('/api/tasks?refresh=true')
    body = r.get_json()
    tasks = body.get('tasks') or []
    check('拉取到任务', len(tasks) == 1, str([t['name'] for t in tasks]))
    check('状态映射正确', tasks[0]['status'] == '进行中' and tasks[0]['status_code'] == 'RN')
    check('下发补填窗口', (body.get('window') or {}).get('days') == mock.BACKFILL_DAYS,
          str(body.get('window')))

    print('\n[4] 月度回显')
    month = datetime.now().strftime('%Y-%m')
    r = client.get(f'/api/timesheet-month?year_month={month}')
    body = r.get_json()
    check('返回整月天数', body.get('success') and len(body.get('days') or []) >= 28,
          f"{len(body.get('days') or [])} 天")

    today = datetime.now().date().strftime('%Y-%m-%d')
    task_id = tasks[0]['task_id']

    print('\n[5] 提交当天工时')
    r = client.post('/api/submit-day', json={
        'week_start': today, 'task_id': task_id, 'name': '', 'day_index': 0,
        'date': today, 'hour': 8, 'completion_rate': 60, 'desc': '写代码',
    })
    body = r.get_json()
    check('提交成功', body.get('success') is True, str(body))
    check('mock 端状态为待审批', mock.STATE.records[0]['status'] == 'SUBMITTED')
    check('工作描述已写入', mock.STATE.records[0]['workDesc'] == '写代码')

    print('\n[6] 回显能看到刚提交的工时')
    r = client.get(f'/api/timesheet-month?year_month={month}&task_id={task_id}')
    days = {d['date']: d for d in r.get_json().get('days') or []}
    check('当天工时=8', days.get(today, {}).get('existing_hour') == 8,
          str(days.get(today)))

    print('\n[7] 同一天重复提交')
    r = client.post('/api/submit-day', json={
        'week_start': today, 'task_id': task_id, 'name': '', 'day_index': 0,
        'date': today, 'hour': 4,
    })
    body = r.get_json()
    check('被拦下', body.get('success') is False, str(body))
    check('提示不可修改', '不允许修改' in body.get('message', ''), body.get('message', ''))

    print('\n[8] 窗口外日期')
    old = (datetime.now().date() - timedelta(days=5)).strftime('%Y-%m-%d')
    r = client.post('/api/submit-day', json={
        'week_start': old, 'task_id': task_id, 'name': '', 'day_index': 0,
        'date': old, 'hour': 8,
    })
    body = r.get_json()
    check('被拦下', body.get('success') is False, str(body))
    check('提示超窗', '超出补填窗口' in body.get('message', ''), body.get('message', ''))

    print('\n[9] 系统地址配置接口')
    r = client.get('/api/rdm-config')
    body = r.get_json()
    check('返回当前系统与地址', body.get('system') == 'new'
          and body.get('url') == 'http://127.0.0.1:8899', str(body))

    print('\n' + ('[OK] 端到端联调全部通过' if not FAILED else f'[X] 失败项: {FAILED}'))


if __name__ == '__main__':
    try:
        main()
    finally:
        SERVER.shutdown()
    raise SystemExit(1 if FAILED else 0)
