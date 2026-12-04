# Codex 桌面版 UI 复刻（MyGo web 前端模式）

只做 UI、不接任何接口的 Codex 桌面应用 1:1 界面复刻。所有内容都是写死在前端里的假数据，
不调用任何后端、API、app-server 或模型服务，也不含任何密钥。

## 成果是什么

- 一个 MyGo 桌面应用：单个 Go 二进制，打开一个标题为 `Codex` 的窗口（1440×900），
  窗口里加载本地静态前端（系统 webview：macOS WKWebView / Linux WebKitGTK / Windows WebView2）。
- 前端复刻了 Codex 桌面工作台的三栏界面：左侧边栏（搜索、新建线程、线程列表、项目、自动化、
  用户卡片）、中间线程视图（多轮编码任务：计划清单、工具调用、diff 预览、审批卡片）、
  右侧 Diff / Terminal / Review 面板、底部 Composer（模型、推理档位、沙箱三档选择）、底部状态栏。
- 界面文字按真实应用用英文；交互全部是本地的：切换线程、搜索过滤、切换右侧面板、
  折叠边栏/面板、Composer 发送后只在本地追加一条假回复。

## 代码在哪里

```
codex-mygo-replica/
├── README.md                 # 本文件
├── .gitignore                # 排除 mygo-upstream/、dist/、二进制、生成的预览
├── gen_preview.py            # 由 frontend/ 生成两个单文件预览
└── codex-ui/                 # 复刻工程
    ├── main.go               # Go 入口：SetFrontend + NewWindow，零 Bind、零服务
    ├── go.mod / go.sum       # module codex-ui；mygo 用公开模块引用（见下）
    ├── build.mjs             # 把 frontend/ 复制到 dist/（无打包器、无网络）
    ├── package.json          # build:web / build 脚本
    ├── frontend/             # 前端源码：index.html、styles.css、app.js、i18n.js
    ├── dist/                 # 构建产物（frontend/ 的复制品，go:embed 嵌入二进制）
    └── codex-ui              # 已构建的 Linux 二进制（11 MB）
```

本地另有 `mygo-upstream/`（egoist/mygo 上游浅克隆，55 MB，只读参考，**不进仓库**）：
构建不再需要它，`go.mod` 直接引用公开模块。

## 上游与工具版本

- MyGo：`github.com/egoist/mygo`，MIT 协议，commit
  `e577a4d76f94326295a74b8d543c10faebe784f0`（2026-12-04，7529 stars，当时最新 main）。
  `codex-ui/go.mod` 直接引用公开模块
  `github.com/egoist/mygo v0.0.0-20261204000232-e577a4d76f94`
  （该 commit 的伪版本，已验证可从 Go 模块代理拉取，无需本地克隆）。
  之前用的 `replace => ../mygo-upstream` 已于第五轮去掉。
  用法严格按上游 `docs/frontend.md`“Without the CLI”一节：`//go:embed all:dist` +
  `fs.Sub(dist, "dist")` + `mygo.SetFrontend(web)` + `NewWindow{URL: "/"}`，未自创 API。
- Go：**1.27.4**（本机装在 `~/.local/go`，官方校验和已核对；MyGo 要求 1.27.3+）。
- Bun：本机已有 **1.4.4**（`/opt/hatch-image/bin/bun`）；前端构建实际只用 Node 跑 `build.mjs`，
  有 Node 24 即可，Bun 不是必需的。

## 怎么运行（macOS / Windows / Linux 桌面）

前置：Go 1.27.3+、Node 18+ 或 Bun。本虚拟机没有显示器，只能构建，不能打开窗口。

```sh
cd codex-ui
export PATH=$HOME/.local/go/bin:$PATH   # 若 Go 装在 ~/.local/go

bun run build:web     # 或 node build.mjs：把 frontend/ 复制到 dist/
go build -o codex-ui .   # 构建二进制
./codex-ui            # 打开 Codex 窗口

# 一步到位：
bun run build         # build:web + go build
```

交叉编译同样可行（本机已验证）：

```sh
GOOS=windows go build -o codex-ui.exe .
GOOS=darwin  go build -o codex-ui-mac .
```

## 验证结果（2026-12-04，本机）

- `go vet ./...`：通过。
- `go build`：Linux / Windows / macOS 三平台全部成功，各约 11 MB。
- 前端本地静态服务自测：`index.html` / `styles.css` / `app.js` 均返回 200。
- 无网络调用：对 `dist/` 代码做严格扫描，`fetch(`、`XMLHttpRequest`、`WebSocket`、
  `http://`、`https://` 均为零（仅 app.js 开头注释里有一句文字说明）。
- Go 代码只调用了 `mygo.SetFrontend`、`mygo.App.SetName/WhenReady`、`mygo.NewWindow`、
  `mygo.App.Run`，没有任何 `mygo.Bind`，即没有向页面暴露任何 Go 服务。
- 无头试跑：`./codex-ui` 立即退出并报 `mygo: cannot open display (is DISPLAY or
  WAYLAND_DISPLAY set?)`——这是本机无显示器的环境限制，不是代码错误；在有桌面的
  机器上可正常打开窗口。
- 未做截图验证：本机没有无头浏览器（无 Chromium / Playwright），无法渲染截图；
  界面正确性以代码审查 + 构建通过 + 静态文件自测为准。

## 视觉对标（2026-12-04 改版）

用户要求“页面至少要像 Codex 一样”后，按以下来源把前端重做了
一遍（只改了 `codex-ui/frontend/` 三个文件，Go 入口未动）：

参考来源：
- OpenAI《Introducing the Codex app》（openai.com/index/introducing-the-codex-app/）：
  多线程并行、项目组织、worktree、diff 审阅、Automations、Skills
- OpenAI《ChatGPT is now a partner for your most ambitious work》
  （openai.com/index/chatgpt-for-your-most-ambitious-work/）：2026-07-09
  Codex 并入 ChatGPT 桌面应用、diff 内联编辑、侧栏 PR 评审、多仓库项目
- OpenAI Help《ChatGPT Work and Codex》
  （help.openai.com/en/articles/20001275-chatgpt-work-and-codex）：模型选择
  GPT-6.2 Astra / GPT-6.2 Sol、推理档位、Local / Worktree / Cloud 模式
- Kitze《A technical breakdown of the Codex desktop app》
  （kitze.io/posts/codex-electron-app-technical-breakdown）：Electron 42 +
  React 19 + Tailwind v4、OKLCH token 变量（`--color-token-*`、`--vscode-*`）、
  token 化深色主题、透明窗口背景
- 第三方截图描述（Threads / Facebook / Instagram，2026-07 至 2026-09）：
  深色、主画布近乎黑色；左栏导航为 New chat、Pull requests、Sites、
  Scheduled、Plugins，下方是 Pinned、Projects、Recents；新建线程是居中的
  “What should we build?” + 四张建议卡片；底部输入框为 “Do anything” /
  “Ask anything”，带 Local / Worktree / Cloud 选择和 “Approve for me”；
  右侧 diff 红删绿增，底部有 “N files changed +54 −11” 和模型名。

本次改动：
- 主画布改为近黑色（`#0a0a0a`），左栏 248px、右栏 400px，字体 13.5px，
  圆角、间距、边框按桌面应用收紧；发送按钮改为白色圆形（OpenAI 桌面端样式）。
- 左栏按真实导航重排：New chat、Pull requests（带计数 2）、Sites、
  Scheduled、Plugins；Pinned、Projects、Recents 分组；线程行改为两行
  （标题 + 状态 · 项目 · 时间）。
- 新增新建线程空态：“What should we build?” + 四张建议卡片
  （Explore / Build / Review / Fix），点卡片会填入输入框。
- 中间线程：消息带时间戳、计划卡片带 “3/5 done” 进度、工具调用带图标
  （终端/文件/编辑）和可读输出、diff 带旧/新行号和 +/− 装订线、审批卡片
  带警告图标和 “Applies to this turn only”。
- 右侧 Diff：Unstaged / Staged 切换、文件状态字母（M/A）与 +/− 计数、
  底部 “+101 −1 · GPT-6.2 Sol”；Terminal 改为黑色终端带 zsh 提示符和光标；
  Review 带 “Last turn” 标题和文件定位。
- Composer：Local / Worktree / Cloud 三段切换（顶部 + 状态栏联动）、
  模型/推理档/沙箱改为带下拉箭头的 pill 选择器、上下文 chips
  （项目、模式、分支、Full access、模型）、“Approve for me” 开关、⌘K 聚焦搜索。
- 全部 emoji 图标换成内联 SVG；无外部字体、图片或 CDN，系统字体栈，
  离线 webview 渲染一致。

仍与真实应用有差距（诚实说明）：
- **没有官方色板**：OpenAI / Kitze 均未公布任何十六进制色值，只确认了
  “token 化深色主题 + Tailwind + OKLCH”。上面 `#0a0a0a` 等数值是按截图
  描述“主画布近乎黑色、深色主题”做的最佳估计，不是官方 token 值。
- **没有截图比对**：本机无显示器、无无头浏览器（无 Chromium /
  Playwright），无法渲染截图逐像素比对；正确性以代码审查 + 构建 +
  静态文件自测为准。
- 仍是纯 UI：Automations、Plugins、Pull requests、Sites 等导航项只有
  界面入口，点击不会打开真实页面；diff、终端、审批都只是假数据。

## 最新版对标（2026-12-04，第二轮改版）

用户指出上一版“看着也不像最新版的功能”——上一版复刻的是 2026 年
2–3 月独立版 Codex 应用的老界面。本轮按 2026 年 12 月最新版新
ChatGPT 桌面应用（构建号 26.1123.101703，2026-12-03 发布）重做，
只改 `codex-ui/frontend/` 三个文件，Go 入口未动。

新版事实（2026-12-04 核实）：
- 2026-07-09 起独立 Codex 应用已合并进新 ChatGPT 桌面应用，一个应用内含
  Chat / Work / Codex 三个模式；Codex 历史与 ChatGPT 历史分开。
- 模型：Work / Codex 可用 GPT-6.2 Astra、GPT-6.2 Sol（2026-11-17 上线）、
  GPT-6.1 Sol、GPT-6.1 Terra；Chat 默认 GPT-6 Sol（免费/Go 为 GPT-6 Luna）。
  **GPT-5.6 Sol / Terra 已于 2026-12-02 在 Codex 下架，模型选择器里不再出现。**
- 11–12 月新增：Finances（11 月 11 日）、Space 侧边栏主页（11 月 20 日）、
  Dots 主动智能体（12 月 3 日 Plus 全球上线）；12 月起 Plus/Pro/Business 的
  ChatGPT 与 Codex 共用同一 token 额度（Instant 对话不计）；自定义 GPTs 将于
  2026-12-11 停用并迁移到插件；1Password 登录网站 2026-12-02 上线。

本次改动：
- 顶层导航改为新版结构：左栏顶部是 **ChatGPT / Codex 切换**；切到 ChatGPT
  时显示 New chat、New work、Recents（Chat 与 Work 混排，可排序 A–Z/按时间、
  All/Chat/Work 筛选、置顶优先）、Projects、Space、Finances、Dots、Scheduled；
  切到 Codex 时显示原来的 Codex 工作台导航（New chat、Pull requests、
  Sites、Scheduled、Plugins、Pinned/Projects/Recents、Automations）。
- 中央区三个可切换的完整假数据界面：**Chat**（GPT-6 Sol 对话，含 Intelligent UI
  卡片示例：Sol/Astra 对比表 + 月用量条形图 + 操作按钮、Images 2.6 内联 SVG
  生成图示例、Deep Research 开关与进度、语音/图片按钮）、**Work**（调研报告 +
  文档/表格/演示文稿/Sites 四个成果卡片及预览、内置浏览器入口、1Password
  已连接提示横幅）、**Codex**（保留三栏工作台，补上 diff 内联编辑入口
  Edit inline、右侧新增 PR review 标签页、顶部多仓库选择器、Local /
  Worktree / Cloud 切换）。
- 模型选择器按最新阵容改；用户卡改为 Plus · GPT-6.2 Sol；状态栏加上共享额度
  提示“Shared usage · ChatGPT + Codex share one quota · Instant chats don’t count”。
- 视觉风格不变：近黑 `#0a0a0a` 主画布、`#131313` 侧边栏/面板、`#1d1d1f` 卡片、
  13.5px 字体、248px 侧边栏、400px 右栏、白色圆形发送按钮、GitHub 风格 diff
  绿 `#3fb950` / 红 `#f85149`、全部内联 SVG、无外部字体/图片/CDN。
- 交互全部本地假数据：模式切换、导航切换、线程切换、搜索过滤、发送后 700ms
  追加模拟回复、审批 Approve/Deny、Diff/Terminal/Review/PR 标签页、
  Unstaged/Staged 切换、插件开关。无任何网络请求。

仍与真实应用有差距（诚实说明）：
- **没有官方色板**：同上一轮，`#0a0a0a` 等数值是按截图描述做的最佳估计，
  不是官方 token 值。
- **没有截图比对**：本机无显示器、无无头浏览器，无法渲染截图逐像素比对；
  新版 Chat/Work 界面的具体排版（Intelligent UI 卡片样式、Work 成果区布局、
  Space/Finances/Dots 各页细节）是按功能描述合理推断的，不是逐像素复刻。
- 仍是纯 UI：三个模式、Space/Finances/Dots/Scheduled/Sites/Plugins 各页都
  只是假数据界面；diff 内联编辑只改本地假数据；终端、审批、PR 评审、浏览器
  窗格均为静态假内容。

### 第三轮：视觉风格按 26.901 实测 token 重做（2026-12-04）

本轮只解决风格。样式参考是第三方实测指南 codex-design.beacon.host
《Codex design guidelines》：色值、字号、圆角、间距读自已发货的
ChatGPT.app 26.901 的 app.asar 内嵌样式表并在真机上实测（不是 OpenAI
官方设计文档）。**纠正：26.901 是旧构建，比 2026-12-03 的最新桌面版
26.1123.101703 老，beacon.host 从第四轮起不再作为最新版依据，只保留为
旧版 26.901 的样式参考；最新依据是用户 2026-12-04 22:20 发的真实截图
（见第四轮）。**
- token 层全面重写：浅色画布 `#ffffff` / 侧边栏 `#f9f9f9`，深色画布
  `#181818`（gray-900）/ 侧边栏黑色经毛玻璃约 `#222`；表面一律用前景色
  alpha tint（浅色 2%、深色白色 3%，composer 深色白色 8%）；边框一律
  0.5px hairline（前景色 8% / 白色 8%）；全部用 `color-mix()` 书写，并给不
  支持 color-mix 的浏览器留了一套已混合好的 hex fallback。之前用的
  `#0a0a0a` 主画布、`#131313` 侧边栏、`#1d1d1f` 卡片、`#232323`/`#2e2e30`
  实色边框已全部删掉（`#131313` 只作为 gray-950 原语定义保留在 token
  注释里，不作任何表面使用）。
- 字体：系统字体栈，基准 14px（行高 1.5）、代码/diff 13px（行高 1.8）、空态
  大标题 28px（-0.025em 字距）；正文 430、标题/按钮 500、wordmark 600；
  按钮/分段控件/搜索框/导航行均为胶囊形，卡片 12px、composer/对话框 16px；
  数字用 tabular numerals。
- 颜色默认单色：强调色浅色黑 `#1a1c1f` / 深色白；蓝色只给链接/焦点/未读/
  开启态；绿/红只给 diff 与状态；橙色只标记提权；主按钮是纯前景色，绝不用
  蓝色填充。头像改为饱和青色圆底 + 两个白字首字母；状态圆点 6–8px 无描边。
- 浅色/深色同一套 token 切换：边栏底部用户卡旁有主题切换（浅色 / 深色 /
  跟随系统，点按即时切换，默认浅色），Codex 视图跟随同一主题。
- Chat 首页按 2026-11-23 桌面截图改：侧边栏约占四分之一宽；
  "Ready when you are." 大标题下方是中央大输入框，输入框下方 3 条建议提示；
  输入框描边很淡。
- 桌面版保留侧边栏，同时吸收 2026-12-02 移动端新外观的要点：工具收进
  Explore 网格（Codex、Images、Plugins、Space、Finance、Sites、Health、
  Projects、Scheduled），支持 pin 到常用区；Chat / Work 切换放在 composer
  的模型名处点按切换（顶部大 tab 保留作为辅助）。
- 侧边栏按 26.924 改版要点：Projects/Recents 支持按最近更新/手动排序切换，
  Projects 标题 hover 显示展开/折叠、…、新建；… 菜单收纳 Projects、Sites、
  Maps、GPTs、Pull requests；新增 Customize 面（Plugins、Skills、已安装集成，
  带勾选框）。
- 多语言：新增 8 种语言支持（English、简体中文、繁體中文、日本語、한국어、
  Español、Français、Deutsch），切换器在边栏底部用户卡旁、与主题切换放一起；
  默认跟随系统语言，不在支持列表时默认英文，选择会记住（仅前端本地保存，
  不联网）；全部 UI 文案走 `frontend/i18n.js` 集中字典（8 种语言各 163 个
  key，逐语言校验过数量一致、无缺失），切换后整个界面立即重渲染，不用刷新；
  代码、diff 内容、终端输出、文件名、模型名不翻译。

仍有的差距（诚实说明）：
- 色值来自第三方实测指南（旧版 26.901）而非 OpenAI 官方设计文档，也不
  是最新版 26.1123.101703 的实测值；截图对照仍无法在本机像素级验证（无
  显示器、无无头浏览器）；仍是 UI-only。
- 多语言方面：线程正文、调研报告正文等模拟内容仍为英文原文（仅 UI 文案翻
  译）；… 菜单里的 Maps/GPTs 等少数入口在模拟中暂无专属页面，会打开最接近
  的已有页面。

### 第四轮：按用户真实截图重做左侧结构（2026-12-04 22:20）

本轮唯一准绳是用户 2026-12-04 22:20 发的真实截图
`workspace/user/media_library/image/image.png`（用户电脑上最新版 Codex
的真实界面）。之前几轮按文字描述推断的侧边栏都是错的，这一轮以这张图
为准，先读图再动手。**beacon.host（26.901）已弃用为最新依据**：它是旧
构建，比 2026-12-03 的最新桌面版 26.1123.101703 老，只保留为实在没有
其他依据时的样式参考（如 26.901 token 的色值、圆角、hairline 写法）。

按图重做的左侧两列：
- 最左侧一条约 64px 的窄图标栏（icon rail）：顶部是侧边栏开关图标；黑色
  小房子图标为当前选中态（浅灰圆底）；其下依次是文档、日历打勾、指南针、
  "…"；一条细分隔线；图片图标；底部是菱形加载图标和深灰圆形头像 "SH"。
  图标栏与第二列之间有一条极淡的竖直分隔线；图标栏背景约 `#f5f5f5`。
- 第二列是主侧边栏（约 280px，`#f9f9f9`）：顶行是粗体 "Codex" + 向下小
  箭头（产品切换器，点开切 ChatGPT / Codex），右侧是筛选与搜索图标；顶栏
  右侧另有 `<` `>` 前进后退箭头（已做到中央区各视图顶栏右侧，可点按走
  本地视图历史）。
- 侧边栏内容按图用中文假数据原样复刻："新聊天"、"Dot"；分组 "置顶"
  （`*迁移脚本`、`异常比对`、长标题截断加省略号、文件夹 `mlms`）；分组
  "项目"（文件夹 `vibekanban研究` 展开态，其下子线程缩进约 32px、无图标、
  纯文字，其中"调研一下 github 上的 codex，输出一个报告"为选中态：整行
  浅灰 `#ececec` 圆角 pill 底、右侧带小空心圆；其下还有 `osqc`、
  `yageer-boot`、`head-swap`、`fclover_v2`、`head-swap`）；最下方"最近 >"
  （可展开，列出已有模拟线程）。
- 删掉的东西：macOS 红绿灯、旧的顶部导航组（Pull requests / Sites /
  Scheduled / Plugins 收进图标栏 "…" 菜单与指南针 Explore 菜单）、旧的
  底部用户卡（头像改到图标栏底部；主题/语言切换改到点按头像弹出的菜单，
  第三轮提到的"边栏底部用户卡旁的切换器"与"青色头像"已被本轮取代）。
- 主画布：截图里是空白白色（未选中线程时的状态），本轮不往主画布里加旧
  版深色工作台；Chat / Work / Codex 三模式内容与空状态保留，选中线程后
  才显示原有三栏工作台（计划卡、diff、终端、审批）；默认打开即 Codex 空
  状态，侧边栏选中行按截图显示为"调研一下 github 上的 codex…"。
- 交互全部本地假数据可点：产品切换下拉、筛选弹小菜单、搜索图标展开输
  入框过滤、项目展开/折叠、最近展开、线程选中态切换、图标栏各项（首页/
  文件/Space、日历/定时任务、指南针 Explore、… 菜单、图片、Dots、头像
  菜单）、Customize 面。
- i18n：新增 10 个 key，8 种语言各 173 个 key，逐语言校验过数量一致、
  无缺失；默认语言跟随系统（系统中文时默认简体中文，与截图一致）。

仍有的差距（诚实说明）：
- 主画布空白态是按截图推断的：截图只覆盖了侧边栏，画布区域未拍到，
  空白态的具体排版不是逐像素复刻。
- 截图里被截断的长标题（如"那首页那个「近30过期」和「月度计划完成情…」）
  用省略号处理，全文是按上下文补全的合理推断，不是图上能直接读到的
  完整文字。
- 像素级对照仍无法在本机验证（无显示器、无无头浏览器）；仍是 UI-only
  假数据，不联网。
- 顶栏 `<` `>` 箭头在真实截图里位于窗口顶栏最右侧；本轮放在中央区各视
  图顶栏右侧（右栏存在时不在窗口最右），位置是近似处理。

### 第五轮：按 26.1123.101703 实测拆解重做 token（2026-12-04 夜）

本轮依据是旁聊里完成的最新版拆解（见下文“来源与未核实清单”），不再是
beacon 26.901 的旧值。只改 `codex-ui/frontend/` 四个文件，Go 入口未动；
同时把 `go.mod` 的 mygo 依赖改成公开模块引用（见“上游与工具版本”），
为推 GitHub 做准备——本轮不建仓、不推，只把工程整理干净。

按拆解改掉的关键 token（全部出自
`~/workspace/codex-design-26.1123/guide/codex-design-26.1123.css`，
`light-dark()` 原样）：
- 正文 `#282828 / #dcdcdc`（旧 `#1a1c1f / #ffffff`）；次要文字
  `#5d5d5d / #afafaf`（固定值，不再是前景色 70% 混合）；三级文字两主题
  都是 `#8f8f8f`；链接浅色 `#0169cc`、深色 `#339cff`（旧浅色 `#339cff`）。
- 内容表面 `#ffffff / #212121`（旧深色 `#181818`）；壳层表面
  `#ffffff / #181818`（未变）；次级表面 `#f9f9f9 / #181818`；浮层表面
  `#ffffff / #303030`（旧 `#2d2d2d`）；边框 `#0d0d0d1a`（10%）/
  `#ffffff1f`（12%）（旧 8%/8%）。
- 成功文字 `#00692a / #04b84c`（旧 `#00a240 / #40c977`）；警告文字
  `#923b0f / #e25507`（旧 `#e25507 / #ff8549`）；强调蓝 `#3a83f7`
  （未变）；选中底色 `#e5f3ff / #00284d`（旧强调色 30%）；主按钮填充
  `#181818 / #f3f3f3`。
- 成功/警告与 diff 颜色分开：diff 装饰色保持 `#00a240 / #40c977`、
  `#923b0f / #ff8549`、`#ba2623 / #fa423e`，行底色 15%/23%（未变）。
- 灰色原色 gray-0～1000 全量（含新增 25/350/450/850/925/975 档），
  彩色原色、alpha tint、`--gray-fixed-*`、`--chatgpt-blue-*` 按指南
  css 全量写进 `:root`；字体栈、字重 430、字号（Electron 下 xs 12px、
  sm 13px、base 14px、xl 28px）、tracking -.025em、间距 4px、工具栏
  46px、导航行 31px、侧边栏宽 clamp、圆角基准与 ×1.25 缩放、Composer
  圆角（基准 24px、单行 22px）、阴影 `--shadow-2xl` /
  `--shadow-card`、动效 .15s/.3s 均按指南原文。
- Token 写法从浅/深两套分开写改成 `:root` 单点 `light-dark()` 定义，
  主题切换靠 `color-scheme`（`[data-theme="light"]` /
  `[data-theme="dark"]` / `system` 跟随系统）；保留
  `@supports not (color-mix(...))` 的浅色预混合 fallback。
- 结构不变：窄图标栏 + Codex 侧边栏（新聊天/Dot、置顶/项目/最近），
  与用户截图一致。图标栏保持 64px 近似值（未核实，见下）。

模型名按未核实处理（拆解指南第 12 节）：
- 本地包里“GPT-6.2 Astra/Sol”“GPT-6.1”显示名检索为 **0 次**，只有
  slug `gpt-6-astra`、`gpt-6-astra-wm`、`gpt-6-sol-wm`（带服务端授权
  门控）和预设标签 `5.6 Terra/Sol`；“GPT-5.6 已退役”得不到证实
  （5.6 的 slug 与预设仍在代码里）。
- 三个模型选择器统一改为包内实测的 slug：`gpt-6-sol-wm`（Chat、
  Codex 默认）、`gpt-6-astra`（Work 默认）、`gpt-5.6-sol`、
  `gpt-5.6-terra`、`gpt-5.6-luna`；每处都标“显示名未核实（服务端下发）”。
  模拟线程标题、面包屑、chip、对比表里的模型名一律改为 slug。
  之前几轮 README 里写的“GPT-6.2 Astra/Sol、GPT-5.6 已退役”作废，
  以本节为准。
- i18n：8 种语言各 174 个 key（本轮自查数，key 集完全一致、无缺失、
  无多余，含新增 `sel.modelNote`）。
- 验证（2026-12-04 夜，本轮自查）：`node --check`（app.js、
  i18n.js）、`bun run build:web`、`go vet`、`go build` 通过；
  `dist/` 与 `frontend/` 逐字节一致；静态 serve `dist/` 首页及
  `index.html`、`styles.css`、`app.js`、`i18n.js` 均为 200；grep
  确认无 `fetch(`/`XMLHttpRequest`/`WebSocket`、无外部 http 链接、
  无 emoji；两个预览用 `python3 gen_preview.py` 重新生成（完整版
  含 localStorage 4 次，聊天版 0 次）。干净克隆验证：把工程（无
  mygo-upstream、无 dist、无二进制）拷到 `/tmp` 后 `go vet` +
  `go build` 通过，Linux/Windows/macOS 三平台二进制 11–12 MB。

## 来源与未核实清单（第五轮，2026-12-04 夜）

来源（拆解在旁聊完成，本仓库只复用其结论）：
- 官方 Linux 安装包 `chatgpt_26.1123.101703_amd64.deb`，498,634,994
  字节，SHA-256
  `96e9fe1a07d7d818fba7fd01645a5ff8ec4a9bc717cb72028cdf586d98ffa731`
  （与官方 apt 源 Packages 元数据逐字一致），2026-12-03 发布；
  用户 2026-12-04 22:42 明确同意“继续，只做拆解分析，不登录”。
- 主样式表 `ref/webview/webview/assets/async/c3db79ed303e.css`
  （1.5 MB，Tailwind v4.3.3），在 `webview.asar`（354 MB →
  388 MB，14,532 个文件）里；`app.asar` 25 MB → 31 MB，843 个文件，
  **0 个 CSS 文件**——样式不在 `app.asar`，beacon 只提 `app.asar`
  是旧版结构。
- 交付物在 `~/workspace/codex-design-26.1123/`：`guide/index.html`
  （全文 18 节）、`guide/codex-design-26.1123.css`（602 个
  `--color-*` token、123 个原色）、`analysis/tokens.json`、
  `analysis/resolved.txt`、`guide/screens/xvfb-login-01.png`
  （Linux Xvfb 实拍登录页，未登录）。
- 用户真实截图 `workspace/user/media_library/image/image.png`
  （818×2212）仅用于核对导航结构。
- **beacon.host（26.901）已弃用为最新依据**：它是旧构建，比
  26.1123.101703 老；本轮 token 一律以 26.1123 实测值为准。

与 26.901 的主要差异（指南第 13 节摘要）：包结构变了（样式从
`app.asar` 移到 `webview.asar`）；token 从浅深分开写改成
`light-dark()` 单点定义；正文、次要文字、链接浅色、成功/警告色、
内容表面深色、浮层表面、边框、选中底色都变了（见第五轮清单）；
OpenAI Sans 新增 Semibold 600；语义 token 从几十个膨胀到 602 个；
Shell 从词标行 + 导航列表改成窄图标栏 + Codex 侧边栏；圆角基准与
缩放、间距、工具栏、导航行、动效、diff 颜色、强调蓝未变。

未核实清单（指南第 16 节 12 项，一律未写进正式 token 表，也不
在本仓库的界面里当事实呈现）：
1. 图标栏 CSS 宽度（JS 运行时计算；截图分隔线在 x=96 设备像素，
   但缩放比未知；前端保持 64px 近似值）。
2. 线程内容默认宽度（`:root` 为 `none`；前端沿用 48rem 内容列，
   未声称是实测值）。
3. Composer 在桌面缩放下的渲染圆角（基准 4xl/单行 22px 已写入，
   ×1.25 渲染值未量）。
4. 深色主题运行时覆盖值（只给了样式表 `:root` 默认值）。
5. “GPT-6.2 Astra/Sol”“GPT-6.1”显示名（本地包 0 次，疑似服务端下发）。
6. GPT-5.6 在 UI 里是否可用（slug 与预设仍在代码里，有授权门控与升级路径）。
7. 语法高亮与终端 ANSI 配色（主样式表无 `--ansi-*` 定义）。
8. 图标组件精确数量（资产目录 2,700 个 SVG 已数过，独立组件未逐个清点）。
9. macOS 专属实测值（红绿灯、vibrancy、SF Pro 渲染；本机无 macOS）。
10. 登录后各页几何尺寸（空状态、线程、diff 卡、设置、模型选择器、
    命令面板、权限弹窗；需登录，未登录）。
11. 侧边栏在 Linux 下的半透明/模糊行为（未测量合成器输出）。
12. 深色模式各 token 的屏幕实测值（只给了 `light-dark()` 解析值，
    未在深色实拍中验证）。

## 依据

复刻依据是 `~/workspace/research_notes/codex-desktop-deep-dive-20261204-1308/report.md`
（Codex 桌面版深度研究：26 项功能、快捷键、三层架构、沙箱模型）与已交付的
《Codex 桌面版 1:1 复刻技术文档》。2026-12-04 第四轮起，左侧结构的最新
依据改为用户真实截图 `workspace/user/media_library/image/image.png`；
codex-design.beacon.host（26.901，旧构建）只作旧版样式参考，不再是最新
依据。第五轮起，token 的最新依据是 26.1123 实测拆解（见上文“来源与
未核实清单”），左侧结构的最新依据是用户真实截图
`workspace/user/media_library/image/image.png`。界面里的模型名自第五
轮起用包内实测的 slug（`gpt-6-sol-wm`、`gpt-6-astra`、`gpt-5.6-sol`、
`gpt-5.6-terra`），并标“显示名未核实（服务端下发）”；线程、文件、
diff、终端输出均为虚构的假数据。

## 明确不做的事

- 不接 app-server、Responses API、OpenAI / ChatGPT 后端、MCP 或任何网络服务。
- 不实现 agent 循环、沙箱执行、文件读写、登录或计费——按钮和面板都只是界面，
  点了不会真的执行任何操作。
- 不对外公开分享。
