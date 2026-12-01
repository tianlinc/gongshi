# 工时填报系统

一个把公司工时填报**批量化**的桌面/Web 工具：一次把一周（或整月）的工时填完并提交，
比在原系统界面里一格格点快得多。

- **默认目标**：新工时系统 `http://10.111.36.3:8888`（pig4cloud + Vue3，REST 接口）
- **回滚后备**：老 RDM 平台 `http://10.111.36.3:2029`（JSF），设 `TIMESHEET_SYSTEM=rdm` 启用

## 当前状态

- ✅ **登录** — 新系统 OAuth2（密码 AES-CFB 加密，与官方前端一致）；老 RDM 走 JSF 登录
- ✅ **任务同步** — 新系统按周矩阵聚合「我能填的任务」，无需浏览器抓页面
- ✅ **工时提交** — 草稿保存 + 提交审批一体化
- ✅ **补填窗口** — 实时跟随系统参数，超窗提前拦截并说明原因
- ⚠️ **全员日报** — 新系统未提供该接口，功能降级为提示（老 RDM 链路仍可用）

## 启动

```bash
# 安装依赖（首次）
pip install flask flask-cors requests pycryptodome beautifulsoup4

# 启动
python app.py
# 或双击 start.bat

# 浏览器访问
http://localhost:5000
```

## 目录结构

```
gongshi/
├── app.py              # Flask 主程序（RDMClient + 路由）
├── start.bat           # 一键启动脚本
├── templates/          # 前端页面
│   ├── login.html      # 登录页
│   └── dashboard.html  # 工时填写主页
├── tools/              # 探测脚本和抓到的页面样本
│   ├── explore.py      # 自动探测 RDM 系统菜单/接口
│   ├── test_pages.py   # 直接拉取已知关键页面
│   └── *.html          # 已抓到的页面（main / myTask / workLogList）
├── docs/               # 详细文档
└── archive/            # 旧版本（v1，仅供参考）
```

## 关键发现（已通过探测确认）

登录端点和加密方式：

- 登录页：`GET /index.jsp`
- 提交：`POST /j_security_check`
- 字段：`j_username`、`j_password`，两者都是 **先 base64 再 AES-ECB 加密**
- AES key（硬编码在 `/scripts/index.js`）：`abcdefgabcdefg12`

任务/工时相关页面（从 `main.do` 菜单 HTML 中提取）：

- 我的任务：`/pages/task/list/myTask.jsf`
- 工作日志：`/pages/myspace/log/workLogList.jsf`
- 任务类型切换（页面内 radio）：
  - `myRecive` → 我负责的任务
  - `myReciveActor` → 我参与的任务
  - `myAssign` → 我分配的任务
  - `myAudit` → 待我审核的任务

## 下一步对接

要把示例数据换成真接口，需要补两件事：

1. **任务列表抓取** — `myTask.jsf` 是 JSF 页面，任务表格由 `tableMain` 通过 AJAX 加载。
   下一步用浏览器 F12 抓真实请求（URL + payload），改写 `RDMClient.get_my_tasks()`。
2. **工时提交** — 同样需要在 RDM 里手动填一次工时，抓 `workLogList.jsf` 上的提交请求，
   改写 `RDMClient.submit_work_log()`。

`tools/explore.py` 可重新跑一次拉取最新的菜单 HTML，`tools/test_pages.py` 直接拉指定页面。

## 详细文档

- `docs/使用说明.md` — 完整使用指南、配置项、FAQ
- `docs/完整说明-用户版.md` — 给最终用户的快速上手版
