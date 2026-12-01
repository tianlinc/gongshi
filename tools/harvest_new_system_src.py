# -*- coding: utf-8 -*-
"""
从 Vite dev server 批量抓取前端模块源码，落盘到 tools/captured/new-system/。

只打印每个模块的 HTTP 状态和源码大小，避免刷屏；抓完用 grep 在本地翻接口。
"""
import os
import re
import sys

import requests

BASE = 'http://10.111.36.3:8888'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'captured', 'new-system')
sys.stdout.reconfigure(encoding='utf-8')

CANDIDATES = [
    '/src/api/project/approval.ts',
    '/src/api/project/task.ts',
    '/src/api/project/project.ts',
    '/src/api/project/plan.ts',
    '/src/api/project/timesheetBoard.ts',
    '/src/api/project/timesheet-board.ts',
    '/src/api/project/timesheetBoard/index.ts',
    '/src/api/admin/param.ts',
    '/src/api/flow/task/index.ts',
    '/src/views/project/approval/index.vue',
    '/src/views/project/approval/form.vue',
    '/src/views/project/timesheet-board/index.vue',
    '/src/router/index.ts',
    '/src/utils/globalProperties.ts',
]


def main():
    os.makedirs(OUT, exist_ok=True)
    for path in CANDIDATES:
        try:
            r = requests.get(BASE + path, timeout=25)
        except Exception as exc:  # noqa: BLE001
            print(f'[X] {path} -> {exc}')
            continue
        if r.status_code != 200:
            print(f'[-] {path} -> {r.status_code}')
            continue
        name = (path.replace('/src/', '').replace('/', '__'))
        with open(os.path.join(OUT, name), 'w', encoding='utf-8') as fh:
            fh.write(r.text)
        urls = sorted(set(re.findall(r'url:\s*[`"]([^`"]+)[`"]', r.text)))
        print(f'[OK] {path} -> {len(r.text)}B, {len(urls)} url(s)')


if __name__ == '__main__':
    main()
