# Qx 当前任务与验证状态

> 状态：Current · 基线：v0.6.108 · 最后整理：2026-09-07
>
> 本文件只保留正在进行、明确阻塞或下一次必须复核的工作。已完成记录、旧实现计划和未重新确认的历史验收项保存在 [`docs/archive/task-ledger-through-v0.6.101.md`](docs/archive/task-ledger-through-v0.6.101.md)，不会自动作为当前待办继续累积。

## 维护约定

- 每个条目必须写清状态、范围和可验证的完成条件；不把架构正文复制到这里。
- 完成后只保留本次发布周期需要追溯的简短证据；发版后移入历史台账。
- 自动检查、浏览器回归、签名桌面复核、Windows Action、发布和线上资产是不同证据，不互相替代。
- 当前接口与 UI 规则分别以 [`docs/README.md`](docs/README.md) 和 [`UI_SPEC.md`](UI_SPEC.md) 为准。

## 当前工作

### Fix — RSS 组件滚动与列表键盘导航（v0.6.121）

- 修复 `QxShell` 对所有 `role="listbox"` 过宽拦截导致主列表内方向键/翻页/滚动/快捷键失效的问题，收窄为仅对打开态浮层列表让权；补充 `.qx-shell-main` 行高约束、隐藏活动区后的焦点恢复及悬浮滚动条短轨道夹紧。
- 修复 RSS 阅读进度恢复在键盘/触控滚动后被 `ResizeObserver` 拽回原位、阅读期间列表选中回弹、未读筛选点击跳顶、`openArticle` / V2EX 评论 / 原文抓取异步竞态、Windows 封面触发正文图重加载以及宽表格横向溢出；主页 RSS 区域补齐键盘滚动并保留底部留白。
- 验证：TypeScript、Vite 生产构建、仓库门禁（除本地缺失 `qx-plugins` 的 3 组外）与真实 Chrome 8 项 RSS/主页滚动回归及媒体查看器回归通过；本次未改 Rust，未在 macOS/Windows 安装态实机复核，插件 revision 保持 `f48ca36142ae1d034b9ba72af4b7544e11d91e5a`。

### Hotfix — Windows 截图圈选句柄失效（2026-10-08）

- 修复 `show region picker: the underlying handle is not available` 后持续复用失效窗口的问题。
  根级窗口端口验证 HWND/IsWindow；仅失效时换私有 native label 重建，健康 HWND 继续复用。
  picker、外屏 shade、就绪握手、穿透、Esc/原生关闭与录屏边框共用逻辑窗口解析；补齐恢复窗与 shade capability。
- 显示失败时隐藏所有圈选层并清空 session/冻结快照；窗口展示与跨屏跟踪归入 picker_window，selection 收敛至 1000 行以内。
- 验证：完整 check、TypeScript/Vite、Windows MSVC fmt/check；真实 WebView2 的失效 HWND 注入、重建、逻辑标签解析及连续复用通过，原有 3 窗口 × 9 项浏览器策略断言通过。
  最终 Windows Tauri release 构建与 MSI/NSIS 打包通过。
  原生 probe 退出仍有既有 Chrome_WidgetWin_0 unregister 1412 诊断，不记作零诊断运行。
- 紧急发布使用 v0.6.120；插件 revision 保持 f48ca36142ae1d034b9ba72af4b7544e11d91e5a。
  未替换本机安装版，完整截图成品、多屏/录屏和 macOS 安装态仍待复核；远端构建只取一次状态快照。

### Release — v0.6.119（2026-10-07）

- 合入共享大图查看、配置主页滚动与已完成的 WebView 默认行为修复；相对 v0.6.118 累计 1,620 行改动，触发 change-volume 发版门禁。
- 验证：完整 check、TypeScript/Vite、macOS cargo fmt/check 通过；生产 Shell/Workbench 大图浏览器回归加载最新 document policy，确认缩放、平移、Esc/焦点和异步关闭行为兼容。
- 插件目录仍固定在远端开发分支可达的 `f48ca36142ae1d034b9ba72af4b7544e11d91e5a`，不发布另一检出中的 Speedtest 市场草稿。安装版未替换；跨平台产物状态以 Tag 工作流单次快照为准。

### Fix — WebView 浏览器默认行为（2026-10-06）

- 所有窗口使用统一原生 policy 与 document-start/子 frame 兜底，关闭网页查找、打印、
  刷新、历史导航、整页缩放与 release DevTools；业务同键动作、编辑菜单、复制粘贴和 IME 优先。
  未声明专用动作的 `Cmd/Ctrl+F` 聚焦并选中当前模块搜索。
- 辅助窗统一创建端口，主窗显式关闭 autofill/zoom。真实 WebView2 消融发现新 controller
  会重置共享 profile 的 autofill，现已在创建期关闭，门禁禁止模块绕过此端口。
- 验证：完整 check、TypeScript/Vite、MSVC fmt/check、464 项浏览器/沙箱回归、
  120 组生产 Shell 布局与交互回归、3 窗口 × 9 项真实 WebView2 设置通过。
  Windows MSI/NSIS 最终构建通过；本机 v0.6.117 未替换，安装态物理按键与 macOS 实机未验。

### QxAI — 结构化提问与快捷下一步（2026-10-05）

- `ask_user_question` 兼容 AskYourQuestion / AskUserQuestion；有界问题与选项持久化在工具步骤中，Native/ReAct 提问后结束当轮并暂停队列。单选快发、多选/多题提交、自定义回答与跳过不隐式授权其它工具。
- `suggest_next_actions` 生成最多 3 个可选下一步；QxAI 与 P仔复用最新消息校验和普通发送端口，保留草稿/附件/Skill，不额外发起推荐请求。
- 验证：完整 check、TypeScript/Vite、MSVC fmt/check；运行时覆盖别名、输入校验、JSON 恢复、双路径暂停和 sibling tool 隔离；浏览器覆盖 24 组中英/明暗/宽窄窗口及 P仔投影、键盘快发、队列暂停、历史禁用和草稿保留。原有聊天/列表/Shell 回归同时通过。真实供应商选择工具及安装态交互尚未验证。
- 与此前思考标题、视觉对齐和原生选择器修复合并为 v0.6.118，触发 change-volume 发布门禁；安装版未替换，远端构建结果单次快照记录。

### QxAI / Workbench — 对齐与紧凑列表（2026-10-04）

- 搜索文字、列表标题与分组标题共用宿主坐标，保留 Windows 拖拽区；QxAI 会话复用 Workbench 图标轨和选中态。助手元信息、Context 字级、模型弹层与 Skill 命令列表同步收敛。
- 验证：完整 check、TypeScript / 生产构建与生产组件浏览器回归通过；64 组 Windows/macOS × 中英 × 明暗 × 360/680/980/1280px 覆盖列表、阅读列、Composer、模型菜单与 Skill 边界。数据和原生 IPC 使用夹具，未替换安装版或调用真实供应商。
- 原有思考折叠、模型切换、消息滚动回归及 Shell 的 120 组布局/交互检查通过；Shell 测试快捷键改为跟随宿主平台。

### QxAI — 思考步骤简短标题（2026-10-04）

- 参考 AI Elements 的逐步 label / description，在每条思考的收起行显示已有正文的小标题；
  无标题时取首个有效行的首句，去掉 Markdown 标记并限制为 60 个 Unicode 字符。
  旧消息直接受益，不增加模型请求、不修改原文，流式更新保留独立展开状态。
- 验证：完整 `npm run check`、TypeScript / 生产构建、标题提取用例与生产组件浏览器回归通过；
  覆盖中英 × 明暗、360px 单行省略、键盘展开、流式完成保留展开与原文。未替换安装版；
  本次未改 Rust，未运行原生构建或真实供应商验收。

### Fix — QxAI 附件窗口与供应商名称（2026-10-04）

- 同步 v0.6.117 及其固定插件 revision；附件和截图目录选择统一经过宿主文件选择保护，
  中途焦点回传不提前释放，选择/取消/失败均释放且不残留长延时。
- 会话列表、tooltip、空状态和位置 Island 按当前供应商/模型目录显示名称；支持名称搜索，
  缺失目录时回退 ID，持久化身份与历史模型快照不变。
- 验证：完整 check、TypeScript / Vite build、MSVC cargo check / fmt、6 项窗口 Rust 回归、
  文件选择保护的选择/取消/失败/IPC 失败回归通过；真实列表组件浏览器覆盖中英 × 明暗、
  360px 名称、tooltip 与名称/ID 搜索。Windows MSI / NSIS 本地构建通过，含工作区已有
  思考标题改动；未替换安装版，真实文件选择、取消后自动隐藏与 macOS 安装态仍待复核。

### QxAI — Composer 模型切换器（2026-10-02）

- 参考 ZCode 将模型切换从易在窄窗消失的 Context 双下拉迁到 Composer：单一触发器在同一弹层按供应商分组，展示常用、视觉、推理与上下文能力，并提供长目录搜索和模型管理入口。
- 保留当前会话中尚未出现在目录里的模型；切换按 provider/model 原子更新且只影响后续 turn。流式生成期间锁定入口，选择完成后焦点回到输入框；方向键、Home/End、Esc 与窄窗截断遵循原生菜单连续性。
- 验证：TypeScript、生产构建、完整 check、Rust 格式/编译、Apple Silicon `.app` bundle 与生产组件浏览器回归通过；浏览器覆盖中英文 × 明暗、搜索与方向键切换、输入焦点恢复、管理入口，以及 360px 弹层边界和触发器可辨识度。不替换安装版、不调用真实供应商接口。

### QxAI — 会话阅读布局与滚动跟随（2026-10-02）

- 对照 ZCode 会话时间线，将 Transcript 与 Composer 收敛到同一 760px 内容轴，修复输入 dock
  选择器误把外壳本身压窄的问题；分栏分隔线只由公共 resize handle 绘制。
- 流式输出只在用户位于底部时跟随；离底阅读保持位置并在输入区上方提供“回到最新消息”，
  切换会话在当前进程内恢复各自阅读位置。工具展开内容去掉重复外层卡片，仅保留时间线导轨与
  参数/结果面板。
- 验证：生产组件浏览器回归覆盖中英文 × 明暗、360/680px 无横向溢出与内容轴偏移，并重复
  通过离底追加不抢滚动、会话位置恢复、点击贴底及后续增量继续跟随；TypeScript、build 与
  完整 check 通过。未替换安装版或调用真实供应商流式接口。

### Launcher — 配置主页滚动（2026-10-02）

- 配置面板统一为单一滚动区，溢出时显示共享 3px 细滚动条与底部渐隐提示；滚到底隐藏提示，末项保留 48px 间距。窗口窄小时按 Popover 可用空间约束尺寸。
- 生产组件配合合成目录/mock IPC 完成浏览器复核：标题、输入框、文字、图标、按钮与开关上的滚轮均滚动面板；覆盖底部不串滚背景、动态无溢出、关闭清理、中英/明暗/窄窗。全量检查与生产构建通过；未替换安装版。

### Workbench — 共享大图查看（2026-10-02）

- Bing 等插件沿用 `detail.image(s)`，点击详情图进入共享预览；50%–400% 缩放、复位、普通滚轮浏览、Shift 横移、修饰键滚轮锚点缩放与溢出拖拽统一由宿主处理。
- 预览立即打开，当前图片及前后各两张按需复用缓存；修复 Dialog 延迟挂载监听、长图顶部/底部可达、关闭焦点恢复与异步旧请求重开问题。查看器样式从列表样式拆出。
- 验证：全量 `npm run check`、TypeScript 与生产构建通过；`scripts/check-media-viewer-browser.mjs` 使用生产 Shell/Workbench、合成图片与 mock IPC 验证缩放、双向平移、切图、Esc、缓存重开、错误恢复及中英/明暗/窄窗布局。
- 未替换安装版，未进行 macOS/Windows 安装态或真实 Bing 网络验收；本轮不改 Rust、插件包与插件接口。主检出的并行 QxAI 工作不属于本任务。

### QxAI — 实时思考钟与原生文件工具（2026-09-22）

- 思考耗时改为首个真实 reasoning / tool 事件起算的墙钟时间；运行中按秒对齐更新，完成后
  持久化同一口径。折叠行使用 `mm:ss` / `hh:mm:ss` 机场翻页数字，并尊重减少动态偏好。
- 对照 ZCode 的 Read / Glob / Write / Edit 分工，增加 Qx 原生 `file_info`、`list_directory`、
  `glob_files`、`read_file`、`write_file` 与 `edit_file`；读取/遍历有界，覆盖与精确编辑要求
  `read_file` 返回的 sha256 revision，写操作继续经过 dangerous-tools 确认。
- 将超长 `tools.ts` 的文件/命令工具及宿主管理工具提取为独立适配层；Rust 文件 I/O 全部走
  blocking worker。Agent、浏览器、TypeScript、完整仓库门禁、生产构建、Rust 文件回归、
  `cargo fmt --check`、`cargo check` 与本地 Apple Silicon `.app` 构建均通过；跨平台桌面产物
  由 `v0.6.116` Tag 工作流构建。

### Settings — AI 供应商布局（2026-09-21）

- 默认模型前置；工具开关与迭代上限归入工具与安全。供应商使用紧凑线性列表，新增按钮
  与分区标题同排；新增/编辑进入 Dialog，内置模板仅编辑 API Key，关闭后恢复触发按钮焦点。
- 设置导航默认 220px；模型表格根据内容栏宽响应，展开区域有界滚动。编辑器从超长
  `AiProviderConfig.tsx` 提取为独立表单，保存仍使用原 store 端口。
- 验证：完整检查、TypeScript 与生产构建通过；生产组件配合合成数据/mock IPC 完成
  中英文、明暗、360/680/980/1400px 共 16 组浏览器检查，覆盖无横向溢出、编辑不推移列表、
  Esc 焦点恢复、模拟保存与长模型列表。临时夹具已移除；未替换安装版或验证真实供应商接口，
  本轮未涉及 Rust，未运行原生编译与 Windows 验收。

### QxAI — 思考展开与工具返回值（2026-09-22）

- 对照 ZCode 的 Reasoning / Tool disclosure：思考、步骤、工具组和单工具使用统一的有界高度过渡，收起动画结束后再卸载内容；关闭外层后仍保留内层工具的展开选择。
- 展开行增加 token 驱动的浅背景、小圆角和常驻箭头；展开时间线采用有界滚动，流式且停留底部时跟随最新步骤，用户向上阅读后不抢滚动位置。
- 修复单工具 action 已保存 `output`、重复 observation 被去重后，渲染层没有传入返回值的问题；空字符串返回明确显示“无输出”，工具组与运行中转完成复用同一结果区域。
- 验证：QxAI Agent 门禁、TypeScript 与生产组件浏览器回归通过；浏览器覆盖中英文、明暗主题、单工具、工具组、空输出、流式完成、动画延迟卸载和展开状态恢复。尚未替换安装版或调用真实供应商/真实系统工具。

### Shell — Action / 分栏 / 反馈公共协议（2026-09-21）

- QxShell 收敛为 chrome 组合，提取 Action 执行/菜单、窗口操作与底栏测量；各模块和插件宿主复用 shellProps 与 scroll/fill 内容模式。
- 同一 Action 的四入口共享异步防连击与失败反馈；子菜单具备会话过期保护、焦点恢复和重试。Context / 主从分栏共用按帧拖动、键盘、存储和卸载清理。
- 窄窗错误保留居中单行入口，完整原因/恢复/关闭在详情浮层；设置预览不覆盖任务或错误，危险色不再决定第一方录制/草稿语义。
- 验证：生产逻辑测试、120 组浏览器消融、类型检查、前端 build 和全量 check；复现与实机待验项见 [Shell 验证记录](docs/shell-refactor-validation.md)。未替换安装版，不将 mock IPC 浏览器验证等同于 macOS/Windows 实机验收。
- 超过 1200 行发布阈值，本轮批次使用 v0.6.114；工作区并行 QxAI 分类记忆改动不包含在本批次。

### QxAI — 分类记忆与压缩（2026-09-21）

- 新增用户画像、用户反馈、项目背景、外部资源四分类；设置页和 Agent 复用压缩命令，显示真实 active 正文字数变化，保留可检索原文与来源谱系。
- 修复热区被超长记录阻断、插件 IPC 丢失记忆元数据、中文 LIKE 回退忽略 target，以及压缩完成后快照缓存未失效的问题。
- 提取/压缩采用有界输入、single-flight、来源快照校验和记录/FTS 原子事务；拆出 consolidation/retrieval，存储入口保持 1000 行以内。
- 后续补齐独立项目范围、冻结来源会话模型、有界 FIFO、分批游标与原子防重复回执；快照改为索引，工具按需读取全文。设置页范围筛选、搜索、来源/原文浮层与待整理重试已接入；失败只进 Island。
- 验证：17 个 Rust 记忆测试，生产缓存/队列/游标异步回归，12 组浏览器中英/明暗/360、680、1200px（范围、来源、IME、稳定错误高度）通过。复现脚本为 `scripts/check-qx-ai-agent.mjs`、`scripts/check-memory-browser.mjs`（需 Vite）；浏览器夹具仅使用合成数据与 mock IPC。
- 本轮纳入 v0.6.115 发布批次；`npm run check`、`npx tsc --noEmit`、`npm run build`、`cargo check`、`cargo fmt --check` 通过。未调用真实供应商验收提取质量，未替换安装版、未做原生 IME 或 Windows 安装态验收。处理回执持久化，未完成队列仍是进程级，退出后不自动恢复。桌面包由 tag 工作流构建，触发不代表产物已发布。

### Plugin — Speedtest 原生 Workbench 移植（2026-09-21）

- 从固定的 Raycast 上游提交按 Qx `context.*` 端口重写，使用 Ookla 官方 CLI、归档 SHA-256 校验、JSONL 实时进度、Workbench 指标与真实带宽采样曲线；未引入 Raycast shim 或自绘仪表盘。
- 插件 1.0.1 已生成本地市场包与索引，`npm run smoke:speedtest` 覆盖 CLI 失败、重试、结果解析、曲线与持久化；宿主插件搜索门禁覆盖中英/拼音/首字母召回。
- 尚未在真实 Ookla 服务上完成 macOS / Windows 安装态下载、运行、限流与离线错误验收，因此本轮只提交本地源码与包，不发布插件市场版本。

### QxAI — 折叠思考与工具活动摘要（2026-09-21）

- 流式与完成态默认收起为单行，展示最新思考或工具参数/结果摘要；用户手动展开后保留选择，状态更新不强制展开。
- 修正 AI Agent 模型配置页归组：供应商卡不再混入记忆管理，默认模型紧随供应商显示；重复的模型能力标签移除，记忆管理归入“工具与安全”并补齐中文、有界滚动和窄窗布局。
- 修正折叠思考继承旧卡片背景及标题双层 shimmer：常态透明、动画仅裁切在标题字形内，减少动态偏好下停止 shimmer。
- 收敛对话正文元信息：消息日期改用 resolved locale 短格式，助手左对齐、用户右对齐，降低字号/对比度并保持 hover/focus 操作出现时不位移。
- 工具折叠摘要不再把 JSON 的末尾 `}` / `]` 或空 `{}` 当成活动文本；无语义字段时只保留工具状态，完整结果仍可展开查看。
- 工具收起态移除厚卡片/pill，统一为时间线式摘要；重复的 action/observation 输出只呈现一次。
- 重新生成会把旧回答保留为同一条消息的候选版本，支持在页脚切换；失败或异常退出时恢复原对话，模型请求只发送当前候选内容。
- `npm run check`、`npm run build` 与 QxAI Agent 门禁通过；未执行安装版桌面视觉验收。

### QxAI — 宿主设置与插件生命周期管理（2026-09-21）

- 新增可枚举的 setting adapter registry：`list_qx_settings` / `set_qx_setting` 先覆盖宿主级定时壁纸策略，关闭后暂停全部壁纸插件的后台轮换，手动命令不受影响。
- 新增 `set_plugin_enabled` / `uninstall_plugin`，复用 registry 的 runtime、timer、Island、panel、tray 清理与 marketplace IPC；`builtin:*` 明确拒绝走插件包生命周期。
- 能力目录的 agent tool 风险改为读取统一 dangerous-tool catalogue，卸载不再被错误标成只读；设置/启停为 medium ask，卸载为 high ask，SOLO 行为不变。
- 设置适配器补充自动更新、桌面浮动 Island、RSS 后台刷新、QxAI 后台任务与宿主动作开关；写入前 flush 旧队列并通过真实 `update_settings` 持久化，不直接操作浏览器存储。
- 插件 command/后台 job/Workbench/安装失败统一提升为宿主 `error` Island；Shell 对 danger/activity 自动推导 error/task 优先级，清除插件、QxAI Composer、RSS、终端、文件操作、宏、OCR 与设置表单中会突然撑高布局的内联错误行，并增加消融门禁。
- `npm run check`、`npx tsc --noEmit`、`npm run build` 与 QxAI Agent 门禁通过；未实际修改用户壁纸策略或卸载插件，安装态对话执行仍待人工验收。

### Audit — Windows 窗口管理与消融（2026-09-12）

- 全部原生窗口所有者完成代码盘点，契约与矩阵见 [窗口生命周期验证](docs/window-lifecycle-validation.md)。主窗口、picker/shade、录制控制栏、island、宏指针层、Tray、更新进度与一次性 pin 分别维护领域关闭语义；可复用表面共用有序呈现端口。
- 修复录屏开始裸隐藏、前端停止裸显示、最小化召唤、延迟 blur/readiness/island 复活和辅助窗口原生关闭。真实消融进一步发现原生 `WS_EX_NOACTIVATE` 被 Tao 样式投影覆盖，现同步 `focusable=false`；更新窗口先设置非激活再显示。
- MSVC 真实 WebView2 消融 A–H 全部通过，包含 12 次隐藏/内容保护/复用、前台保持、鼠标穿透、最小化与关闭重开。第一次 D 项失败后修正生产端口再通过；程序失败已显式返回非零码。退出时 WebView2 有 `Chrome_WidgetWin_0` unregister 1412 日志，不影响断言，但不记作零诊断运行。
- 恢复本地缺失的插件依赖至宿主固定 revision `e02ed03`，未修改插件内容；完整 `npm run check`、TypeScript、MSVC `cargo check` / `cargo fmt --check` 通过。最终 Tauri release 与 MSI/NSIS 重建通过，包含工作区原有截图提示改动，未覆盖安装目录。
- 实际运行新构建验证：主窗口 Esc 收起、全局召回同一 HWND、Alt+F4 收起且后台存活；桌面快捷键启动截图，Esc 取消后主窗口保持隐藏；同一 picker HWND 再次复用，Alt+F4 正确清理且不召唤 main。测试后恢复原安装版后台进程。复制完成、录屏、全部辅助窗口产品交互仍需进一步验收，不由独立消融替代。
- 本机 computer-use 画面接口返回 `SetIsBorderRequired / E_NOINTERFACE`；辅助功能可读，视觉残影、多屏和 IME 不以空白窗口消融代替。未运行 macOS 原生或远端 Windows Action。
- 收尾按 v0.6.110 到工作区累计 915 行增删（含新增验证源码/文档和既有改动，排除生成物）；插件固定 revision 工作区干净。本轮未提交、推送或发布。

### Fix — Windows 截图后隐藏主窗口白框（2026-09-12）

- 本机原生窗口检查：picker 已隐藏、cloak 且缩至屏外 1×1，主窗口隐藏但未 cloak；截图完成仍会更新主窗口内容保护，与残留框比例及再次召唤后消失的现象吻合，尚待安装态复现确认。
- 主窗口初始隐藏、每次收起与再次召唤接入共享 `window_composition` 端口；隐藏期间维持 cloak，show 后解除。picker 复用同一实现，原生调用失败记录窗口标签和错误。
- Windows MSVC `cargo check`、`cargo fmt --check`、TypeScript/Vite build 与窗口端口检查通过。全量 `npm run check` 剩余 3 组受本机 `qx-plugins` 缺失影响（文档链接、插件搜索、亮度）；未把它们记为通过。
- 本地 Tauri release 构建及 MSI/NSIS 打包通过（0.6.110 本地修复包，包含工作区已有截图提示改动）；未替换运行中的安装版，截图确认/复制/取消及再次召唤的安装态验收、远端 Windows Action 尚未执行。本轮相对 v0.6.110 的聚合改动约 190 行，低于发布阈值。
### Landing — 可操作客户端搜索演示（2026-09-12）

- 参考 Qoder 的 Hero → 完整应用窗口节奏重新排版；居中主张后立即露出 Qx Launcher 三层布局，加入主页、启动应用、搜索文件、剪贴板、RSS 阅读器、V2EX 六个场景。独立 `landing/demo.css` / `demo.js` 承载浏览器示例适配。
- 支持双语、拼音首字母、多词/扩展名搜索、范围筛选、键盘选择、双击/Enter 预览、Esc 分层返回、操作菜单、真实复制与会话内置顶；公开示例数据不访问本机内容。
- `npm run check`、JS 语法和 diff 检查通过；浏览器验证中英/明暗、390/640/880/1200px 无横向溢出、预览/范围空结果/菜单/复制/置顶。此次仅改静态落地页，未运行客户端 TS/Vite/Rust 构建。
- 已部署 Cloudflare Pages production `06e94a56`，正式域名 `https://qx.xpai.uk/` 已验证新版首屏、六个场景、RSS/V2EX 分层交互与下载区 v0.6.109；源码已随 `v0.6.110` 提交，未更改并行宏录制工作。
- 依据已安装 Qx 的真实界面补全 RSS 与 V2EX：RSS 公开快照含 13 个订阅、4 个文件夹，并可进入 IT之家文章列表和阅读详情；V2EX 公开快照含当前 41 条最新主题中的示例，可搜索、筛选、选择和进入详情。
- 演示色彩改为客户端令牌：亮色 `#2563eb`、暗色 `#3b82f6`，并同步 Qx 的表面、边框、蓝色选择态、搜索焦点和主动作。

### Macro — 录制时间线与停止修复（2026-09-11）

- 修复高频移动重置计时造成轨迹丢失和回放加速、中键拖动误记松键、裁尾后输入不闭合。
- 修复回放延迟 IPC 参数、暂停态 Stop、暂停等待错过取消通知；前端录制/回放互斥，名称输入保护 IME。
- 验证：`npm run check`、`npm run build`、`node scripts/check-macros.mjs`、`cargo fmt --check` 与 12 个 `cargo test --lib macro_` 测试通过。
- 未替换安装版、未做桌面交互或 Windows 验收；滚轮事件当前仍未进入宏步骤协议。
### UI — Qxpicture 新增 API 与管理表单（2026-09-09）

- 基线：旧新增页重复展示参数摘要、参数组套卡片，类型 Select 铺满整行；API 仅覆盖 GET、直接图片和 JSON URL，无法提交 FastAPI 常见 JSON 请求体或读取 Base64 图片。
- 独立 UI：新增页仅保留必要字段和准确提示；Workbench 用分隔线、112px 标签轨道和标准 Button，`group.layout: "columns"` 在宽栏排两列、窄栏回单列，组内 Select 按内容适宽。
- 独立能力：Qxpicture 0.5.5 支持 GET 查询或 POST JSON、直接图片/JSON URL/JSON Base64、文本/数字/选项/开关参数，并提供 Stable Diffusion WebUI FastAPI 模板；草稿阶段即可添加参数。
- 组合验收：生产 Workbench 组件在 318px 表单宽度无横向溢出，参数类型 Select 为 112px 且左对齐，主动作统一 32px、组删除 28px；插件 baseline、草稿、FastAPI Base64 与直接图片 POST smoke 通过。插件包已生成并安装到本机插件目录。2026-09-11：本机宿主从 0.6.105 替换为含 `group.layout: "columns"` 渲染的本地构建（版本串 0.6.109，未打 tag，Apple Development 签名，旧包备份于 `~/.qx/local-backups/workbench-columns-20260911`），用户确认参数组样式正常；期间磁盘写满（os error 28）经清理 41GB 旧构建产物解除。市场发布仍未验收。

### Landing — CNB 最新版本直达下载（2026-09-08）

- macOS / Windows 按钮固定为 `/download/macos`、`/download/windows`，默认 CNB。
  Pages Function 解析同源版本清单，切换源不会混用版本；按钮无需等待 JS。
- 门禁、浏览器源切换、平台/失败回归通过；CNB 当前 0.6.108 的 DMG / EXE 均返回 200。
- 2026-09-12 随交互演示从 `landing/` 部署，Functions 与直达下载已上线；正式域名版本清单读取成功。

### Release — v0.6.109（2026-09-08）

- 发布亮度服务重构、共享滑块、安装线程修复与原生能力消融检查。
- 固定插件开发提交 e02ed03；此次宿主 tag 不发布插件市场包。
- 本地检查通过；tag 流水线与安装包状态单独确认，外接设备矩阵仍待验。

### Refactor — 显示器亮度与原生能力消融（2026-09-08）

- 亮度编排从 display/capture 拆出；原生 Apple 外接屏、Intel I2C、Apple Silicon 排他匹配、
  Windows VCP/高层兼容及独立软件调光已实现。插件 2.0.0 迁到 Workbench，要求宿主 0.6.109。
- 旧表单/新 slider、DDC 解析与模糊匹配、分后端/组合、写入合并/错误/销毁回归通过。
  浏览器 24 组真实控件布局通过，本机内置屏和软件调光读写/恢复通过；外接 DDC、Intel
  真机、Windows 编译及安装态待验，不上架未经设备主路径验证的插件。
- 全部 324 注册命令的盘点已接入门禁；修复 URL 插件落盘/解压的阻塞边界和共享 Slider
  手柄缺失辅助功能名称。基线 v0.6.108 全量门禁 + 231 Rust tests 通过。
- 最终组合门禁、前端 build、232 Rust tests 通过；安装线程修复独立消融通过。
  亮度界面使用“硬件 / 软件 / 恢复”，移除重复说明和原始值展示。
- 细项、剩余边界与超过发布阈值后的真实设备门禁见
  [原生能力消融记录](docs/native-capability-validation.md) 和 [亮度服务](docs/display-brightness.md)。

### Feature — 启动应用跟当前物理显示器（2026-09-07）

- `open_app` 与全局应用快捷键在多显示器下把目标应用的可见窗口放到 Qx 所在物理屏工作区；单屏、全屏窗口或缺少辅助功能时仍只启动。不处理虚拟桌面。
- Launcher 打开应用/文件后改为 `floating_hide`，不再把焦点还回召唤前的应用。
- 几何平移有单元测试；真实双屏激活与 Windows 安装态待验。

### Release — v0.6.108 应用窗口与插件商店同步（2026-09-07）

- 用户要求全部代码、插件商店维护、Cloudflare 落地页内容和 tag 推送。本客户端批次包含上面的跨显示器应用窗口放置与 Launcher 隐藏语义，并把插件 gitlink 更新到已发布的 `qx-plugins v1.8.8` 提交 `63ccfd1`。
- 相对 v0.6.106 的源码、文档与配置累计超过 1500 行，超过 1200 行发布阈值。`v0.6.107` 已先发布功能提交；因 tag 不可移动，插件市场完成后以 `v0.6.108` 同步最终插件 revision。完整 `npm run check`、版本同步后的 docs check、TypeScript/Vite build、`cargo fmt --check` 和 `cargo check` 通过；Rust 仅保留既有 warning。
- 几何平移单元测试随全量门禁通过；真实双屏激活与 Windows 安装态仍待验。桌面包由 tag 工作流构建，只确认一次触发状态，不将进行中构建视为可下载资产。

### Feature — Markdown 卡片原位编辑（2026-09-06）

- 宿主新增可选 `editor.format="markdown"`，缺省/未知值保持纯文本；Tiptap 按需加载，读写仍为字符串，BluePrint 显式选择此能力并保留完整 CAS/附件写模型。
- 编辑锚点与选中滚动互斥；生产组件浏览器夹具已验证纯文本卡片双击/取消的 viewport top 不变。定位工具自动居中不作为产品跳动证据。
- `npm run check`、TypeScript/Vite build、Markdown 语义/往返与桥接门禁通过。生产组件浏览器验证源码往返逐字保留、裸任务语法转为 taskItem、单次保存、失败/冲突保留草稿、脏取消确认和 320px 工具栏无横溢出；修复重复进入时访问已销毁 Tiptap view 的崩溃。尚未替换本轮已安装应用或宣称真实上游写入通过；真实 macOS IME 与完整安装态组合矩阵待验。
- 本轮超过 1200 行发布阈值，准备 0.6.105；保留并行截图/搜索变更，独立暂存本轮编辑器范围。CI 插件目录按 gitlink 固定 revision/path，与本地门禁一致，不自动发布插件市场包。

### Fix — Launcher 搜索默认选中最相关结果（2026-09-06）

- 新查询/范围按共享相关性规则选择可见条目，跳过无关置顶项和分组标题；同级名称命中优先于继承插件词的命令，`v2` 选择 V2EX 面板。
- 选择生命周期从 App 抽出；未手动选择时跟随增量结果，键盘/点击选择后按稳定 key 保留，不被后到结果抢走。
- 插件搜索回归（含 542 次双语目录搜索）、生产 hook + ResultsList 浏览器夹具通过：默认高亮、Enter 目标、上下键、点击、增量保留/升级和查询/范围重置。TS/Vite build 通过。
- 首轮全量检查受并行 Markdown 脚本尚未落盘影响；该工作已随 v0.6.105 提交，本批次随 v0.6.106 重新执行完整发布检查。搜索修复尚未替换本机安装版，Windows 安装态未验收。

### Fix — 截图文字输入法候选框（2026-09-06）

- macOS picker/shade 从 Screen Saver 层级调整为系统弹出菜单层级减一，保持菜单栏与 Dock 遮挡，同时给输入法候选框留出上层。
- 文字编辑统一保护 IME Enter/Esc，包括 WebKit 合成结束边界的 `keyCode=229`，避免取消候选时退出编辑。
- 验证：截图/IME 回归、TypeScript/Vite build、cargo fmt/check、Tauri app 构建通过；Apple Development 签名安装并重启，实测 picker/shade 层级均为 100（旧版 1000），原生文字框能接收拼音 preedit。自动化画面受内容保护，候选词可见性与鼠标选词尚未完成视觉验收；Windows 原生窗口层级未改动。
- 截图/IME 修复纳入 v0.6.106，与搜索选择修复一同复核发布；并行 Markdown 检查脚本已落盘。安装前备份：`~/.qx/local-backups/screenshot-ime.xXsixg/Qx.app`。

### BluePrint Masonry 落地与安装态纠偏（2026-09-06）

- 用户明确要求真实瀑布流，旧等高虚拟行不算完成。Luna Max 负责宿主几何和 BluePrint 消费者，主代理负责接口复核、组合消融与交付。
- 已定位旧截图原因：本机 Qx 已是 0.6.103，但 `~/.qx/plugins/blueprint` 仍只有 endpoint/PAT 的旧 manifest 与旧运行入口；Logo 与当前源码一致，不能只替换宿主二进制。
- 宿主 Cards 改为按源顺序逐项放入最短列、自然高度、1–3 列；几何邻居驱动方向键，保留视口虚拟化及选中/编辑项。修复了 border-box 漏算、末项测量后滚入视口和换宽测量失效的问题。
- 消融：旧 List/Gallery、Cards 数据边界、编辑回执、设置保存队列通过；浏览器合成 80 条笔记在 320/640/980 宽度分别仅挂载 6/11/17 项，无横溢出；20 行草稿撑高后重新补位。连续 640→980→320→980 并切换主题均无重叠；末项 79 跳转可见（16 项挂载）。编辑中滚动、换列保留草稿组件，不回到顶部。
- BluePrint 默认 Cards、空标题和显式 List 偏好回归通过。Host 编辑回执 30 秒覆盖 MCP 25 秒预算；插件成功保存后有界回放同会话同正文重试，避免重复更新。
- 0.6.104 最终 ARM64 包已重建，Apple Development 签名与 strict 校验通过；`npm run check`、tsc/build、cargo fmt/check 均通过。发现用户正在操作 Qx，替换暂缓等待可重启确认；旧应用和 BluePrint 包备份位于 `~/.qx/local-backups/`，未改 PAT/设置/笔记。真实上游写路径等待明确测试条目授权，未发布 BluePrint 新市场包；合成 fixture 不属于真实接口证据。
- BluePrint 源码提交 `acec77d` 已推送 `codex/blueprint-masonry-reviewed` 开发分支；避免推入会自动打包上架的 main，待真实接口门禁通过后合并发布。宿主公共端口不含服务凭据/业务分支，可独立按 0.6.104 发布。

### Fix — 下拉框按内容适宽

**状态**：共用 Select、设置尾部轨道、Shell 筛选和插件来源行已优化，用户确认效果并要求提交全部 diff。本机包已构建、签名、安装并重启。

- 短选项不再固定铺满；长选项触发器省略、菜单有界换行，箭头不被挤压。
- 插件来源不再以 260px basis 拉伸并挤走升级按钮；托盘/GIF 参数一起移除多余固定宽度。
- 连续 Workbench 表单和录屏参数栅格保留明确的整列布局。
- 首轮 `npm run check`、TS/Vite 构建通过；原生控件扫描仅命中既有 Markdown checkbox 样式。
- Luna Max 已准备四模式生产组件消融夹具；完整浏览器矩阵尚未收集。原生自动化进入设置前遇到窗口隐藏，未将其记为自动视觉验收通过；用户随后确认“没问题了”。
- 提交前全量门禁、BluePrint mock smoke 和日历 smoke 再次通过；本机应用签名验证通过。
- 已有未完成并行工作使聚合改动超过 1200 行；其真实接口发布门禁仍未满足，不将并行内容作为本轮已验收发布。

### Feature — 原生内容卡片与 BluePrint 样板

**状态**：实现与本地构建已落地；安装态组合验收、真实 MCP 验收和发布仍未完成。

- 宿主负责内容优先卡片、双击编辑会话、焦点/IME/Esc 与保存回执；插件负责鉴权、完整正文、版本冲突和写入。
- 设置采用声明式分组；连接字段显式保存，未声明新能力的插件保留原行为。
- BluePrint 为首个消费者；usememos 是后续复用目标，本轮不承诺其服务接口或发布。

**消融与完成条件**：

- [ ] 基线：不声明卡片/编辑/设置分组，List、Gallery、原 onInput 与偏好自动保存不变。
- [ ] 只开卡片：保序、空图不占位、长文/标签/窄窗口可读，单击选择、Enter 阅读。
- [ ] 再开编辑：双击正文进入；图片/链接不误触发；中文 IME、原生快捷键、保存与取消正确。
- [ ] 写入边界：只读无写入；失败/冲突保留草稿；超长原文不截断后覆盖；旧会话回包不覆盖新会话。
- [ ] 只开设置分组：旧插件不受影响，连接字段批量保存，密码不进入日志，失败保留输入。
- [ ] 组合：BluePrint 卡片/编辑/设置与真实 MCP 接口、面板销毁及重新打开验证。
- [ ] 同步作者文档、宿主架构和仓库插件开发技能；全量门禁、构建及签名桌面视觉验收。

**已取得的局部证据（不等同组合验收）**：

- 生产 Cards 组件浏览器夹具：320/640/980px 分别 1/2/3 列，无横向溢出；80 条记录仅挂载 5/10/12 张卡片。明暗主题和紧凑密度已目视检查。
- 单击选择、双击请求编辑、链接双击隔离通过；这里未挂载完整编辑会话，不能代替保存与 Esc 验收。
- Workbench bridge 行为测试覆盖来源/运行态伪造、后台 worker 隔离、迟到回包、销毁、身份字段与 UTF-8 上限。
- Rust preferenceGroups 的 6 项测试、格式和编译通过；设置提交值与未保存草稿隔离、在途 A/排队 B/自动保存 C 及失败回执测试通过。
- `npm run check`、前端构建和 `aarch64-apple-darwin --bundles app` 本地编译通过。开发包沿用 0.6.103 基线，不能冒充新的 tagged Release；未覆盖正在使用的 `/Applications/Qx.app`。
- BluePrint 自包含运行入口构建、mock smoke（含高级字段折叠）及临时副本 ZIP 完整性通过；官方 logo 保留。原位编辑、MCP/auth、表单投影按领域拆分，作者文档和仓库开发技能同步维护。
- 真实 MCP 验收仍缺测试 PAT 配置与测试写入范围确认；模拟服务结果不作为插件升级发布依据。
- 聚合改动已超过 1200 行发布阈值，但真实接口发布门禁尚未满足。并行日历插件改动保留、未纳入本次 BluePrint 验收或擅自发布；本轮未提交、打 tag 或推送。

### Feature — 社区插件 BluePrint 随手记

**状态**：实现、门禁、MCP 契约烟测、打包与本机插件目录安装完成；真实 PAT 桌面运行态待 Qx 0.6.103。

- Qx Workbench 表单补充宿主渲染的 64 KiB 长文本控件，供社区插件编辑正文。
- BluePrint 插件通过 Bearer PAT + 无状态 Streamable HTTP MCP 读取、创建和完整模型更新随手记，
  保留 `operationId`、`baseVersion`、附件 ID 与冲突重载边界。

**完成条件**：

- [x] Qx `npm run check` / `npm run build`
- [x] 插件 MCP mock smoke、打包与本地安装
- [ ] Qx 0.6.103 安装态使用真实 `content:read` + `content:write` PAT 完成查看、新建、编辑、冲突重载与鉴权图片预览

### Fix — Clipboard 100MB 图片显示卡死

**状态**：修复、全量门禁、构建和签名安装态大图复核完成。

- Clipboard 列表/详情不再走整图 `Vec<u8> → number[] → Uint8Array → Blob` IPC；前端只接收
  Qx 缓存路径并使用 Tauri asset URL。
- Rust 按源路径、大小、mtime、目标边长生成 320px 列表缩略图与 1600px 详情预览；单源限制
  128 MiB / 3200 万像素，派生缓存限制 256 MiB / 512 文件并沿用 Storage 清理注册表。
- 重解码串行进入 blocking 边界，Clipboard 自动 OCR 复用同一派生图；首屏不再重复执行
  `read_clipboard_image_now`，实时图片继续由原生监听器捕获。旧 raw byte IPC 只保留 8 MiB 兼容上限。

**完成条件**：

- [x] `npx tsc --noEmit` / `cargo check` / `cargo test --lib preview_tests`（4 tests）
- [x] 95,971,062 bytes BMP 定向回归、`npm run check` / `npm run build` / `cargo fmt --check`
- [x] 签名安装版 `/Applications/Qx.app`：91.5MB BMP 约 1 秒内显示；生成时 UI 状态读取
  116ms，连续 10 次上下切换 939ms，PageDown / Home 正常，进程 RSS 从约 273MB 峰值回落到约 105MB。

### Fix — Workbench 文章属性统一进入副标题

**状态**：宿主呈现、规范、自动门禁与本地可视回归已完成；只剩签名桌面 QxWeibo 复核。

- 资讯/社区 Detail 将顶层 `fields[]` 投影到标题下方元数据区，并去除副标题已有的作者、时间同值项。
- 管理型 Workbench 顶层字段与 `sections[].fields[]` 仍保留字段表语义。

**剩余验收**：

- [ ] 签名桌面 QxWeibo：宽/窄详情栏元数据自然换行，正文下方没有重复属性表；管理型 Workbench 字段表不变。

## 已确认、尚未排期

### Hacker News 帖子中英翻译

**状态**：只确认产品方向，尚未冻结接口或进入开发。

- 先用真实服务核对鉴权、额度、隐私、错误体和失败回退，再选择用户自有 AI API 或公开翻译 provider。
- 翻译 provider 必须是宿主窄端口，Hacker News 插件不得绑定单一供应商。
- 交互需明确正文/评论、单条/批量、取消和持久缓存边界；未完成真实接口验证前不发布。

## 本周期已完成

### Fix — QxAI 会话与消息模型隔离

**状态**：实现、专项门禁、全量门禁、前端生产构建与 Rust 检查完成；待安装版交互复核。

- 设置页模型只作为新会话默认值；会话右侧模型只决定该会话后续 turn。
- 每条助手回复、重新生成候选和活动流保存实际 provider/model，历史消息不再跟随当前选择统一改名。
- 旧会话首次加载时以现有会话模型冻结缺失快照；Provider 请求剥离这些本地元数据。
- `node scripts/check-qx-ai-agent.mjs`、`npm run check`、`npm run build`、`cargo fmt --check`、定向 Rust 测试与 `cargo check` 通过。

### Fix — 社区插件中文、拼音与缩写搜索

**状态**：搜索实现和 21 个插件声明词已完成；全量门禁、542 次双语目录搜索及消融通过，Apple Development 签名本机安装验收完成。未提交/发布。

- 普通/延迟注册共享搜索元数据；主搜索从已注册面板/命令生成结果，携带别名匹配分数。
- Manifest 自有中文、拼音、缩写词表；同数量元数据变化可刷新活动查询，保留输入防抖。
- 本机 21 个插件仅同步搜索关键词，保留各自运行代码、版本及偏好数据。
- 误匹配回归：排除说明字段，修复 `qui` 命中 V2EX 的 `requires token`；命令显示保留动作标题。反例与独立消融通过，全量门禁及签名安装完成，用户安装态截图确认 `qui` 外置插件仅剩快捷日历。
- `/Applications/Qx.app` 0.6.103 实测 `日历/rili/rl` 均显示外置快捷日历，并从中文搜索结果打开农历/调休表；`tq` 天气、`hkxw` Hacker News、`jinjia` 金价追踪均命中。macOS/Windows 共用 TS 搜索端口，Windows 安装态未执行。
- 完整 `tauri build -- --bundles app`（含 TS/Vite）和安装副本签名检查通过；构建包含工作区既有并行代码，未把这些代码归为本轮修复。
- 消融与覆盖范围见 [`docs/plugin-search-validation.md`](docs/plugin-search-validation.md)。

### Feature — 社区快捷日历农历与调休

**状态**：`raycast-calendar` 1.3.0 已打包、本机安装并经「已安装 → 重新扫描」加载；未发布到线上商店。

- 七列月历保留原偏好，增加离线农历/闰月、官方休/班标记和全年调休表；当前收录 2026 中国大陆官方安排，缺失年份明确提示。
- 旧 Raycast 转换运行时替换为 Qx Actions/locale/clipboard/openUrl 消费者；不修改内置模块或宿主业务代码。
- `smoke:calendar`（含上海/洛杉矶时区）、Qx `npm run check`、归档完整性通过；浏览器中英文 × 明暗 × 320/760px 无横向溢出。
- 本机 Qx 0.6.101 实际面板确认 v1.3.0、农历、9 月 20 日补班、中秋休假及全年调休表。Windows 安装态、真实 Actions 键盘逐项验收未执行。
- 本轮只构建插件自包含入口，未重建未改动的宿主 TS/Rust；保留并行开发内容，未提交/发布。

### Docs — 当前规范、研究提案与历史记录分层

**状态**：完成；变更量已触发 v0.6.102 发布门禁。

- 逐份核对仓库 Markdown 与当前代码、IPC、存储、Island、Shell 和插件维护策略。
- 将过时的任务台账、拟议架构、旧用户指南和停用 Agent 指令移入 `docs/archive/`。
- 将未落地方案移入 `docs/research/`，并为 Island、插件存储、用户指南和文档索引建立短而权威的当前版本。
- 修正文档中的失真事实，并让链接检查递归覆盖所有维护中的文档目录。

**证据**：

- [x] `npm run docs:check`
- [x] `npm run check` / `cargo fmt --check` / `cargo check`
- [x] `npm run build`
- [x] 最终变更量与 release cadence 门禁复核

### Fix — Home Dashboard 小窗口组件边界

**状态**：布局修复、自动验证、本地浏览器与签名桌面运行态复核完成。

- `640px` 容器断点覆盖 `.has-pinned` 宽屏规则，窄容器按“置顶入口 → 指标”切为单列。
- 宽屏紧凑等分时，置顶网格与指标列只在各自边界内滚动；RSS / Agent Usage 等整行卡片让 Dashboard 按真实内容增高。
- 相邻卡片无横向侵入，置顶应用顺序保持不变。

**证据**：

- [x] `npx tsc --noEmit` / `npm run check` / `npm run build`
- [x] 本地浏览器：980×576、620×500 与 RSS 整行卡片组合均无横向溢出。
- [x] v0.6.101 签名安装至 `/Applications/Qx.app` 后，真实原生 WebView 小窗口边界复核通过（2026-08-30）；旧日志未追加本次启动行，因此未把旧日志作为验收依据。

## 暂不继承的历史项

旧台账中的大量未勾选项来自已经结束的版本、当时无法运行的机器环境或后来被新协议替代的方案。需要继续时，应先根据当前代码重新确认问题仍存在，再以新的当前条目加入本文件；不要直接修改历史归档中的复选框。
