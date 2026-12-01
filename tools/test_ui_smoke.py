# -*- coding: utf-8 -*-
"""
界面冒烟：起 mock 工时系统 + Flask 应用，用真实浏览器走一遍
登录 -> 任务同步 -> 月历渲染 -> 切月回显 -> 提交前确认，并截图留证。

验证点：
  1. 登录页正常渲染、登录成功
  2. 任务下拉出现任务，页面出现「可填 X ~ Y」角标
  3. 月历上窗口外日期带 out-of-window 标记（截图里能看到斜纹 + 「窗外」）
  4. 已填（已提交）记录显示为 filled，且不再叠窗外标记
  5. 点「提交本月工时」会先弹不可撤回确认，取消后不产生任何写入

运行：python tools/test_ui_smoke.py
截图：tools/screenshots/ui_new_system.png、ui_november.png
"""
import os
import sys
import threading
import time
from datetime import date, timedelta

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.stdout.reconfigure(encoding='utf-8')

os.environ['GONGSHI_NEW_URL'] = 'http://127.0.0.1:8899'
os.environ.pop('TIMESHEET_SYSTEM', None)

from tools import mock_new_system as mock    # noqa: E402

PORT = 5056
SHOT = os.path.join('tools', 'screenshots', 'ui_new_system.png')
SHOT_PREV = os.path.join('tools', 'screenshots', 'ui_november.png')

TODAY = date.today()
YESTERDAY = TODAY - timedelta(days=1)
TODAY_STR = TODAY.strftime('%Y-%m-%d')
YDAY_STR = YESTERDAY.strftime('%Y-%m-%d')
MONTH_NUM = TODAY.month


def main():
    mock_srv = mock.start(8899)

    # 预置一条「昨天已提交」的记录：既在补填窗口内，又可用于验「已填」与「窗外」的显示优先级
    import requests
    hdr = {'Authorization': 'Bearer ' + mock.TOKEN, 'TENANT-ID': '1'}
    r = requests.post('http://127.0.0.1:8899/api/project/timesheet', headers=hdr, json={
        'id': '', 'wbsTaskId': 'task-1', 'workDate': YDAY_STR, 'workHours': 8,
        'workDesc': '历史已填', 'deliverable': '', 'completion': 80, 'confirmFlag': '0',
    }, timeout=10)
    rid = r.json().get('data')
    requests.post('http://127.0.0.1:8899/api/project/timesheet/submit', headers=hdr,
                  json={'timesheetIds': [rid]}, timeout=10)
    print(f'  [OK] 预置历史记录 id={rid}（{YDAY_STR}, 8h, 已提交）')

    import app as appmod
    appmod.check_activated = lambda *a, **kw: (True, {'activated': True})
    threading.Thread(
        target=lambda: appmod.app.run(host='127.0.0.1', port=PORT,
                                      debug=False, threaded=True, use_reloader=False),
        daemon=True).start()
    time.sleep(2.5)

    from playwright.sync_api import sync_playwright

    failures = []

    def check(name, cond, detail=''):
        print(f'  {"[OK]" if cond else "[X]"} {name}{("  " + detail) if detail else ""}')
        if not cond:
            failures.append(name)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={'width': 1500, 'height': 1100})
        page.on('console', lambda m: print(f'    [console:{m.type}] {m.text[:200]}')
                if m.type == 'error' else None)
        page.on('pageerror', lambda e: print(f'    [pageerror] {str(e)[:300]}'))
        page.goto(f'http://127.0.0.1:{PORT}/', wait_until='networkidle', timeout=60000)

        page.fill('#username', mock.USERNAME)
        page.fill('#password', mock.PASSWORD)
        page.click('button[type="submit"]')
        page.wait_for_url('**/dashboard', timeout=30000)
        try:
            page.wait_for_function(
                "() => !document.getElementById('monthTitle').textContent.includes('加载中')",
                timeout=20000)
        except Exception:      # noqa: BLE001
            failures.append('calendar-not-rendered')
        page.wait_for_timeout(800)

        body = page.inner_text('body')
        check('页面包含「可填」窗口角标', '可填' in body)
        check('页面包含「工作描述」输入框', '工作描述' in body)
        check('任务下拉有任务', page.locator('.task-dropdown-item').count() > 0)
        check('窗口外单元格已标记', page.locator('td.out-of-window').count() > 0,
              f'{page.locator("td.out-of-window").count()} 个')

        os.makedirs(os.path.dirname(SHOT), exist_ok=True)
        page.screenshot(path=SHOT, full_page=True)
        print(f'  [OK] 截图已保存 {SHOT}')

        # ---- 提交前的不可撤回确认（取消后不应产生任何写入）----
        records_before = len(mock.STATE.records)
        dialogs = []
        page.on('dialog', lambda d: (dialogs.append(d.message), d.dismiss()))
        page.fill(f'input.cell-hour[data-date="{TODAY_STR}"]', '8')
        page.wait_for_timeout(300)
        page.click('#submitAllBtn')
        page.wait_for_timeout(1200)
        check('弹出提交确认框', len(dialogs) > 0)
        if dialogs:
            check('确认框说明不可撤回', '不能修改也不能删除' in dialogs[0],
                  dialogs[0].splitlines()[0][:40])
        check('取消后没有写入', len(mock.STATE.records) == records_before,
              f'{records_before} -> {len(mock.STATE.records)}')

        # ---- 看昨天所在月份，验证「已填」与「窗外」不打架 ----
        if YESTERDAY.month != TODAY.month:
            page.click('#prevMonth')
            page.wait_for_function(
                f"() => document.getElementById('monthTitle').textContent.includes('{YESTERDAY.month} 月')",
                timeout=15000)
            page.wait_for_timeout(600)

        cls = page.get_attribute(f'td[data-date="{YDAY_STR}"]', 'class') or ''
        check('已填日期显示为 filled', 'filled' in cls, cls)
        check('已填日期不再叠窗外标记', 'out-of-window' not in cls)
        page.screenshot(path=SHOT_PREV, full_page=True)
        print(f'  [OK] 含已填记录的月份截图已保存 {SHOT_PREV}')

        browser.close()

    mock_srv.shutdown()
    print('\n' + ('[OK] 界面冒烟通过' if not failures else f'[X] 失败: {failures}'))
    return 0 if not failures else 1


if __name__ == '__main__':
    raise SystemExit(main())
