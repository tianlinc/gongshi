# -*- coding: utf-8 -*-
"""
验证密码加密与官方前端完全一致。

思路：打开新系统登录页，用**不存在的用户名** + 固定假密码提交，拦截真实
请求体里的 password 参数，与本地 NewTimesheetClient.encrypt_password 的结果比对。
固定 key + 固定 IV = 确定性加密，两者必须逐字符相同。
"""
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, '.')
from new_timesheet_client import NewTimesheetClient   # noqa: E402

URL = 'http://10.111.36.3:8888'
FAKE_USER = 'zzz_probe_nonexistent'
FAKE_PASS = '123456'

sys.stdout.reconfigure(encoding='utf-8')

local = NewTimesheetClient(URL).encrypt_password(FAKE_PASS)
print('[本地] encrypt_password(%r) = %s' % (FAKE_PASS, local))

captured = {}


def on_request(req):
    if '/auth/oauth2/token' in req.url:
        captured['url'] = req.url
        captured['body'] = req.post_data or ''


with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    page.on('request', on_request)
    page.goto(URL, wait_until='networkidle', timeout=60000)
    page.wait_for_timeout(1500)

    # 登录页表单（Element Plus）
    page.fill('input[placeholder*="账号"], input[placeholder*="用户名"]', FAKE_USER)
    page.fill('input[type="password"]', FAKE_PASS)
    page.keyboard.press('Enter')
    page.wait_for_timeout(3000)

    print('[浏览器] url =', captured.get('url', '(未捕获)'))
    print('[浏览器] body =', captured.get('body', '(未捕获)'))
    browser.close()

if not captured.get('body'):
    print('[X] 没抓到登录请求，可能页面结构或交互方式变了')
    raise SystemExit(1)

from urllib.parse import parse_qs   # noqa: E402
remote = parse_qs(captured['body']).get('password', [''])[0]
print('[对比] 前端密文 =', remote)
print('[对比] 本地密文 =', local)
print('[结果]', '一致 ✓' if remote == local else '不一致 ✗')
