# -*- coding: utf-8 -*-
"""
新系统客户端 + Flask 路由自测（不需要密码，直接注入已登录态的 token）。

覆盖：
  1. 补填窗口读取（系统参数）
  2. 任务聚合
  3. 周回显 / 月度回显
  4. 窗口外拦截（本地预校验，不发写请求）
  5. 已提交记录不可改拦截
  6. 草稿创建 + 修改 + 删除（写读一致性）
  7. Flask 路由：/api/tasks、/api/timesheet-month、/api/submit-day 错误路径

环境变量 NEW_TOKEN 提供一颗有效 token。
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.stdout.reconfigure(encoding='utf-8')

TOKEN = os.environ.get('NEW_TOKEN', '')
if not TOKEN:
    print('缺少 NEW_TOKEN')
    raise SystemExit(1)

import app as appmod                      # noqa: E402
from new_timesheet_client import NewTimesheetClient   # noqa: E402

client = NewTimesheetClient()
client.username = 'tianlin'
client.token = TOKEN
client.token_deadline = 0          # 不主动刷新
client._password = ''


def section(title):
    print('\n' + '=' * 20, title, '=' * 20)


section('1. 补填窗口')
win = client.get_window_info()
print(json.dumps(win, ensure_ascii=False))

section('2. 任务聚合')
tasks = client.get_my_tasks_http()
for t in tasks:
    print(f"  {t['status_code']:3} {t['plan_start']}~{t['plan_end']}  {t['name'][:38]}")

section('3. 周回显（本周）')
week_start = win['today']
ctx = client.get_week_existing(week_start)
print('  天数:', len(ctx.get('days') or []), '有记录的任务:', len(ctx['entries']))
for e in ctx['entries']:
    if any(e['hours']):
        print('   ', e['task_id'][:8], e['hours'])

section('4. 月度回显（本月）')
month = win['today'][:7]
existing = client.get_month_existing(month)
print('  有记录的天数:', len(existing), existing)

section('5. 窗口外拦截（不应发出写请求）')
res = client.submit_day(task_id=tasks[0]['task_id'], name=tasks[0]['name'],
                        day_index=0, date='2026-11-20', hour=1)
print('  ->', res)
assert res['success'] is False and '超出补填窗口' in res['message'], '窗口拦截不符合预期'

section('6. 已提交记录不可改')
submitted_task = '9a17f1a5-6200-49ce-9615-c5b16452e367'
res = client.submit_day(task_id=submitted_task, name='已提交任务',
                        day_index=0, date='2026-12-01', hour=1)
print('  ->', res)
assert res['success'] is False and '不允许修改' in res['message'], '已提交拦截不符合预期'

section('7. 草稿创建/修改/删除')
# 选一个任务 + 窗口内、当天没有记录的日期
target = None
for t in tasks:
    for d in (win['earliest'], win['today']):
        rec = client._find_record(t['task_id'], d, force=True)
        if not rec:
            target = (t, d)
            break
    if target:
        break
if not target:
    print('  没有空闲的 task/date 组合，跳过')
else:
    t, d = target
    print(f"  目标 task={t['name'][:30]} date={d}")
    payload = {'id': '', 'wbsTaskId': t['task_id'], 'workDate': d, 'workHours': 1,
               'workDesc': '[自测] 稍后删除', 'deliverable': '', 'completion': 0,
               'confirmFlag': '0'}
    rid = client._request('POST', '/project/timesheet', json_body=payload)
    print('  创建 ->', rid)
    payload['id'] = rid
    payload['workHours'] = 2
    client._request('PUT', '/project/timesheet', json_body=payload)
    client._invalidate_records()          # 直接调 _request 绕过了客户端缓存失效
    month_rec = client.get_month_existing(d[:7], task_id=t['task_id'])
    print('  修改后回显 ->', month_rec.get(d))
    client._request('DELETE', f'/project/timesheet/{rid}')
    client._invalidate_records()
    print('  已删除，回显 ->', client.get_month_existing(d[:7], task_id=t['task_id']).get(d))

section('8. Flask 路由（注入登录态）')
appmod.clients['tianlin'] = client
appmod.app.config['TESTING'] = True
flask_client = appmod.app.test_client()
with flask_client.session_transaction() as sess:
    sess['logged_in'] = True
    sess['username'] = 'tianlin'

# 临时绕过 license 拦截
appmod.check_activated = lambda *a, **kw: (True, {'activated': True})

r = flask_client.get('/api/tasks?refresh=true')
body = r.get_json()
print('  /api/tasks ->', r.status_code, 'success=', body.get('success'),
      'count=', len(body.get('tasks') or []), 'window=', body.get('window'))
assert body.get('success') and body.get('tasks'), '任务接口异常'

r = flask_client.get(f'/api/timesheet-month?year_month={month}')
body = r.get_json()
print('  /api/timesheet-month ->', r.status_code, 'success=', body.get('success'),
      'days=', len(body.get('days') or []))
assert body.get('success') and len(body.get('days') or []) > 0

r = flask_client.post('/api/submit-day', json={
    'week_start': win['today'], 'task_id': tasks[0]['task_id'], 'name': '',
    'day_index': 0, 'date': '2026-11-20', 'hour': 1, 'completion_rate': 0,
})
body = r.get_json()
print('  /api/submit-day(超窗) ->', r.status_code, body)
assert body.get('success') is False

r = flask_client.get(f'/api/task/{tasks[0]["task_id"]}/team_logs')
body = r.get_json()
print('  /api/task/<id>/team_logs ->', body.get('message'))

print('\n[OK] 全部自测通过')
