# -*- coding: utf-8 -*-
"""
调整新工时系统的「工时最迟填报天数」参数（PJT_TIMESHEET_BACKFILL_DAYS）。

⚠️ 这是**管理员级操作**，且是全局系统参数——改了对系统里所有人立即生效。
   只应在获得授权后临时调大（补填历史工时），补完再调回。

用法：
    set NEW_TOKEN=<管理员 token>
    python tools/set_backfill_days.py                # 只查看当前值
    python tools/set_backfill_days.py 30            # 改成 30 天
    python tools/set_backfill_days.py 3             # 改回 3 天

脚本流程：查参数行 -> PUT 新值 -> PUT 刷新缓存 -> 复核公开值。
"""
import os
import sys

import requests

BASE = os.environ.get('NEW_BASE_URL', 'http://10.111.36.3:8888')
TOKEN = os.environ.get('NEW_TOKEN', '')
TENANT = os.environ.get('NEW_TENANT_ID', '1')
KEY = 'PJT_TIMESHEET_BACKFILL_DAYS'
HEAD = {
    'Authorization': 'Bearer ' + TOKEN,
    'TENANT-ID': TENANT,
    'Content-Type': 'application/json',
    'Accept': 'application/json',
}
sys.stdout.reconfigure(encoding='utf-8')


def current_public_value():
    r = requests.get(f'{BASE}/api/admin/param/publicValue/{KEY}', headers=HEAD, timeout=20)
    return r.status_code, (r.json() or {}).get('data') if r.headers.get('Content-Type', '').startswith('application/json') else None


def find_param_row():
    """在参数列表里定位这一行（不同版本查询字段名可能不同，多试几种）。"""
    for query in (f'publicKey={KEY}', f'paramKey={KEY}', f'key={KEY}', ''):
        url = f'{BASE}/api/admin/param/page?current=1&size=200' + (f'&{query}' if query else '')
        r = requests.get(url, headers=HEAD, timeout=20)
        if r.status_code != 200:
            return None, f'HTTP {r.status_code} {(r.text or "")[:120]}'
        data = (r.json() or {}).get('data') or {}
        for row in (data.get('records') or []):
            if KEY in (str(row.get('publicKey')) + str(row.get('paramKey')) + str(row.get('key'))):
                return row, None
    return None, '列表里没找到该参数'


def main():
    if not TOKEN:
        print('缺少环境变量 NEW_TOKEN（需要管理员 token）')
        raise SystemExit(1)

    status, value = current_public_value()
    print(f'[当前] publicValue({KEY}) = {value!r}  (HTTP {status})')

    if len(sys.argv) < 2:
        row, err = find_param_row()
        if row:
            print(f'[参数行] id={row.get("id")} publicKey={row.get("publicKey")} publicValue={row.get("publicValue")}')
        else:
            print(f'[参数行] 定位失败：{err}')
        print('\n未指定新值，仅查看。用法：python tools/set_backfill_days.py 30')
        return

    target = sys.argv[1].strip()
    row, err = find_param_row()
    if not row:
        print(f'[X] 无法定位参数行：{err}')
        print('    可能权限不足或字段名不同，请在「系统参数」页手工修改。')
        raise SystemExit(2)

    body = dict(row)
    body['publicValue'] = target
    r = requests.put(f'{BASE}/api/admin/param', headers=HEAD, json=body, timeout=25)
    print(f'[改值] PUT /admin/param -> {r.status_code} {(r.text or "")[:200]}')

    r = requests.put(f'{BASE}/api/admin/param/sync', headers=HEAD, json={}, timeout=25)
    print(f'[刷缓存] PUT /admin/param/sync -> {r.status_code} {(r.text or "")[:200]}')

    status, value = current_public_value()
    print(f'[复核] publicValue({KEY}) = {value!r}')
    print('完成' if str(value) == target else '未生效，请检查是否有缓存或多租户副本')


if __name__ == '__main__':
    main()
