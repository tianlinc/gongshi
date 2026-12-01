# -*- coding: utf-8 -*-
"""
探准补填窗口的边界规则：
  今天            -> 应放行
  今天-1 ~ 今天-2 -> 应放行（若 3 天含今天）
  今天-3          -> 看是否放行
  未来日期        -> 看是否放行
每条探测创建后立即删除，不留数据。
"""
import os
import sys

import requests

BASE = 'http://10.111.36.3:8888'
TOKEN = os.environ.get('NEW_TOKEN', '')
TASK = os.environ.get('NEW_TASK_ID', '9a17f1a5-6200-49ce-9615-c5b16452e367')
HEAD = {
    'Authorization': 'Bearer ' + TOKEN,
    'TENANT-ID': '1',
    'Content-Type': 'application/json',
    'Accept': 'application/json',
}
sys.stdout.reconfigure(encoding='utf-8')

CASES = [
    ('2026-12-01', '今天'),
    ('2026-11-30', '今天-1'),
    ('2026-11-29', '今天-2'),
    ('2026-11-28', '今天-3'),
    ('2026-12-02', '今天+1'),
    ('2026-12-06', '今天+5'),
]


def main():
    for date, label in CASES:
        body = {
            'id': '', 'wbsTaskId': TASK, 'workDate': date,
            'workHours': 0.5, 'workDesc': '[边界探测] 稍后删除',
            'deliverable': '', 'completion': 0, 'confirmFlag': '0',
        }
        r = requests.post(BASE + '/api/project/timesheet', headers=HEAD, json=body, timeout=25)
        try:
            data = r.json()
        except Exception:  # noqa: BLE001
            data = {}
        ok = bool(data.get('ok'))
        msg = data.get('msg') or ''
        rid = data.get('data')
        print(f'{date} ({label:6}) -> {"放行" if ok else "拒绝"}  {msg}')
        if ok and rid:
            d = requests.delete(f'{BASE}/api/project/timesheet/{rid}', headers=HEAD, timeout=25)
            print(f'          已删除探测记录 id={rid} -> {d.status_code}')


if __name__ == '__main__':
    if not TOKEN:
        print('缺少 NEW_TOKEN')
        raise SystemExit(1)
    main()
