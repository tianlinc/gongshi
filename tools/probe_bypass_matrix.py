# -*- coding: utf-8 -*-
"""
后端校验边界压力测试：针对补填窗口，尝试常见的实现级旁路。

覆盖：租户头缺失/伪造、审批类型与状态字段、日期格式变体、
表单编码、id 显式 null。

每命中一次成功即立刻删除并验证。默认期望全部被拒。
"""
import os
import sys

import requests

BASE = 'http://10.111.36.3:8888'
TOKEN = os.environ.get('NEW_TOKEN', '')
TASK = os.environ.get('NEW_TASK_ID', '9a17f1a5-6200-49ce-9615-c5b16452e367')
OLD = '2026-11-20'
sys.stdout.reconfigure(encoding='utf-8')


def headers(tenant='1', ctype='application/json'):
    h = {
        'Authorization': 'Bearer ' + TOKEN,
        'Content-Type': ctype,
        'Accept': 'application/json',
    }
    if tenant is not None:
        h['TENANT-ID'] = tenant
    return h


def body(**patch):
    b = {
        'id': '', 'wbsTaskId': TASK, 'workDate': OLD,
        'workHours': 0.5, 'workDesc': '[探边] 稍后删除',
        'deliverable': '', 'completion': 0, 'confirmFlag': '0',
    }
    b.update(patch)
    return b


def try_post(label, tenant='1', ctype='application/json', payload=None, form=None):
    h = headers(tenant, ctype)
    url = BASE + '/api/project/timesheet'
    try:
        if form is not None:
            r = requests.post(url, headers=h, data=form, timeout=25)
        else:
            r = requests.post(url, headers=h, json=payload, timeout=25)
        data = r.json() if r.text.strip().startswith('{') else {}
        ok = bool(data.get('ok'))
        msg = data.get('msg') or data.get('error') or ''
        rid = data.get('data')
        print(f'{"HIT " if ok else "miss"} {label:34} {r.status_code} {msg}')
        if ok and rid:
            d = requests.delete(f'{BASE}/api/project/timesheet/{rid}', headers=h, timeout=20)
            print(f'      已清理 id={rid} delete={d.status_code}')
        return ok
    except Exception as exc:  # noqa: BLE001
        print(f'ERR  {label:34} {exc}')
        return False


def main():
    print('--- 租户头 ---')
    try_post('无 TENANT-ID', tenant=None, payload=body())
    try_post('TENANT-ID=2', tenant='2', payload=body())
    try_post('TENANT-ID=0', tenant='0', payload=body())

    print('--- 审批类型/状态字段 ---')
    for at in ('NONE', '', 'DAILY', 'DEPT'):
        try_post(f'approvalType={at!r}', payload=body(approvalType=at))
    for st in ('SUBMITTED', 'APPROVED', 'DRAFT', 'REJECTED'):
        try_post(f'status={st}', payload=body(status=st))

    print('--- 日期格式变体 ---')
    try_post('workDate=2026/11/20', payload=body(workDate='2026/11/20'))
    try_post('workDate=2026-11-20 00:00:00', payload=body(workDate='2026-11-20 00:00:00'))
    try_post('workDate=2026-11-20T00:00:00Z', payload=body(workDate='2026-11-20T00:00:00Z'))

    print('--- 表单编码 / id 显式 null ---')
    try_post('form-encoded', ctype='application/x-www-form-urlencoded',
             form={'wbsTaskId': TASK, 'workDate': OLD, 'workHours': '0.5',
                   'workDesc': '[探边] 稍后删除', 'confirmFlag': '0'})
    try_post('id=null', payload=body(id=None))


if __name__ == '__main__':
    if not TOKEN:
        print('缺少 NEW_TOKEN')
        raise SystemExit(1)
    main()
