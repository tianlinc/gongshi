# -*- coding: utf-8 -*-
"""
新系统对接层离线回归测试（不联网、不写真实数据）。

用假的 _request 打桩，验证：
  1. 补填窗口计算
  2. 任务聚合去重
  3. 提交 = 建草稿 + submit
  4. 已提交记录再次提交会被拦住（不发写请求）
  5. 批量提交时的请求次数（每天只拉一次记录列表）

运行：python tools/test_new_client_mock.py
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.stdout.reconfigure(encoding='utf-8')

from datetime import datetime, timedelta          # noqa: E402

from new_timesheet_client import NewTimesheetClient   # noqa: E402

TASK_A = 'task-aaaa'
TASK_B = 'task-bbbb'


def week_days(week_start):
    start = datetime.strptime(week_start, '%Y-%m-%d')
    return [(start + timedelta(days=i)).strftime('%Y-%m-%d') for i in range(7)]


class FakeClient(NewTimesheetClient):
    """把网络层替换成内存实现。"""

    def __init__(self, window_days=3):
        super().__init__('http://fake')
        self.username = 'tester'
        self.calls = []
        self.records = []
        self.window_days = window_days
        self._next_id = 1000
        # 只在一个「本周」返回任务，模拟真实系统的按周行为
        self.active_week = self._monday_of(datetime.now().date())

    @staticmethod
    def _monday_of(d):
        return (d - timedelta(days=d.weekday())).strftime('%Y-%m-%d')

    def _request(self, method, path, params=None, json_body=None, retry=True):
        self.calls.append((method, path, params, json_body))

        if path == '/admin/param/publicValue/PJT_TIMESHEET_BACKFILL_DAYS':
            return str(self.window_days)

        if path == '/project/timesheet/weekly-matrix':
            days = week_days((params or {}).get('weekStart', self.active_week))
            rows = []
            if (params or {}).get('weekStart') == self.active_week:
                for tid, name in ((TASK_A, '任务A'), (TASK_B, '任务B')):
                    cells = [None] * 7
                    for rec in self.records:
                        if rec['wbsTaskId'] == tid and rec['workDate'] in days:
                            cells[days.index(rec['workDate'])] = {
                                'id': rec['id'], 'hours': rec['workHours'],
                                'desc': rec['workDesc'], 'status': rec['status'],
                            }
                    rows.append({
                        'taskId': tid, 'taskName': name, 'projectName': '项目X',
                        'projectId': 'proj-1', 'status': 'IN_PROGRESS',
                        'startDate': '2026-01-01', 'endDate': '2026-12-31',
                        'taskDisabled': False, 'cells': cells,
                    })
            return {'weekStart': (params or {}).get('weekStart'), 'days': days, 'rows': rows}

        if path == '/project/timesheet/my':
            return {'records': [dict(r) for r in self.records], 'total': len(self.records)}

        if method == 'POST' and path == '/project/timesheet':
            self._next_id += 1
            rid = str(self._next_id)
            self.records.append({
                'id': rid,
                'wbsTaskId': json_body['wbsTaskId'],
                'workDate': json_body['workDate'],
                'workHours': json_body['workHours'],
                'workDesc': json_body['workDesc'],
                'status': 'DRAFT',
            })
            return rid

        if method == 'PUT' and path == '/project/timesheet':
            for rec in self.records:
                if rec['id'] == json_body['id']:
                    rec.update({'workDate': json_body['workDate'],
                                'workHours': json_body['workHours'],
                                'workDesc': json_body['workDesc']})
            return None

        if path == '/project/timesheet/submit':
            ids = set(str(i) for i in json_body['timesheetIds'])
            for rec in self.records:
                if rec['id'] in ids:
                    rec['status'] = 'SUBMITTED'
            return None

        raise AssertionError(f'未预期的请求: {method} {path}')

    def count(self, path):
        return sum(1 for c in self.calls if c[1] == path)


def check(name, cond, detail=''):
    print(f'  {"[OK]" if cond else "[X]"} {name}{("  " + detail) if detail else ""}')
    if not cond:
        raise AssertionError(name)


def main():
    client = FakeClient()
    today = datetime.now().date()

    print('\n[1] 补填窗口')
    win = client.get_window_info()
    check('窗口天数 = 3', win['days'] == 3, str(win))
    check('最早 = 今天-2', win['earliest'] == (today - timedelta(days=2)).strftime('%Y-%m-%d'))

    print('\n[2] 任务聚合')
    tasks = client.get_my_tasks_http()
    ids = [t['task_id'] for t in tasks]
    check('聚合到 2 个任务（跨周去重）', len(tasks) == 2, str(ids))
    check('任务状态映射为中文', tasks[0]['status'] == '进行中' and tasks[0]['status_code'] == 'RN')

    print('\n[3] 窗口外拦截')
    old = (today - timedelta(days=5)).strftime('%Y-%m-%d')
    before_writes = client.count('/project/timesheet')
    res = client.submit_day(TASK_A, '任务A', 0, old, 8)
    check('被拦截', res['success'] is False and '超出补填窗口' in res['message'])
    check('没有发出写请求', client.count('/project/timesheet') == before_writes)

    print('\n[4] 正常提交 = 建草稿 + submit')
    d1 = today.strftime('%Y-%m-%d')
    res = client.submit_day(TASK_A, '任务A', 0, d1, 8, completion_rate=60, desc='写代码')
    check('提交成功', res['success'] is True, str(res))
    check('记录状态为待审批', client.records[0]['status'] == 'SUBMITTED')
    check('submit 被调用 1 次', client.count('/project/timesheet/submit') == 1)
    check('工作描述写入', client.records[0]['workDesc'] == '写代码')

    print('\n[5] 已提交记录不可重复提交')
    writes_before = client.count('/project/timesheet')
    res = client.submit_day(TASK_A, '任务A', 0, d1, 4)
    check('被拦截', res['success'] is False and '不允许修改' in res['message'], res.get('message', ''))
    check('没有发出写请求', client.count('/project/timesheet') == writes_before)

    print('\n[6] 批量提交的请求次数')
    client.calls.clear()
    dates = [(today - timedelta(days=i)).strftime('%Y-%m-%d') for i in range(3)]
    for i, d in enumerate(dates):
        client.submit_day(TASK_B, '任务B', i, d, 4, desc='测试')
    check('3 天各建一条', len([r for r in client.records if r['wbsTaskId'] == TASK_B]) == 3)
    check('记录列表每天只拉 1 次', client.count('/project/timesheet/my') == 3,
          f'实际 {client.count("/project/timesheet/my")} 次')
    check('submit 3 次', client.count('/project/timesheet/submit') == 3)

    print('\n[7] 驳回后可以改')
    for rec in client.records:
        if rec['wbsTaskId'] == TASK_B and rec['workDate'] == dates[0]:
            rec['status'] = 'REJECTED'
    res = client.submit_day(TASK_B, '任务B', 0, dates[0], 6, desc='改了')
    # 注意 dates[0] 是今天，今天对 TASK_B 已提交过；驳回态允许 PUT
    check('驳回后可重新提交', res['success'] is True, str(res))

    print('\n[OK] 离线回归测试全部通过')


if __name__ == '__main__':
    main()
