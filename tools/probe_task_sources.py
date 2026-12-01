# -*- coding: utf-8 -*-
"""摸清新系统的任务来源：weekly-matrix 到底包含哪些任务，fill-options 里我负责/参与哪些任务。"""
import os
import sys

import requests

BASE = 'http://10.111.36.3:8888'
TOKEN = os.environ.get('NEW_TOKEN', '')
HEAD = {
    'Authorization': 'Bearer ' + TOKEN,
    'TENANT-ID': '1',
    'Accept': 'application/json',
}
ME = '2099878814175711233'
sys.stdout.reconfigure(encoding='utf-8')


def get(path):
    r = requests.get(BASE + path, headers=HEAD, timeout=30)
    return (r.json() or {}).get('data')


print('=== weekly-matrix 各周 ===')
for ws in ('2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23', '2026-11-30'):
    d = get(f'/api/project/timesheet/weekly-matrix?weekStart={ws}') or {}
    rows = d.get('rows') or []
    print(f'{ws}: {len(rows)} 行')
    for row in rows:
        print(f'    {row.get("status"):12} disabled={str(row.get("taskDisabled")):5} {row.get("taskName")[:40]}')

print('\n=== fill-options 里与我相关的任务 ===')
data = get('/api/project/timesheet/fill-options') or []
print(f'项目数 {len(data)}')
mine = []
for proj in data:
    for plan in proj.get('plans') or []:
        for task in plan.get('tasks') or []:
            owners = f'{task.get("ownerId") or ""},{task.get("participantIds") or ""}'
            if ME in owners:
                mine.append((proj.get('projectName'), plan.get('planName'), task.get('taskName'),
                             task.get('status'), task.get('startDate'), task.get('endDate')))
print(f'与我相关的任务 {len(mine)} 条')
for m in mine:
    print('   ', ' | '.join(str(x)[:34] for x in m))
