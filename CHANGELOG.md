# CHANGELOG

## V1.4.0 (2026-12-01)

对接公司新工时系统（`http://10.111.36.3:8888`，pig4cloud + Vue3），老 RDM 链路保留为回滚后备。

### 新增

- **新系统客户端 `new_timesheet_client.py`**：OAuth2 password 登录（AES-CFB/NoPadding，IV=key，与前端 CryptoJS 逐字节一致）、`weekly-matrix` 任务聚合、周/月回显、草稿→提交两段式写入
- **系统切换开关**：`TIMESHEET_SYSTEM=new|rdm`，默认 `new`；两个客户端方法签名一致，Flask 路由与前端模板无需区分系统
- **补填窗口动态化**：实时读系统参数 `PJT_TIMESHEET_BACKFILL_DAYS`，`/api/tasks` 下发 `window` 字段；月历上方显示「可填 X ~ Y」；批量提交自动跳过窗口外日期并提示。管理员调大参数后工具自动放开，无需发版
- **工作描述输入框**：新系统 `workDesc` 必填，默认用任务名兜底，填过的值记在 localStorage

### 变更

- 用户可见文案中的「RDM」统一改为「工时系统」，硬编码 `10.111.36.3:2029` 改为 `10.111.36.3:8888`
- 系统地址配置接口按当前模式读写对应地址（新旧系统各自存储，互不影响）

### 限制（新系统服务端行为，非工具缺陷）

- 补填窗口 `[今天-(N-1), 今天]` 由服务端强校验，创建和修改两条路径都校验，客户端无法绕过（已实测字段变体/租户头/驳回分支/隐藏接口均无效）
- 提交后的记录不可修改、不可删除，只能等项目经理驳回
- 同任务同日期只允许一条记录
- `completion`（完成率）可写入但接口不回显
- 新系统未提供全员工时明细接口，「全员日报」功能降级为提示

## V1.1.12 (2026-07-15)

修复 v1.1.10 去掉 AppId 花括号后覆盖安装导致桌面快捷方式重复、安装目录文件共存的问题。

### 修复

- **AppId 回退**：`setup.iss` 的 `AppId` 从纯字符串 `A8F3C2B1-...` 回退为 `{{A8F3C2B1-...}}`（双花括号），与 v1.1.7-v1.1.9 时代保持一致。v1.1.10 去掉花括号后 Inno Setup 将其识别为全新应用，不会触发 IsUpgrade，导致新旧两套注册表项、快捷方式、文件并存
- **GetUninstallString 双路径查找**：先查花括号格式 `{GUID}_is1`（存量），再回退查纯字符串格式（v1.1.10 遗留），确保无论旧版本是哪种格式都能正确匹配卸载
- **KNOWN_APP_ID 双值兼容**：`_desktop_common.py` 同时保存花括号和纯字符串两个 AppId，依序查找
- **InstallDelete 补充**：新增 `{autodesktop}\IEI Timer Faster.lnk` 清理，兜底删除旧桌面快捷方式

## V1.1.11 (2026-07-15)

修复在线更新下载失败后无法重试、按钮状态错乱两个问题。

### 修复

- **下载重试机制**：`_do_download()` 重写为 retry loop，最多重试 2 次（间隔 2s）。覆盖 `IncompleteRead`/`ConnectionError`/`ChunkedEncodingError` 等网络异常，重试耗尽后提示"网络不稳定，下载失败，请重试"
- **按钮状态修复**：
  - 点击下载 → 按钮文案改为"正在下载..."，下载中隐藏按钮、显示进度条
  - 下载失败 → 按钮恢复为"下载更新"，可重新点击重试
  - 安装失败 → 按钮恢复为"下载更新"，可重新点击重试

## V1.1.10 (2026-07-14)

修复安装目录跳变的真正根因：ExpandConstant({GUID}) 两阶段转义链导致注册表查找静默失败。

### 修复

- **AppId 两阶段转义链根因修复**：`setup.iss` 的 `GetUninstallString()` 中 `ExpandConstant` + `{#emit SetupSetting("AppId")}` 形成两阶段转义链——ISPP 将 `{{GUID}}` 处理为 `{GUID}`（含花括号），然后 `ExpandConstant` 将 `{GUID}` 当作未知常量替换为空字符串，导致注册表路径被破坏（`_is1`），`IsUpgrade` 永远返回 `False`、安装器走全新安装路径
  - `setup.iss` AppId 改为**纯字符串** `A8F3C2B1-...`（无花括号）
  - `GetUninstallString` 注册表路径改为**字面量字符串**（无 ExpandConstant、无 {#emit}）
  - `_desktop_common.py` `KNOWN_APP_ID` 同步更新为无花括号纯字符串

### 文档

- **RELEASE_PROCEDURE.md**：新增踩坑 #9（ExpandConstant 未知常量吞并），附录二期望结果更新
- **RELEASE_CHECKLIST.md**：重写坑 #2 为两阶段转义链的完整描述

## V1.1.9 (2026-07-14)

V1.1.8 的修正版本，修复在线更新安装目录变化问题，更新发布流程文档。

### 修复

- **在线更新安装目录变化**：`restart_and_install()` 中 `target_dir` 改用 `sys.executable` 直接取当前进程目录，不再依赖注册表 AppId 查找。注册表查不到时 fallback 到硬编码默认路径导致安装目录改变（commit `07b07b0`）

### 文档

- **RELEASE_PROCEDURE.md**：新增踩坑 #8（在线更新 target_dir 来源），完整的现象/根因/修复/教训
- **RELEASE_CHECKLIST.md**：新增第 5 项检查——在线更新 `target_dir` 是否来自 `sys.executable`

## V1.1.8 (2026-07-14)

V1.1.7 的修正重建版本，无逻辑变更，仅修复 CI 编译配置使其可正确构建安装包。

### 修复

- **Inno Setup `AppId` 常量解析错误**：将 `{GUID}` 改为 `{{GUID}}`（Inno Setup 对字面量 `{` 的转义语法），修复 ISCC 编译 `Unknown constant` 错误
- **CI 错误遮蔽**：PyInstaller 和 ISCC 步骤增加 `|| exit /b %errorlevel%` 错误检查

## V1.1.7 (2026-07-14)

### 修复

- **RDM 自定义列导致任务名称识别为日期（INSPUR-93）**
  - 将 `_parse_a4j_tasks()` 从硬编码 td 索引改为内容特征识别（`span.item-span`、onclick 模式、日期正则），不再依赖列位置
  - 增加父任务自动过滤（`node-span` class 检测），避免无法填写工时的摘要行出现在任务列表中
  - 增加三级回退策略：当任务名列被彻底隐藏时，依次从链接 onclick 模式、非项目链接文字、纯文本中恢复任务名
  - 将 FC/CL 状态加入已知排除列表，不再打印"未知任务状态"警告

- **桌面应用限制单实例窗口（INSPUR-94）**
  - 基于 socket 端口绑定实现跨平台（Windows + Mac）单实例锁
  - 第二个实例启动时自动通知已有实例将窗口置前，然后退出
  - 通过 pywebview 窗口 API 实现 `on_top` 临时置顶 + 恢复，兼容 Edge WebView2
