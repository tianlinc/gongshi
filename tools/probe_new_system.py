# -*- coding: utf-8 -*-
"""
新工时系统（10.111.36.3:8888）接口探测脚本。

用途：验证后端对「补填窗口」的态度 —— 前端把可填日期限制在最近
PJT_TIMESHEET_BACKFILL_DAYS 天内（默认 1，线上配 3），后端是否同样拦截，
只能靠真写一条记录来确认。

用法（token 从环境变量读，避免落盘）：
    set NEW_TOKEN=xxxx
    python tools/probe_new_system.py            # 默认探测 2026-11-20
    python tools/probe_new_system.py 2026-11-18 # 指定日期

脚本会：
  1) POST 创建一条草稿（0.5h）
  2) 若创建成功 → POST /submit 验证提交是否放行
  3) 尽力清理：草稿走 DELETE；已提交的尝试 DELETE 并报告结果
"""
import json
import os
import sys

import requests

BASE = os.environ.get('NEW_BASE_URL', 'http://10.111.36.3:8888')
TOKEN = os.environ.get('NEW_TOKEN', '')
TASK_ID = os.environ.get('NEW_TASK_ID', '9a17f1a5-6200-49ce-9615-c5b16452e367')
TENANT = os.environ.get('NEW_TENANT_ID', '1')

sys.stdout.reconfigure(encoding='utf-8')


def call(method, path, body=None):
    url = BASE + path
    headers = {
        'Authorization': 'Bearer ' + TOKEN,
        'TENANT-ID': TENANT,
        'Content-Type': 'application/json',
        'Accept': 'application/json, text/plain, */*',
    }
    resp = requests.request(method, url, headers=headers, json=body, timeout=30)
    text = resp.text or ''
    try:
        data = json.loads(text)
    except Exception:
        data = None
    print(f'  {method} {path}')
    print(f'    -> HTTP {resp.status_code}  body={text[:300]}')
    return resp.status_code, data


def main():
    work_date = sys.argv[1] if len(sys.argv) > 1 else '2026-11-20'
    desc = '[接口探测] 补填窗口验证，稍后删除'
    print(f'目标日期 = {work_date}   task = {TASK_ID}')

    print('\n[1] 创建旧日期草稿')
    status, data = call('POST', '/api/project/timesheet', {
        'id': '',
        'wbsTaskId': TASK_ID,
        'workDate': work_date,
        'workHours': 0.5,
        'workDesc': desc,
        'deliverable': '',
        'completion': 0,
        'confirmFlag': '0',
    })
    record_id = None
    if isinstance(data, dict) and data.get('ok') and data.get('data'):
        record_id = str(data['data'])
        print(f'  => 创建成功，record_id={record_id}')
    else:
        print('  => 创建被拒（见上面 body）')
        return

    print('\n[2] 尝试提交该旧日期记录')
    status, data = call('POST', '/api/project/timesheet/submit',
                        {'timesheetIds': [record_id]})
    submitted = bool(isinstance(data, dict) and data.get('ok'))
    print(f'  => 提交{"成功" if submitted else "被拒"}')

    print('\n[3] 清理探测数据')
    status, data = call('DELETE', f'/api/project/timesheet/{record_id}')
    deleted = bool(isinstance(data, dict) and data.get('ok'))
    print(f'  => 删除{"成功" if deleted else "失败/被拒"}  当前状态={("已提交" if submitted else "草稿")}')

    print('\n结论：')
    print(f'  后端允许创建旧日期记录：是')
    print(f'  后端允许提交旧日期记录：{"是" if submitted else "否"}')
    if submitted and not deleted:
        print(f'  ! 已提交记录无法自行删除，record_id={record_id} 需管理员驳回')


if __name__ == '__main__':
    if not TOKEN:
        print('缺少环境变量 NEW_TOKEN')
        sys.exit(1)
    main()
