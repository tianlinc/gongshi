# -*- coding: utf-8 -*-
"""
验证 completion（完成率）与 deliverable 能否回显：
建一条草稿 -> 从 my 列表和 weekly-matrix 读回 -> 删除。
"""
import os
import sys

import requests

BASE = 'http://10.111.36.3:8888'
TOKEN = os.environ.get('NEW_TOKEN', '')
HEAD = {
    'Authorization': 'Bearer ' + TOKEN,
    'TENANT-ID': '1',
    'Content-Type': 'application/json',
    'Accept': 'application/json',
}
sys.stdout.reconfigure(encoding='utf-8')


def main():
    m = requests.get(f'{BASE}/api/project/timesheet/weekly-matrix?weekStart=2026-11-30',
                     headers=HEAD, timeout=25).json()['data']
    rows = m['rows']
    # 选一条当天没有记录的 task/date
    target = None
    for row in rows:
        if row.get('taskDisabled'):
            continue
        for i, cell in enumerate(row['cells']):
            if i >= 2:            # 只看今天及以前（11-30, 12-01）
                break
            if cell is None or not cell.get('id'):
                target = (row, i)
                break
        if target:
            break
    if not target:
        print('没有空闲的 task/date 组合，换个周再试')
        return
    row, idx = target
    date = m['days'][idx]
    print(f'目标 task={row["taskName"][:30]} date={date}')

    body = {
        'id': '', 'wbsTaskId': row['taskId'], 'workDate': date,
        'workHours': 1, 'workDesc': '[回显测试] completion/deliverable',
        'deliverable': '测试交付物', 'completion': 50, 'confirmFlag': '0',
    }
    r = requests.post(f'{BASE}/api/project/timesheet', headers=HEAD, json=body, timeout=25)
    d = r.json()
    print('创建:', d)
    rid = d.get('data')
    if not rid:
        return

    lst = requests.get(f'{BASE}/api/project/timesheet/my?current=1&size=500',
                       headers=HEAD, timeout=25).json()['data']['records']
    mine = [x for x in lst if str(x['id']) == str(rid)]
    print('my 列表里的字段:', {k: mine[0].get(k) for k in
                          ('workDate', 'workHours', 'workDesc', 'completion', 'deliverable', 'status')} if mine else '未找到')

    m2 = requests.get(f'{BASE}/api/project/timesheet/weekly-matrix?weekStart=2026-11-30',
                      headers=HEAD, timeout=25).json()['data']
    for row2 in m2['rows']:
        if row2['taskId'] == row['taskId']:
            print('matrix cell:', row2['cells'][idx])

    dd = requests.delete(f'{BASE}/api/project/timesheet/{rid}', headers=HEAD, timeout=20)
    print('清理:', dd.status_code, dd.text[:120])


if __name__ == '__main__':
    main()
