# -*- coding: utf-8 -*-
"""
界面冒烟：起 mock 工时系统 + Flask 应用，用真实浏览器走一遍
登录 -> 任务同步 -> 月历渲染，并截图留证。

验证点：
  1. 登录页正常渲染、登录成功
  2. 任务下拉出现任务
  3. 月历上出现「可填 X ~ Y」角标
  4. 窗口外的日期带 out-of-window 标记（截图里能看到斜纹 + 「窗外」）

运行：python tools/test_ui_smoke.py
截图：tools/screenshots/ui_new_system.png
"""
import os
import sys
import threading
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.stdout.reconfigure(encoding='utf-8')

os.environ['GONGSHI_NEW_URL'] = 'http://127.0.0.1:8899'
os.environ.pop('TIMESHEET_SYSTEM', None)

from tools import mock_new_system as mock    # noqa: E402

PORT = 5056
SHOT = os.path.join('tools', 'screenshots', 'ui_new_system.png')


def main():
    mock_srv = mock.start(8899)

    # 先通过接口造一条「历史已填」记录（11-30，在窗口内），用于验证已填状态与窗外标记不打架
    import requests
    hdr = {'Authorization': 'Bearer ' + mock.TOKEN, 'TENANT-ID': '1'}
    r = requests.post('http://127.0.0.1:8899/api/project/timesheet', headers=hdr, json={
        'id': '', 'wbsTaskId': 'task-1', 'workDate': '2026-11-30', 'workHours': 8,
        'workDesc': '历史已填', 'deliverable': '', 'completion': 80, 'confirmFlag': '0',
    }, timeout=10)
    rid = r.json().get('data')
    requests.post('http://127.0.0.1:8899/api/project/timesheet/submit', headers=hdr,
                  json={'timesheetIds': [rid]}, timeout=10)
    print(f'  [OK] 预置历史记录 id={rid}（2026-11-30, 8h, 已提交）')

    import app as appmod
    appmod.check_activated = lambda *a, **kw: (True, {'activated': True})
    threading.Thread(
        target=lambda: appmod.app.run(host='127.0.0.1', port=PORT,
                                      debug=False, threaded=True, use_reloader=False),
        daemon=True).start()
    time.sleep(2.5)

    from playwright.sync_api import sync_playwright

    failures = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={'width': 1500, 'height': 1100})
        page.on('console', lambda m: print(f'    [console:{m.type}] {m.text[:200]}')
                if m.type in ('error', 'warning') else None)
        page.on('pageerror', lambda e: print(f'    [pageerror] {str(e)[:300]}'))
        page.on('response', lambda r: print(f'    [http] {r.status} {r.url[-70:]}')
                if '/api/' in r.url and r.status >= 400 else None)
        page.goto(f'http://127.0.0.1:{PORT}/', wait_until='networkidle', timeout=60000)

        page.fill('#username', mock.USERNAME)
        page.fill('#password', mock.PASSWORD)
        page.click('button[type="submit"]')
        page.wait_for_url('**/dashboard', timeout=30000)

        # 等月历真正渲染出来（标题从「加载中...」变成 YYYY 年 M 月）
        try:
            page.wait_for_function(
                "() => !document.getElementById('monthTitle').textContent.includes('加载中')",
                timeout=15000)
        except Exception as exc:      # noqa: BLE001
            print(f'    [X] 月历未渲染完成: {exc}')
            failures.append('calendar-not-rendered')
        page.wait_for_timeout(800)

        body = page.inner_text('body')
        for kw in ('可填', '工作描述'):
            ok = kw in body
            print(f'  {"[OK]" if ok else "[X]"} 页面包含「{kw}」')
            if not ok:
                failures.append(kw)

        out_of_window = page.locator('td.out-of-window').count()
        print(f'  {"[OK]" if out_of_window else "[X]"} 「窗外」单元格数量 = {out_of_window}')
        if not out_of_window:
            failures.append('out-of-window')

        task_items = page.locator('.task-dropdown-item').count()
        print(f'  {"[OK]" if task_items else "[X]"} 任务下拉项 = {task_items}')
        if not task_items:
            failures.append('tasks')

        os.makedirs(os.path.dirname(SHOT), exist_ok=True)
        page.screenshot(path=SHOT, full_page=True)
        print(f'  [OK] 截图已保存 {SHOT}')

        # ---- 切到上月，验证「已填」与「窗外」不打架 ----
        page.click('#prevMonth')
        page.wait_for_function(
            "() => document.getElementById('monthTitle').textContent.includes('11 月')",
            timeout=15000)
        page.wait_for_timeout(600)

        cls_1130 = page.get_attribute('td[data-date="2026-11-30"]', 'class') or ''
        check = lambda name, cond: (  # noqa: E731
            print(f'  {"[OK]" if cond else "[X]"} {name}'),
            None if cond else failures.append(name))
        check('11-30 显示为已填', 'filled' in cls_1130)
        check('11-30 不再打窗外标记', 'out-of-window' not in cls_1130)
        check('11 月仍有窗外标记', page.locator('td.out-of-window').count() > 0)
        nov_shot = os.path.join('tools', 'screenshots', 'ui_november.png')
        page.screenshot(path=nov_shot, full_page=True)
        print(f'  [OK] 11 月截图已保存 {nov_shot}')

        browser.close()

    mock_srv.shutdown()
    print('\n' + ('[OK] 界面冒烟通过' if not failures else f'[X] 失败: {failures}'))
    return 0 if not failures else 1


if __name__ == '__main__':
    raise SystemExit(main())
