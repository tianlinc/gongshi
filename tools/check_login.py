# -*- coding: utf-8 -*-
"""
真实账号连通性自检（只读，不提交任何工时）。

用途：在不把密码贴到聊天/日志里的前提下，验证新工时系统这条链路是否通。
密码通过 getpass 交互输入（不回显、不写盘），也可以用环境变量 NEW_USER/NEW_PASS。

检查内容（全部只读）：
  1. 登录（验证 AES-CFB 加密与 OAuth2 链路）
  2. 补填窗口（读系统参数）
  3. 任务列表（weekly-matrix 聚合）
  4. 本月已填回显

用法：
    python tools/check_login.py                # 交互输入账号密码
    python tools/check_login.py --mock         # 用本地 mock 自测脚本本身
    set NEW_USER=xxx & set NEW_PASS=yyy & python tools/check_login.py
"""
import getpass
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.stdout.reconfigure(encoding='utf-8')

from datetime import datetime     # noqa: E402

from new_timesheet_client import NewSystemError, NewTimesheetClient   # noqa: E402


def main():
    use_mock = '--mock' in sys.argv
    if use_mock:
        from tools import mock_new_system as mock
        mock.start(8899)
        os.environ['GONGSHI_NEW_URL'] = 'http://127.0.0.1:8899'
        username, password = mock.USERNAME, mock.PASSWORD
        print('[MOCK] 使用本地 mock 系统自测脚本本身\n')
    else:
        username = (os.environ.get('NEW_USER') or '').strip()
        password = os.environ.get('NEW_PASS') or ''
        if not username:
            username = input('工时系统用户名: ').strip()
        if not password:
            password = getpass.getpass('密码（不回显）: ')

    client = NewTimesheetClient()
    print(f'目标地址: {client.base_url}')

    print('\n[1] 登录')
    result = client.login(username, password)
    if not result.get('success'):
        print(f'  [X] {result.get("message")}')
        return 2
    print(f'  [OK] 登录成功 user={client.username}')

    print('\n[2] 补填窗口')
    win = client.get_window_info()
    print(f'  [OK] 可填 {win["earliest"]} ~ {win["latest"]}（最近 {win["days"]} 天，含今天）')

    print('\n[3] 任务列表')
    tasks = client.get_my_tasks_http()
    if not tasks:
        print('  [!] 没有可填报的任务（确认你名下有进行中的任务）')
    for t in tasks:
        print(f'  - [{t["status"]}] {t["name"][:40]}  ({t["plan_start"]} ~ {t["plan_end"]})')

    print('\n[4] 本月已填回显')
    month = datetime.now().strftime('%Y-%m')
    existing = client.get_month_existing(month)
    if existing:
        for date in sorted(existing):
            print(f'  - {date}  {existing[date]["hour"]}h')
    else:
        print('  （本月还没有记录）')

    print('\n[OK] 链路自检通过：登录、取任务、回显都正常，可以正常使用了')
    print('     本次全程只读，没有提交或修改任何工时记录。')
    return 0


if __name__ == '__main__':
    try:
        raise SystemExit(main())
    except NewSystemError as e:
        print(f'\n[X] 业务错误：{e}')
        raise SystemExit(2)
    except KeyboardInterrupt:
        raise SystemExit(130)
