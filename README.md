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
├── .gitignore                # 排除 mygo-upstream/、dist/、node_modules/、二进制、生成的预览
├── gen_preview.py            # 由 codex-ui/dist/ 生成两个单文件预览
└── codex-ui/                 # 复刻工程
    ├── main.go               # Go 入口：SetFrontend + NewWindow，零 Bind、零服务
    ├── go.mod / go.sum       # module codex-ui；mygo 用公开模块引用（见下）
    ├── build.mjs             # 跑 tsc --noEmit，再调 vite build 产出 dist/
    ├── package.json          # build:web / build / typecheck / test / dev 脚本
    ├── tsconfig.json         # strict 全开，jsx: react-jsx
    ├── vite.config.ts        # root=frontend，base './'，outDir ../dist
    ├── vitest.config.ts      # jsdom 环境，组件点击流程测试
    ├── frontend/             # React + TypeScript 源码：index.html、src/main.tsx、
    │                         # src/components/、src/data/mock.ts、src/i18n.ts、
    │                         # src/index.css（26.1123 token 原样 + Tailwind v4）、src/store.tsx
    ├── scripts/check-i18n.ts # 实测两种语言 key 数与 key 集一致
    ├── dist/                 # 构建产物（index.html + assets/*.js/*.css，go:embed 嵌入二进制）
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

bun install               # 装 React / Vite / Tailwind 等依赖（只装一次）
bun run build:web     # tsc --noEmit + vite build → dist/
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

## 发版（GitHub Release）

`.github/workflows/release.yml` 会在 Linux / Windows / macOS 三个 runner 上分别构建（`bun install` → `bun run build:web` → `go build`），把四个二进制作为附件发一个 Release（macOS 出两个包：Intel 和 ARM）。触发方式二选一：

```sh
git tag v0.1.0 && git push origin v0.1.0   # 推 tag 自动发版
```

或在仓库 Actions 页手动运行 Release 工作流，填 tag（默认 `v0.1.0`）。产物：`fclover-desktop-linux-amd64`、`fclover-desktop-windows-amd64.exe`、`fclover-desktop-macos-arm64`、`fclover-desktop-macos-intel`。注意：MyGo 用系统 webview，二进制必须在各自系统上构建，流水线用多个 runner 做这件事，不做交叉编译。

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

### 第六轮：前端用 React + TypeScript + Tailwind v4 重写、按 47 张登录后实拍校准（2026-12-05）

本轮把前端从原生 HTML/CSS/JS 重写成 React（组件化），桌面壳 MyGo
不动，`main.go`、`go.mod` 未动；用户已明确同意重写。只做本地重写
和验证，不建仓、不推、不改远端。

技术栈：React 19.3.1 + react-dom、TypeScript 7.0.2（`tsconfig`
`strict: true` 全开、`jsx: react-jsx`）、Tailwind CSS v4.3.5（经
`@tailwindcss/vite` 接进 Vite 8.4.1，CSS 里 `@import "tailwindcss"`）、
vitest 5.1.2 + jsdom + @testing-library/react。构建仍是
`bun run build:web`（先 `tsc --noEmit` 再 `vite build` → `dist/`）
+ `go build`；Vite `base: './'`，`dist/` 静态 serve 与
`mygo://localhost` 都能加载。

Token 不动：旧 `styles.css` 原样搬进 `src/index.css`（26.1123
实测 token 的 `:root` `light-dark()` 单点定义仍是唯一事实来源），
只在文件头加 Tailwind v4 前置：`@import "tailwindcss"`、
`@custom-variant dark`、`@theme inline` 把已验证的 CSS 变量映射成
主题 token（如 `--color-fg: var(--color-text)`、
`--color-canvas: var(--color-surface)`、`--color-brand: var(--color-accent)`、
圆角与字体同理）。**没有在 Tailwind 配置里重写任何 token 数值**；
组件里布局、间距、字号优先用工具类，颜色/圆角/字体引用映射后的 token。

组件（`codex-ui/frontend/src/components/`，每组件一个文件；mock
数据集中在 `src/data/mock.ts`，状态集中在 `src/store.tsx`）：
IconRail、Sidebar（含 Codex 产品切换器、新聊天/Dot、置顶/项目/最近）、
ProductSwitcher、ChatHome、ChatThread、ChatView、WorkView、CodexView、
CodexEmpty、CodexThread、Composer、ModelPicker、ModeSwitcher、Menu
（Popover/外部点击关闭）、NavHistory、RightPanel、panels/DiffPanel、
panels/TerminalPanel、panels/ReviewPanel、PRPanel、SimpleViews
（Space/Finances/Dots/定时任务/Sites/Plugins）、SettingsView（27 子页）、
CommandPalette、CustomizeDialog、StatusBar、App、Icons。入口仍是
单个页面，React 挂载到 `index.html` 的 `#root`。

i18n：只做 **zh-CN + en** 两种语言（用户 2026-12-05 改范围，删掉
zh-TW、ja、ko、es、fr、de）。`src/i18n.ts` 里英文为事实来源，
`I18nKey = keyof typeof I18N_EN`，中文用 `Record<I18nKey, string>`
强制 key 集完全一致；实测 **en 314 个、zh-CN 314 个，key 集一致**
（`node scripts/check-i18n.ts`）。语言切换在设置 → 通用页（中文 /
English），默认跟随系统，中文系统默认 zh-CN。**语音功能只做中文 +
英文**：语音设置页与 Composer 语音菜单里只列中文、英文两种。

按 47 张登录后实拍校准（实拍为准，冲突处以实拍为准；依据为
`~/workspace/codex-design-26.1123/guide/screens/logged-in-*.png`）：
- 模型选择器：实拍证实 GPT-6.2 / GPT-6 / GPT-5.6，GPT-5.6 标注
  “Leaving on December 23”（不是已退役）；Codex 默认
  “GPT-6.2 Sol Light”，Work 默认 “GPT-6.1 Sol Light”，Chat 默认
  GPT-6.2；“Medium”是思考力度档位不是模型名。选择器从第五轮的
  slug（`gpt-6-sol-wm` 等）改回实拍证实的显示名，去掉“显示名未核实”
  标注——模型显示名与 GPT-5.6 可用性现已核实，从未核实清单去掉
  第 5、6 项（依据：logged-in-07b、03、30、08、29）。
- 模式切换器：实拍证实只有 ChatGPT / Codex 两项，无 Work
  （logged-in-04）。Work 保留为独立入口：ChatGPT 视图顶栏中央的
  Chat / Work 分段开关（logged-in-07a/08/29）。
- 深色主题：实拍证实 Background #181818、Foreground #FFFFFF
  （logged-in-46/29/30）。Background #181818 与现有
  `--app-color-background-surface` 深色值一致，不改 token；
  Foreground #FFFFFF 是外观页的主题前景展示值，正文 token 仍为
  样式表实测的 `#dcdcdc`（不同 token），不改 `--color-text`。
- 更多菜单：Projects / Images / Health / Finances / Sites / Maps /
  GPTs / Code Review（logged-in-10）；“Pull requests”从菜单去掉，
  Code Review 打开 PR 评审面板。
- 头像菜单：Show Pet / Invite a friend / Personalization / Profile /
  Settings / Help / Log out（logged-in-45），无主题/语言项；主题与
  语言切换改到设置里（外观：颜色模式；通用：语言）。默认主题从
  light 改为 system（跟随系统，logged-in-15/46）。
- 命令面板：新增组件，居中 “Search ChatGPT”，Quick actions /
  Chats / Space 三节，底部 All / Actions / Chats / Space / People
  过滤（logged-in-28）；侧边栏搜索图标与 ⌘K/Ctrl+K 打开。
- 定时任务页：侧边栏 “+ New task” + “No scheduled tasks”，主区
  Task / Next run / Scheduled 三列空表、“No tasks match your filters”、
  右上 Search + “+ Add”（logged-in-44）。
- 空状态：Chat “What’s on your mind today?” + “Ask ChatGPT” +
  “Medium” 档位；Work “What should we work on?” + “Work with
  ChatGPT” + Choose project / Files / Plugins + 5 小时用量横幅；
  Codex “What should we build?” + “Do anything” + This computer /
  Choose project + “Ask for approval” + 用量耗尽横幅
  （logged-in-03/04/07a/08/29/30）。Codex 空状态的 4 个建议卡片
  删掉——实拍空状态里没有。
- Composer 发送/语音按钮改为蓝色（`#3a83f7`，`--color-accent`，
  logged-in-03/04/07a/08/29/30），推翻第三、五轮“主按钮中性、不用
  蓝色填充”的规则。
- 侧边栏底部 Getting started 卡片：“Getting started”“0 of 4”进度条，
  4 项可勾选（logged-in-04/07a/08/30）。
- 设置：27 个子页，分 Account / App / Data & Privacy 三组；外观页
  （颜色模式 System/Light/Dark 卡片、主题 ChatGPT、强调色 Blue、
  Background #FFFFFF/#181818、Foreground #1A1C1F/#FFFFFF、字体
  System）、账户页（无故 / zhang san / @shijieling /
  shijieling123@gmail.com / Plus）、Git 页（分支前缀 `codex/`、合并
  方式、强制推送、草稿 PR、评审交付、提交说明）、通知页、语音页
  （中文/英文）、快捷键页按实拍做实内容；其余子页只显示标题 +
  指南第 15 节已核实的副标题，不编细节。

菜单 bug 修复（截图轮发现）：旧实现在 document 上挂点击监听，打开
菜单的那次点击冒泡到 document 时立刻把菜单关掉。改成
`usePopoverClose`：document `mousedown` 监听，忽略菜单内与触发按钮
内的按下，点外部关闭；Esc 也关闭。验证：jsdom 点击流程测试
（`src/components/__tests__/Menu.test.tsx`）5 项全部通过——打开后
仍开着、点选项执行并关闭、点外部关闭、Esc 关闭、菜单内按下不关闭。
本机无显示器、无无头浏览器，未做真机点击测试。

文件清单：新增 `package.json`（重写）、`tsconfig.json`、
`vite.config.ts`、`vitest.config.ts`、`build.mjs`（重写）、
`frontend/index.html`（重写）、`frontend/src/` 全部（`main.tsx`、
`index.css`、`i18n.ts`、`store.tsx`、`storage.ts`、`data/mock.ts`、
`components/` 27 个文件、`components/__tests__/Menu.test.tsx`）、
`scripts/check-i18n.ts`；改动 `gen_preview.py`、`README.md`、
`.gitignore`（加 `node_modules/`）；删除旧前端
`frontend/styles.css`、`frontend/app.js`、`frontend/i18n.js`
（内容已分别并入 `src/index.css`、`src/components/`、`src/i18n.ts`）。
`main.go`、`go.mod`、`go.sum`、`mygo-upstream/` 未动。

验证（2026-12-05，本轮自查，全部通过）：
`bun install`（99 个包）；`bun run build:web`（`tsc --noEmit` +
vite build，`dist/index.html` + `assets/*.js` 350.39 kB /
`*.css` 69.16 kB）；`bun run test`（Menu 测试 5/5）；
`go vet ./...`、`go build -o codex-ui .`（Linux 二进制约 11 MB）；
`dist/` 静态 serve 后 `/`、`/index.html`、JS、CSS 均为 200；
`frontend/src/` grep 确认无 `fetch(`/`XMLHttpRequest`/`WebSocket`、
无外部 http 链接、无象形 emoji（仅沿用旧版的 ✓/➜/✦ 文字符号）；
`dist` bundle 里出现的 `fetch(`/`http://`/`https://` 全部是
React/Vite 内部代码（模块预加载、React 错误链接、XML 命名空间常量、
Tailwind 许可证注释），不是应用发起的网络请求；i18n 实测 en 314 /
zh-CN 314、key 集一致；两个预览用 `python3 gen_preview.py` 重新
生成（基于当前 `dist/` 内联单文件；完整版含 localStorage 2 次，
聊天版 0 次，`__mem` 内存替换）。干净克隆验证：把工程（无
node_modules、无 dist、无二进制、无 mygo-upstream）拷到 `/tmp` 后
`bun install` + `bun run build:web` + `go vet` + `go build` 通过。

仍未做：本机无显示器、无无头浏览器，无法做真机像素对照与真机点击
测试；设置页除上述 7 页外只有标题+副标题；Work 空状态与 Codex
线程/diff/终端/评审/PR 面板无带内容的新实拍，沿用第五轮假数据布局。

### 第七轮：截图 QA 后的修复（2026-12-05）

QA 方法：第一次真正截到了复刻的图。用项目里的 `qa/shot.mjs`
（Node CDP 驱动本机 Chromium，绕过 WebGL 策略与本地网络拦截），
以 `file://` 打开单文件预览 `codex-ui-preview-widget.html`
（走 http://127.0.0.1 会被 Chromium 本地网络检查拦截），在
1440×900 与 1280×800 两个视口下重截 4 个视图各 2 张，共 8 张，
存于 `qa/round6-fix/`（round6/ 原图未覆盖）。对照的真实截图为
logged-in-03（Codex 空状态）、06（Chat 首页）、07a/07b（思考档位/
模型选择器）、08（Work 空状态）、30（Codex 空状态深色）。

修的 5 个问题（全部以真实截图为准）：
- A. 1440×900 下页面高出 19px（`scrollHeight 919 > innerHeight
  900`），底部状态栏被裁掉半行字。根因：`#statusBar` 是 `#app`
  网格的第 5 个子元素，没有 `grid-column` 声明，自动落到第 2 行
  第 1 列（64px 宽），内容折行到 36–108px 高，撑出 919px。
  修复：`#app` 加 `grid-template-rows: minmax(0, 1fr) 24px`、
  高度改回 `100vh`，`#statusBar` 加 `grid-column: 1 / -1`。
- B. 输入框占位文字压到输入框上边框。根因：textarea 没有
  class/id，`#composerInput / #chatInput` 等旧 ID 选择器在 React
  树里从未命中，`padding-top` 实际为 0。修复：textarea 加
  `className="composer-input"`，CSS 改为 `.composer-input`
 （`padding: 12px 16px 2px`）；Chat 胶囊内为 `6px 8px`。
- C. Codex 空状态不应有右侧 Diff 面板（logged-in-03 全新空
  Codex 没有右侧面板）。修复：`App` 只在 `!showingEmpty` 时渲染
  `RightPanel`；同时按 03 从空状态去掉用量横幅与 "This computer
  / Choose project" 行；用量横幅移到有内容的线程视图，固定在输入
  框下方（logged-in-08 同款底部横幅位置）。
- D. Chat 首页建议内容不对。去掉副标题与 3 张通用建议卡片，改成
  logged-in-06 的两行最近任务行（图标+标题），数据取侧边栏
  Recents 一致的假数据（`CHAT_RECENTS` 前两条）；点行打开对应
  对话。旧 `CHAT_EMPTY_SUGGESTIONS` 与 7 个 i18n key 已删
  （en/zh-CN 各 314 → 307，key 集仍一致）。
- E. Chat 输入框改成单行胶囊（logged-in-06/07a）："+" + 输入框
  + Medium 档位 + 麦克风 + 蓝色语音按钮，22px 圆角；去掉 Deep
  Research chip 与模型选择器。只改 Chat，Codex 保持大框形态
  （logged-in-03）。

验证（2026-12-05，全部通过）：`bun run build:web`（tsc +
vite）、`bun run test`（Menu 测试 5/5）、`node
scripts/check-i18n.ts`（en/zh-CN 各 307，key 集一致）、`go vet
./...`、`go build` 通过；两个预览用 `python3 gen_preview.py`
重新生成（与当前构建一致；聊天版 localStorage 0 次）。重截 8 张：
`qa/round6-fix/r7_codex_empty_{1440,1280}.png`、
`r7_chat_home_{1440,1280}.png`、
`r7_model_picker_{1440,1280}.png`、
`r7_codex_thread_{1440,1280}.png`。实测数值：

| 视图 | 1440×900 scrollHeight/innerHeight | 1280×800 scrollHeight/innerHeight |
|---|---|---|
| Codex 空状态 | 900 / 900，无右侧面板、无横幅、无 "This computer" 行，占位文字 padding-top 12px | 800 / 800，同左 |
| Chat 首页 | 900 / 900，无副标题、无建议卡片，2 行最近任务，胶囊高 47px | 800 / 800，同左 |
| 模型选择器打开 | 900 / 900，选择器正常打开（GPT-6.2 ✓ / GPT-6 / GPT-5.6 Leaving on December 23） | 800 / 800，同左 |
| 有内容的 Codex 线程 | 900 / 900，右侧 Diff 面板出现，用量横幅在输入框下方 | 800 / 800，同左 |

仍有差距（诚实清单，不把没拍到的说成已核实）：
- 04/30 的 Codex 空状态其实有用量横幅与 "This computer /
  Choose project" 行，03 却没有——横幅出现与否看起来取决于用
  量状态而非空状态本身。本轮按 03（全新空状态）去掉；横幅保留
  在线程视图。04/30 的依据未推翻，只说明触发条件未完全确定。
- 04 里 "Ask for approval" 在输入框内左下角（"+" 旁边），复刻
  放在输入框下方单独一行，未改。
- Chat 胶囊高 47px，实拍约 40–44px；Medium 档位在 06 里是浅灰
  底药丸，复刻是无底色文字按钮；最近任务行图标用指南针/文件单
  色图标代替实拍的彩色图标（假数据图标选择，未核实）。
- 1280×800 且右侧面板打开时，Codex 输入框栏里 "GPT-6.2 Sol
  Light" 标签折成两行（中心列只剩约 500px）；无带面板的线程实
  拍可对照，未改。
- Chat 线程输入框按首页同款胶囊处理——没有带内容的 Chat 线程
  实拍，该形态是推断而非核实。
- 深色主题本轮未重截；Work 空状态、设置页其余子页仍沿用第六轮。

### 第八轮：Mac 现场对比后的修复（2026-12-05）

方法：用户纠正“本机”是他的 Mac（不是云端虚拟机），并装好配对
的 Muse 桌面版。经配对的设备（sjl的MacBook Pro，Intel，
macOS 26.6.2，主显示器 1792×1120 逻辑像素）直接操作真实
ChatGPT 应用（统一版，`com.openai.codex`，已登录），只读浏览、
只截图，不发消息、不跑任务、不改设置、不在输入框打字。Mac 截图
存于 `qa/round8-mac/`：`mac_codex_empty.jpg`（空状态）、
`mac_codex_thread.jpg`（线程）、
`mac_codex_empty_banner_en.jpg`（点开模型选择器后横幅变英文）、
`mac_model_picker.jpg`（两级模型选择器）。复刻对照图用
`qa/shot.mjs` 重截（`r8_before_*.png` 为改前、 `r8_after_*.png`
为改后，1440×900 与 1280×800，另有 `r8_after_*_zh.png` 中文
界面复核）。Mac 尺寸 1792×1120 与复刻 QA 尺寸不同，只比布局
内容，不把纯尺寸差当 bug。

Mac 上没截到的：两次 `computer.control` 审批在 Mac 端超时（模型
选择器内滚动、点模式切换器），会话随之结束，Chat 首页、Chat
线程、命令面板（⌘K）、设置页（外观/通用/语音/Git）、头像菜单、
更多菜单未能在 Mac 上截到；命令面板的对照改用虚拟机现场实拍
（`qa/round7-live/live-07-command-palette.png`，与 47 张实拍一
致），其余仍沿用 47 张登录后实拍与第六/七轮结论。

差异表（Mac/VM 实拍 vs 复刻改前）：

| # | 视图 | 差异 | 依据 |
|---|---|---|---|
| 1 | Codex 模型选择器 | 复刻是单层短列表 GPT-6.2 ✓ / GPT-6 / GPT-5.6（12 月 23 日下线）——那是 Chat 的列表；真实 Codex 是两级菜单：第一级 启用快速模式 / 选择模型 / 重置为默认 / 强度，第二级为 Default（推荐模型集）+ GPT-6.2 Sol、GPT-6.2 Astra、GPT-6.1 Terra、GPT-6.1 Sol ✓、GPT-6 Astra、GPT-6 Sol、GPT-6 Luna、GPT-5.6 Luna（可滚动） | mac_model_picker.jpg |
| 2 | Codex 空状态 hero 图标 | 复刻是菱形 ◆；真实是云朵轮廓内含 `>_` | mac_codex_empty.jpg |
| 3 | Codex 空状态标题 | 复刻固定 "What should we build?"；真实是项目相关的“我们应该在 vibekanban研究中做些什么？” | mac_codex_empty.jpg |
| 4 | Codex 空状态（额度用完时） | 第七轮按 logged-in-03 去掉了用量横幅与 "This computer / 项目" 行；真实在额度用完时两者都有（横幅 + "此计算机 / vibekanban研究" 行） | mac_codex_empty.jpg |
| 5 | Codex 空状态占位 | 复刻中文“做任何事”；真实“随心输入” | mac_codex_empty.jpg |
| 6 | Codex 输入框 | 复刻有 "Medium ▾" 和 "Workspace write ▾" 两个独立 pill，且 "Ask for approval" 在输入框下方单独一行；真实没有这两个 pill，权限控制（"完全访问" / "Ask for approval"）在输入框内左下角 "+" 旁边；模型按钮是“{模型} {力度}”合一（空状态 "GPT-6.1 Sol 高"、线程 "GPT-6.2 Sol 高"） | mac_codex_empty.jpg、mac_codex_thread.jpg、live-06 |
| 7 | Codex 线程顶栏 | 复刻有 codex-ui 仓库下拉 + Local/Worktree/Cloud 分段 + Running/Ready 状态 pill + 项目/分支面包屑；真实顶栏只有标题 + `< >` + `…` + 分享 + 面板开关 | mac_codex_thread.jpg |
| 8 | Codex 线程内容 | 复刻线程是模拟段落，diff 只在右侧面板；真实线程内有结构化 agent 回合、工具调用 chips、上下文压缩提示、“你已达到使用上限”行、以及行内 diff 汇总卡（已编辑 21 个文件 +831 −44，文件列表，撤回/查看变更） | mac_codex_thread.jpg |
| 9 | Codex 线程输入框下方 | 复刻有 chips 行（● mlms / Local / main / Workspace write / GPT-6.2 Sol Light · Medium / Approve for me）和提示行（Enter to send…）；真实都没有 | mac_codex_thread.jpg |
| 10 | Codex 线程占位 | 复刻 "Do anything"；真实“和 Codex 一起工作” | mac_codex_thread.jpg |
| 11 | 命令面板 | 复刻底部只有 5 个 tab（All/Actions/Chats/Space/People），无 "Your dot" 区，Space 只有 2 个文件；真实有 7 个 tab（+ Files、Text），有 "Your dot" 区（Dot），Space 有 5 个文件 | live-07-command-palette.png（VM） |
| 12 | 线程 agent 标识 | 复刻 agent 行显示静态默认 "GPT-6.2 Sol Light"；真实按线程显示模型+力度（如 "GPT-6.2 Sol 高"） | mac_codex_thread.jpg |

修的内容（全部以 Mac/VM 实拍为准）：
- 模型选择器按 #1 重做成两级：第一级（启用快速模式开关 /
  选择模型 / 重置为默认 / 强度），第二级变体列表（Default +
  8 个变体，当前选中打 ✓；选 Default 回到 "GPT-6.2 Sol
  Light"，与全新 VM 账号一致）；Chat/Work 选择器仍用短列表
  （Chat 的 GPT-6.2/GPT-6/GPT-5.6 由 07b 核实，Work 列表未在
  Mac 上单独截到，沿用短列表）。
- 空状态 hero 图标改成云朵 `>_`（`IconCloudTerminal`，按实拍
  手绘）；标题改成项目相关（`empty.titleInProject`，有项目时
  “我们应该在{project}中做些什么？”）；额度用完时恢复用量横幅
  与 "此计算机 / {project}" 行（第七轮的 03/04 矛盾就此解决：
  横幅出现取决于用量状态，不是空状态本身；模拟账号当前是额度
  用完态，所以空状态与线程都显示横幅）；占位改成“随心输入”。
- Codex 输入框按 #6 重组：去掉 "Medium ▾" 与 "Workspace
  write ▾" 两个 pill；权限控制移入输入框内左下角 "+" 旁（菜单：
  只读 / 工作区写入 / 完全访问 + 请求批准开关；模拟账号默认
  “完全访问”，与 Mac 一致）；模型按钮显示“{模型} {力度}”
  （空状态 "GPT-6.1 Sol 高"、线程按线程模型 "GPT-6.2 Sol 高"）；
  麦克风移到输入框右侧模型按钮之后；输入框下方的批准 chip
  删除。力度档位仍沿用 Low/Medium/High/Max 四档，按钮上显示
  为 Light/Medium/High/Max（"强度"子菜单内容未在 Mac 上点开，
  见未核实清单）。
- 线程顶栏按 #7 精简：去掉仓库下拉、分段控件、状态 pill 与面
  包屑，只留标题 + `< >` + `…`（重命名/创建副本/归档/删除对
  话，模拟项）+ 分享（模拟）+ 面板开关。Local/Worktree/Cloud
  与仓库状态仍保留在 store 与底部状态栏（复刻自有 chrome），
  只是顶栏不再展示。
- 线程内容按 #8 补结构：`vk-report`（即 Mac 上打开的“调研一下
  github 上的 codex…”线程，顶栏全标题已按 Mac 改写）改成 agent
  回合 + 工具调用卡片 + 上下文压缩提示 + “你已达到使用上限”
  行 + 行内 diff 汇总卡（已编辑 21 个文件 +831 −44，三个文件
  名与 +99 −13 / +22 −0 / +2 −2 均取自 Mac 截图；“再显示 18
  个文件”可展开，展开后说明其余文件名称未记录；撤回为模拟，
  查看变更打开右侧 Diff 面板）。agent 行模型标识改用线程模型
  +力度。线程输入框占位改成“和 Codex 一起工作”，并去掉 chips
  行与提示行（#9、#10）。
- 命令面板按 #11 补齐：底部 7 个 tab（+ Files、Text），Space
  补到 5 个文件（与 live-07 一致），"Your dot" 区（Dot，点开
  Dots 页）加在 Space 之后。Chats 区的顺序未动（live-07 里
  Chats 未出现在可视区，28 号实拍有 Chats 区，位置关系未完全
  确定，见未核实清单）。
- i18n：en/zh-CN 各 307 → 340，key 集一致；新增键全部成对
  （empty.titleInProject、picker.*、effort.*、sandbox.*、
  cmd.files/cmd.text/cmd.yourDot、thread.filesEdited/
  showMoreFiles/moreFilesNote/revert/viewChanges/reverted、
  notice.*、menu.rename/duplicate/archive/deleteThread、
  share.*、comp.workWithCodex）。

验证（2026-12-05，全部通过）：`bun run build:web`（tsc +
vite）、`bun run test`（Menu 测试 5/5）、
`node scripts/check-i18n.ts`（en/zh-CN 各 340，key 集一致）、
`go vet ./...`、`go build` 通过；`dist/` 静态 serve 各路径
200；源码 grep 无 `fetch(`/`XMLHttpRequest`/`WebSocket`、无外
部 http 链接、无 emoji；两个预览用 `python3 gen_preview.py`
重新生成（widget 版 localStorage 0 次）。干净克隆构建验证：
拷工程到 /tmp（不含 node_modules/dist/二进制），`bun
install`（99 包）+ `bun run build:web` + `bun run test`
5/5 + `go build` 均通过。重截复核（`qa/round8-mac/`，
`r8_after_*.png`，1440×900 与 1280×800，另有中文界面
`r8_after_*_zh.png`）：空状态（云朵图标、项目标题、横幅、
“这台电脑 / vibekanban研究”、随心输入、“完全访问”、
"GPT-6.1 Sol 高"）、模型选择器两级（第一级四项、第二级
Default + 8 变体、GPT-6.1 Sol ✓）、线程（工具卡片、两条提示
行、diff 汇总卡、"GPT-6.2 Sol 高"、无 chips/提示行）、命令
面板（7 个 tab、5 个 Space 文件、"Your dot / Dot"）均与 Mac/
VM 实拍一致；1280×800 无溢出、无裁切。

修不了 / 未修（诚实清单）：
- Mac 专属项不当 bug 修：红绿灯窗口按钮、原生菜单栏、系统
  字体渲染。
- 用量横幅中英文翻转：Mac 上点开模型选择器后横幅从中文变英
  文（`mac_codex_empty_banner_en.jpg`），原因未明；复刻保持
  中文横幅，记入未核实清单。
- 线程右侧面板：Mac 线程显示的是“输出内容”面板，不是复刻的
  Diff/终端/审查/PR；单次观察、触发条件未确认，不改，记入未
  核实清单。
- Chat 首页、Chat 线程、设置页、头像菜单、更多菜单的 Mac 现
  场实拍因审批超时没拿到，仍沿用 47 张实拍与第六/七轮结论。
- "…" 更多菜单与分享弹窗的具体内容未在 Mac 上点开；复刻用通
  用项占位（模拟），记入未核实清单。
- “强度”子菜单的具体选项、模型列表 GPT-5.6 Luna 之下的尾部、
  快速模式的实际行为，均未在 Mac 上验证，记入未核实清单。
- 底部状态栏是复刻自有 chrome（真实应用没有），其中 Local /
  Full access 等仍显示英文原始状态值，中文界面下也如此；未改。
- 本轮未 push、未建仓、未动 Mac 上任何文件。

### 第九轮：Mac 现场对比补全（2026-12-05）

方法：第八轮只拿到 4 张 Mac 实拍后，用户要求“全部对比过”，
并坐到 Mac 前及时点确认。第二次尝试（会话 cc-6）按只读规则
操作配对的 sjl的MacBook Pro（Intel，macOS 26.6.2，ChatGPT
统一版 26.1205.10035，已登录），不发消息、不跑任务、不改设置、
不在输入框打字。22 张 Mac 截图存于 `qa/round9-mac/`：
`mac_chat_home.jpg`、`mac_chat_thread.jpg`、
`mac_chat_more_menu.jpg`、`mac_chat_share.jpg`、
`mac_command_palette_chat.jpg`、
`mac_command_palette_codex.jpg` /
`mac_command_palette_codex_scrolled.jpg` /
`mac_command_palette_codex_bottom.jpg`、
`mac_avatar_menu.jpg`、`mac_settings_account.jpg`、
`mac_settings_appearance.jpg`、`mac_settings_general.jpg`、
`mac_settings_voice.jpg`、`mac_settings_config_work.jpg`、
`mac_settings_config_codex.jpg`、
`mac_model_picker_effort.jpg`、
`mac_model_picker_models.jpg`、`mac_pinned_options.jpg`、
`mac_codex_thread.jpg`、`mac_codex_thread_menu.jpg`、
`mac_explore_menu.jpg`、`mac_codex_empty.jpg`（重拍）。
复刻对照图用 `qa/shot.mjs` 重截（`r9_before_*.png` 为改前、
`r9_after_*.png` 为改后，1440×900，中文界面；另有
`r9_after_palette_codex_bottom.png` 滚到底核对“你的 Dot”）。
Mac 尺寸 1792×1120 与复刻 QA 尺寸不同，只比布局内容，不把
纯尺寸差当 bug。深色实拍没拿到：外观页的深色缩略图不暴露为
可点击 AX 控件，两次坐标点击无效，Mac 留在浅色；深色仍按
47 张实拍校准。

差异表（Mac 实拍 vs 复刻改前）：

| # | 视图 | 差异 | 依据 |
|---|---|---|---|
| 1 | 模型选择器“强度” | 复刻是 Low/Medium/High/Max 四档列表；真实是滑杆面板——顶部 ✦ + 当前档位 + 重置圆箭头，下方“{模型} ›”（点进模型列表），再下方是蓝色填充滑杆（手柄约 75%） | mac_model_picker_effort.jpg |
| 2 | 命令面板 | 复刻两模式都是 7 个 tab，Chats 区 18 行（5 条聊天 + 13 条侧边栏线程），Space 有 5 个文件，"Your dot" 在 Chat 模式也有；真实 Chat 模式 5 个 tab（全部/聊天/操作/资料空间/用户），Codex 模式 7 个（+ 文件/文本），Chats 区每模式 5–6 行（单选圈 + 右侧项目标签），Space 只有 2 个 md 文件，最近的文件（Codex 专用，13 项，带仓库路径）排在 Space 之后，"Your dot" 只在 Codex 模式、排在最后；快捷键是 ⌘N/⌘O（复刻 Ctrl+N/Ctrl+O），搜索框是 ✦ 不是放大镜 | mac_command_palette_chat.jpg、mac_command_palette_codex*.jpg |
| 3 | Chat 顶栏 | 复刻首页与线程共用一套顶栏（标题 + 面包屑“Chat · GPT-6.2” + 分段开关 + 分享小弹窗）；真实首页只有居中分段开关 + 右侧“临时聊天”按钮，线程只有标题 + `< >` + `…`（单项“在新聊天中创建分支”）+ 分享（弹窗）+ 摘要开关（已勾选）+ 面板开关，无分段开关、无面包屑 | mac_chat_home.jpg、mac_chat_thread.jpg |
| 4 | Chat 首页 | 复刻标题“今天想聊点什么？”、3 条英文近期任务、无底部说明；真实标题“我们从哪里开始？”、2 条近期任务（“制定 OSQC 实时语音落表地计划”“每周一汇总云原生基础设施的重要更新、安全公告及升级兼容性变化”）、底部免责声明“ChatGPT 是 AI，可能会犯错。请核实重要信息。” | mac_chat_home.jpg |
| 5 | Chat 胶囊力度 pill | 复刻中文界面仍显示英文 "Medium ▾"；真实显示“中 ▾” | mac_chat_home.jpg |
| 6 | Codex 线程“…”菜单 | 复刻 4 项（重命名/创建副本/归档/删除对话）；真实 9 项：重命名 R、置顶聊天 P、在新窗口中打开 W、创建聊天分叉、复制 ›、归档 A、删除（红色），再加项目分区（vibekanban研究）：移至项目 ›、从“vibekanban研究”中移除 | mac_codex_thread_menu.jpg |
| 7 | 分享 | 复刻是迷你弹窗（只有复制链接）；真实是居中弹窗：标题“分享 {线程名}”、隐私说明 + 了解更多、预览卡（用户气泡右 + 助手文本）、底部“任何拥有此链接的人都可以查看此对话”+ 复制链接按钮 | mac_chat_share.jpg |
| 8 | 设置页 | 复刻常规页只有语言选择、语音页只有语言选择、配置页是通用占位、账户页有头像大卡、导航只有 3 组；真实常规页 11 行（默认权限/完整访问权限开关、项目外聊天文件夹 /Users/sjl/Documents/Codex、默认文件打开位置 Zed、应用语言 自动检测、在菜单栏中显示、关闭窗口前确认、默认使用完整视图、运行时防止系统休眠、自动归档 永不、压缩历史记录），语音页 11 行（麦克风/语言 自动检测/语音聊天 Juniper/语音聊天快捷键 关闭/屏幕上下文/听写/全局听写/单击快捷键/系统权限/最近录音 暂无录音），配置页有 Codex | 工作分段（工作：GPT-6.1 Sol、轻度、标准、上下文 500,000、自动压缩 450,000、按请求、只读、网络关闭、网页搜索关闭；Codex：用户配置、config.toml、按请求、完整访问权限、实时、模型默认、自动、工具开关、诊断、重新安装工具、当前版本 26.1205.10035），账户页无头像卡、有删除账户行，外观页底部有重置为默认设置，导航分 5 组（个人资料/账户/应用/数据与隐私/集成），个人资料项显示“无故 ↗” | mac_settings_general.jpg、mac_settings_voice.jpg、mac_settings_config_codex.jpg、mac_settings_config_work.jpg、mac_settings_account.jpg、mac_settings_appearance.jpg |
| 9 | 线程右侧面板 | 复刻是 Diff/终端/审查/PR 四 tab；真实是单面板：Codex 线程标题“输出内容”（创建输出内容、侧边聊天“进程多少了？”、来源 ChatGPT App Tools、查看全部），Chat/Work 线程标题“更改”（“mlms · main +2,002 −25”、输出内容、创建输出内容、来源 3 个 codex-clipboard 文件、查看全部）；面板在 Chat/Work 线程也有 | mac_codex_thread.jpg、mac_chat_thread.jpg |
| 10 | Codex 空状态项目行 | 复刻是文本“此计算机 / {项目}”；真实是灰条里的两个 pill（此计算机、{项目}），mlms 还多一个 "…" pill 与一条建议 chip（“补齐仪器信息迁移的可观察列表，确认这轮全量刷新结果”） | mac_codex_empty.jpg |
| 11 | 侧边栏 | 复刻 Chat 模式是“新建对话/新建工作/最近/项目（Q4 AI research 等）/开始使用卡片”；真实两模式共享结构：新聊天 + Dot、置顶（3 条线程 + 展开的 mlms 文件夹 5 条线程，置顶头有选项菜单：最近更新/手动排序 ✓）、项目（Chat：vibekanban研究/技术调研/MyGo/装修识图测试/osqc；Codex：vibekanban研究/osqc/yageer-boot/head-swap/fclover_v2/head-swap）、最近 ›（折叠）；无“开始使用”卡片（该账号已用过） | mac_chat_home.jpg、mac_codex_empty.jpg、mac_pinned_options.jpg |
| 12 | 图标栏 | 复刻探索菜单是另一套工具列表、头像是 "SH"、设置快捷键 "Ctrl+,"、智能伙伴有 "Alt+Super+P" 副标、无 "!" 按钮；真实探索菜单与“…”菜单相同（项目/图像/健康/财务/站点/地图/GPT/代码审查）、头像是“无”、设置快捷键 "⌘,"、智能伙伴无副标、头像上方有一个 "!" 按钮（功能未核实） | mac_explore_menu.jpg、mac_avatar_menu.jpg |
| 13 | Chat 线程消息 | 复刻有 "You/ChatGPT · GPT-6.2" 角色头、用户消息左对齐纯文本；真实无角色头，用户消息是居中时间戳（“11月26日 16:00”）+ 右对齐气泡，agent 回合是纯文本 + 上方“用时 8m 2s ›”标签 | mac_chat_thread.jpg |
| 14 | Codex 线程 | 复刻 agent/用户行有角色头、无“目标使用受限”卡；真实无角色头（用户纯文本、无气泡），diff 汇总卡下方有“目标使用受限”卡（23h 53m 59s 倒计时） | mac_codex_thread.jpg |

修的内容（全部以 Mac 实拍为准）：
- 强度改成滑杆面板（`EffortSliderPanel`，ModelPicker 与
  Chat 胶囊共用）：✦ + 档位 + 重置圆箭头、“{模型} ›”跳模型
  列表、蓝色填充滑杆（四档吸附；档位数与重置目标未在 Mac
  上验证，见未核实清单）；Chat 胶囊力度 pill 改成本地化
  档位名（中文“中”）。
- 命令面板按模式分 tab（Chat 5 / Codex 7，顺序
  全部/聊天/操作/资料空间/[文件/文本]/用户）、Chats 区限流
  （Codex 5 条 vibekanban/fclover 线程，Chat 5 条近期 +
  “调研一下 github”排第二）、Space 只留 2 个 md、最近的
  文件（Codex 专用，13 项带仓库路径）、"Your dot" 只在
  Codex 模式排最后、快捷键 ⌘N/⌘O、搜索框 ✦、聊天行单选圈
  + 右侧项目标签。
- Chat 顶栏拆分（首页：分段开关 + 临时聊天；线程：标题 +
  `< >` + `…` 单项 + 分享弹窗 + 摘要开关 + 面板开关）、
  首页标题/近期任务/底部免责声明、线程消息布局（居中时间
  戳 + 右对齐气泡、agent“用时 {duration} ›”标签、无角色
  头）。
- Codex "…" 菜单 9 项（含项目分区与红色删除）、分享弹窗
  新组件 `ShareDialog`（Chat 与 Codex 共用）、Codex 空状态
  顶栏去掉标题/…/分享/摘要、线程去掉角色头、补“目标使用受
  限”卡。
- 右侧面板改成单面板输出布局（Codex“输出内容”/Chat“更改”，
  含创建输出内容、侧边聊天、来源、查看全部），旧四 tab
  （Diff/终端/审查/PR）退为详情视图（查看全部/创建输出内容
  进入，带返回按钮）；面板在 Chat/Work 线程也出现，Work
  线程顶栏加面板开关。
- 设置页：常规/语音/配置三页按 Mac 全量重写（配置页
  Codex | 工作分段）、账户页去头像卡、加删除账户行、外观页
  加重置为默认设置、导航分 5 组、个人资料项显示“无故 ↗”、
  “profile”页指向账户页；应用语言与语音语言均支持自动检测
  （`langAuto`/`voiceLangAuto`，默认开）。
- 空状态项目行改成灰条双 pill（mlms 加 "…" pill 与建议
  chip）、横幅文案更新为 22:54 版。
- 侧边栏两模式共享结构（新聊天 + Dot、置顶 + 项目 + 最近
  ›）、置顶选项菜单（最近更新/手动排序 ✓）、按模式分项目列
  表、mlms 文件夹默认展开 5 条线程、去掉“开始使用”卡片渲
  染（新账号仍显示，见未核实清单第 8 项注）。
- 图标栏：探索菜单与“…”菜单同款 8 项、头像“无”、设置快捷
  键 "⌘,"、智能伙伴去副标、头像上方加 "!" 按钮（功能未核
  实，模拟提示）。
- i18n：en/zh-CN 各 340 → 479，key 集一致；新增键全部成对
  （home.disclaimer、misc.tempChat/summary/notifications、
  menu.branchNewChat/pinChat/openNewWindow/forkChat/copy/
  moveToProject/removeFromProject、share.privacy/learnMore/
  anyoneLink/copied/dialogTitle、cmd.recentFiles、chat.took、
  panel.outputs/changes/createOutput/sideChat/sources/viewAll/
  back、thread.targetLimited、set.* 常规/语音/配置全量、
  side.pinnedOptions）；删 4 个未用键
  （set.voiceChatVoice、set.dictationInput 及其 Sub）。

验证（2026-12-05，全部通过）：`bun run build:web`（tsc +
vite，JS 385.71 kB、CSS 76.27 kB）、`bun run test`（Menu
测试 5/5）、`node scripts/check-i18n.ts`（en/zh-CN 各 479，
key 集一致）、`go vet ./...`、`go build` 通过；`dist/` 静
态 serve 各路径 200；源码 grep 无 `fetch(`/`XMLHttpRequest`/
`WebSocket`、无外部 http 链接、无 emoji（➜/✓/✦ 为既有文
本符号）；两个预览用 `python3 gen_preview.py` 重新生成
（454,731 / 454,727 字节，widget 版 localStorage 0 次）。
干净克隆构建验证：拷工程到 /tmp（不含 node_modules/dist/
二进制），`bun install`（99 包）+ `bun run build:web` +
`go vet` + `go build` 均通过。重截复核
（`qa/round9-mac/`，`r9_after_*.png`，1440×900，中文界面）：
Chat 首页（标题、2 条近期、免责声明、"中 ▾"、临时聊天）、
Chat 线程（顶栏、居中时间戳、右气泡、“用时 8m 2s ›”、
“更改”面板）、Codex 空状态（云朵、项目标题、横幅、灰条双
pill、随心输入）、Codex 线程（9 项菜单、分享弹窗、“目标使
用受限”卡、“输出内容”面板）、命令面板两模式（tab 数、
Chats 行数、Space 2 文件、最近的文件 13 项、“你的 Dot”在
底部）、模型选择器两级（第一级四项、强度滑杆面板）、头像/
探索菜单、设置常规/外观页均与 Mac 实拍一致。重截中修了 3
处问题：`chat.took` 模板占位符 `{time}` 与组件传参
`{duration}` 不匹配（渲染出字面“{time}”）、命令面板
Chats 区 18 行过长、强度面板头行因 CSS 选择器缺
`.effort-pop` 祖先而换行。

第八轮 12 项回归检查（本轮重截复核，均在）：
两级模型选择器、云朵 hero、项目标题、空状态横幅、“随心
输入”、模型+力度合一按钮、精简线程顶栏、diff 汇总卡、无
chips 行、“和 Codex 一起工作”、命令面板 7 tab + Your
dot 均在；第 12 项“线程 agent 标识按线程显示模型+力度”
被第九轮证据取代——Mac 线程回合根本没有角色头与模型标识，
复刻已按 Mac 去掉角色头（不是退化）。

修不了 / 未修（诚实清单）：
- Mac 专属项不当 bug 修：红绿灯窗口按钮、原生菜单栏、系统
  字体渲染。
- 用量横幅中英文翻转：本轮又观察到同一会话内多次翻转
  （EN→CN→EN→CN→EN）。2026-12-06 从 26.1123 拆解包中查
  明机制：文案按 key 索引（`codex.pages.automations.usageLimit`、
  `localConversation.usageLimit.*`），中文在 `zh-CN.keys.*`
  语言包里，英文是 JS 内嵌的源文案、没有 en 语言包；语言包
  是异步 fetch + gzip 解压加载，加载完成前组件先显示英文内
  嵌文案，加载完成才翻成中文。横幅每次随用量刷新重渲染，
  就会在两种文案之间来回翻。这是应用本身的加载竞态，不是
  复刻的 bug；复刻保持中文横幅（沉稳态）是正确的，已从未核
  实清单去掉。
- 深色模式：Mac 上两次点深色缩略图无效（缩略图不暴露为可
  点击 AX 控件），未拿到深色实拍；深色仍按 47 张实拍校准。
- Work 代码型线程：Mac 的“你好”是第二种 Work 线程（代码
  工作 + “更改”面板），复刻 WorkView 仍为研究报告型线程，
  未重建，记入未核实清单。
- 启用快速模式：未点击（避免改用户设置），行为未核实。
- 强度滑杆档位/重置目标、"!" 按钮功能、mlms "…" pill、
  侧边栏“展开显示”链接、命令面板“用户”tab：未核实/未做，
  见未核实清单。
- 底部状态栏是复刻自有 chrome（真实应用没有），其中 Local /
  Full access 等仍显示英文原始状态值，中文界面下也如此；未改。
- 本轮未 push、未建仓、未动 Mac 上任何文件。

### 第十轮：深色模式 VM 实拍对比（2026-12-07）

方法：第九轮剩下的深色实拍改在云端虚拟机做，不用用户 Mac、
不用 Mac 端确认。虚拟机里的 Codex 是拆解时留下的本地副本
（官方 Linux .deb 26.1123.101703 解包，
`~/workspace/codex-design-26.1123/unpacked/usr/bin/chatgpt`），
登录态还在（`~/.codex/auth.json`），Xvfb（DISPLAY=:99，
1280×800）下启动，进已登录主界面。只读浏览，不发消息、不跑
任务、不改别的设置、不在输入框打字。外观页点深色缩略图切深
色（VM 里缩略图可点），截图后切回浅色并确认恢复；做完后虚拟
机里的应用已关掉。VM 深色实拍 8 张存于 `qa/round10-dark/`：
`vm_settings_appearance_dark.png`、
`vm_settings_general_dark.png`、`vm_work_empty_dark.png`（+
`vm_work_empty_dark2.png`）、`vm_codex_empty_dark.png`、
`vm_model_picker_effort_dark.png`、
`vm_model_picker_models_dark.png`、
`vm_command_palette_codex_dark.png`。复刻深色对照图用
`qa/shot.mjs` 截单文件预览（`r10_dark_*.png`，1280×800；另有
1440×900 的 `r10_dark_1440_*.png`），深色用
`data-theme="dark"` 进入；设置页两张 `_real` 图是真实点深色
缩略图切过去的，验证了设置页的深色值与选中态。VM 截图有 ±2
的抖动噪点（XGetImage），单点取样以多点一致为准；色值一律以
实拍为准，样式表 token 不改写。

VM 本身的特殊情况（不当 bug 修）：
- Codex 空状态横幅是 "Couldn't load workspace settings / Retry
  to continue chatting"（VM 沙箱里工作区设置加载失败，Retry 点
  过一次仍在；2026-12-04 同一视图是额度横幅）；复刻保持 Mac
  证实的额度横幅。
- VM 模型名没有 "GPT-" 前缀（"6.2 Sol Light"），Mac 有
  （"GPT-6.2 Sol Light"）；命名是服务端下发的，Mac 为准，复刻
  不改。
- VM 发送按钮是灰色（工作区设置加载失败导致不可发送）；
  2026-12-04 深色实拍里发送按钮是蓝色，复刻蓝色正确。
- VM 作曲器左下角是 "Ask for approval"，Mac 是“完全访问”；
  Mac 为准，复刻不改。
- VM 命令面板只有 5 个 tab（该 profile 无 Space 文件与用户
  数据），Mac 的 Codex 面板是 7 个；Mac 为准，复刻不改。
- VM 模型列表尾部在 6 Luna 之下还有 5.6 Sol / 5.6 Terra（滚
  出视口），Mac 止于 GPT-5.6 Luna；Mac 为准，复刻不改（已在
  未核实清单）。

差异表（VM/47 张深色实拍 vs 复刻改前）：

| # | 视图 | 差异 | 依据 |
|---|---|---|---|
| 1 | 全部 | 复刻主画布深色是 #212121（`--color-surface`）；真实主画布深色是 #181818（VM 空状态、设置页、47 张深色空状态/外观页多点一致）。画布应取 `--app-color-background-surface`（#ffffff/#181818），不是 `--color-surface`；样式表 token 本身没错，是复刻映射错了 | vm_codex_empty_dark.png、vm_settings_general_dark.png、logged-in-30-codex-empty-dark.png、logged-in-29-work-empty-dark.png |
| 2 | 全部 | 复刻图标栏深色 #1e1e1e；真实 #161616（47 张深色图 5 点一致） | logged-in-30-codex-empty-dark.png |
| 3 | Codex 空状态 / 线程 | 复刻作曲器深色 #303030（`--color-surface-elevated` 回退值）；真实 #363636（VM 与 47 张深色图一致）。`--app-color-background-elevated-primary-opaque` 在复刻 token 表里未定义，补实测深色值 #363636，浅色仍 #ffffff | vm_codex_empty_dark.png、logged-in-30-codex-empty-dark.png |
| 4 | 命令面板 | 复刻面板通体 #303030、无选中行；真实面板 #171717、搜索条 #131313、打开时首行“New chat”选中 #282828 | vm_command_palette_codex_dark.png |
| 5 | Codex 空状态 / 线程 | 复刻用量横幅深色 #303030；真实 #353535（47 张深色图 4 点一致） | logged-in-30-codex-empty-dark.png |
| 6 | Codex 空状态 | 复刻“This computer / 项目”行深色 #303030、pill #212121 各自成块；真实是通体 #282828 的一条灰条，pill 与条同色、无分界 | logged-in-30-codex-empty-dark.png |
| 7 | 模型选择器 | 复刻浮层深色约 #212121（半透明 `--surface-elevated`）；真实模型列表 #2b2b2b、强度面板主体 #2d2d2d（顶部另有约 18px 的 #171717 带，子细节，见下） | vm_model_picker_models_dark.png、vm_model_picker_effort_dark.png |
| 8 | 强度滑杆 | 复刻滑杆手柄深色 #212121、轨道余段 #303030、无档位点；真实手柄白色、轨道 #404040、轨道上有 3 个 #6f6f6f 档位点（4 档位置 0/33/67/100%，与复刻 Low/Medium/High/Max 四档一致） | vm_model_picker_effort_dark.png |
| 9 | 设置外观页 | 复刻深色缩略图 #181818；真实 #0d0d0d（System 缩略图的深色半边仍是 #181818，已核对） | vm_settings_appearance_dark.png |
| 10 | 设置外观页 | 复刻（属性强制深色时）Background 显示 #FFFFFF、Foreground #1A1C1F、选中 System；这是截图方法问题——代码本已按主题切换值；真实点深色缩略图后 Background #181818、Foreground #FFFFFF、选中 Dark。复刻无需改代码，已用真实切换重截验证 | vm_settings_appearance_dark.png、r10_dark_settings_appearance_real.png |

修的内容：
- 主画布（`body`、`#centre`）改用
  `--app-color-background-surface`，深色 #212121 → #181818；
  浅色仍 #ffffff。
- 图标栏 `--rail` 深色 #1e1e1e → #161616（浅色仍 #f5f5f5）。
- 定义 `--app-color-background-elevated-primary-opaque`（浅
  #ffffff / 深 #363636），作曲器深色 #303030 → #363636。
- 命令面板：面板深色 #303030 → #171717、搜索条深色 #131313、
  选中行深色 #282828（浅色不变）；面板打开时默认选中首行，
  支持上下键移动、回车执行、悬停跟随选中（此前无选中态，浅
  深都有）。
- 用量横幅深色 #303030 → #353535；“此计算机 / 项目”行深色
  #303030 → #282828、chip 与条同色融合。
- Codex 模型浮层：模型列表深色 #2b2b2b、强度面板深色 #2d2d2d
  （按 level 区分 class，浅色仍半透明）。
- 强度滑杆：手柄改白色（浅深同色）、轨道余段深色 #404040、
  加 4 个档位点（深色 #6f6f6f，浅色透明不可见）。
- 深色缩略图 #181818 → #0d0d0d（仅 Dark 卡；System 深色半边
  仍 #181818）。
- Getting started 卡深色 #212121 → #171717（仅 CSS；该账号侧
  边栏无此卡，见下）。
- 强度面板顶部的 #171717 带（2026-12-07 查明，非面板元素）：
  它是横幅卡片的投影——真实默认横幅（MM0V，
  `ref/webview/webview/assets/async/992878.a005cf454b.js`）带
  `shadow-[0_0_2px_0_rgb(0_0_0/5%),0_4px_6px_0_rgb(0_0_0/2%)]`；
  在 #181818 画布上 2% 投影复合为 #171717，卡片下方约 6px
  （`vm_model_picker_effort_dark.png` y 651-656，横幅宽度；其
  余约 10px 间隙是画布 #181818，合计约 18px）。同一横幅在三张
  VM 深色实拍里位置、颜色一致，无横幅的图里没有，确系横幅投
  影、与强度面板无关；#171717 本身不是 token（`tokens.json`
  无此值）。复刻 `.usage-banner` 已补上同一投影，重截
  `r10_dark_1440_model_picker_effort_fix.png` 核实：横幅上下
  各出现 #171717（顶部 y=575、底部 y=668-673），与实拍一致。

验证：
- `bun run build:web` 通过（JS 386.88 kB，CSS 78.38 kB）；
  `bun run test` 5/5；`scripts/check-i18n.ts` en/zh-CN 各 479，
  相等；`go vet ./...` + `go build -o codex-ui .` 通过；`dist/`
  静态 serve 各路径 200；源码无 `fetch(`/`XMLHttpRequest`/
  `WebSocket`、无外部 http 链接、无 emoji（✓/✦/➜ 为界面既有
  符号，非 emoji）；干净克隆构建通过（/tmp/r10-clean，99 包，
  产物 hash 与主构建一致）。
- 改后重截复核（1280×800 + 1440×900）：画布 #181818、图标栏
  #161616、作曲器 #363636、横幅 #353535、上下文栏 #282828、
  面板 #171717/选中 #282828/搜索 #131313、模型列表 #2b2b2b、
  强度面板 #2d2d2d/白手柄/档位点、深色缩略图 #0d0d0d、设置页
  内容 #181818，全部与实拍一致；浅色回归：画布 #ffffff、面板
  #ffffff、选中行 #ececec，与改前一致。
- 两个预览已更新：`codex-ui-preview.html`（465,312 字节，2 次
  `localStorage`）、`codex-ui-preview-widget.html`（465,308 字
  节，0 次 `localStorage`）。

第十轮后续（2026-12-07，强度面板多余的 "‹ Effort" 顶栏）：
复刻强度面板顶部多了一行 "‹ Effort"（返回键 + `picker.effort`
文案），真实面板没有：Mac `mac_model_picker_effort.jpg` 与 VM
`vm_model_picker_effort_dark.png` 顶部都是 ✦ + 档位 + 重置，然
后才是 "{模型} ›" 与滑杆。改前复刻
`r10_dark_1440_model_picker_effort_fix.png` 里这行多占 28px
（实测 `.model-list-head` 高 28px），面板顶沿 654.5 压住了横
幅投影。修法只动两处：`ModelPicker.tsx` 的 `level === "effort"`
分支删掉该顶栏（`EffortSliderPanel` 本体不动；模型列表那级
的 "‹ Select model" 顶栏经 `mac_model_picker_models.jpg` 核
实，未改动）；`.effort-pop-in` 上 padding 6px → 1px——
只删顶栏时档位字顶距面板顶沿约 19.5px，实拍约 15px（VM：面
板顶 y667、"Light" 字顶 y681），1px 时复刻为 14.5px。
改后实测（`qa/shot.mjs`，1440×900，深色）：浮层 140.5px →
107.5px（矮 33px：顶栏 28px + 上 padding 5px；先前 "约 10px"
的估计不对，顶栏实测就是 28px）、顶沿 654.5 → 687.5，横幅投
影 #171717（y668-673）不再被盖住，其下留出约 14px 画布间隙，
与实拍一致；新图
`qa/round10-dark/r10_dark_1440_model_picker_effort_noheader.png`
顶部第一行就是 ✦ + High + 重置。回退路径已验：强度面板点
"GPT-6.1 Sol ›" 进模型列表（"‹Select model" 顶栏完好），点
"‹" 回一级菜单（4 项齐全），Esc 与面板外 mousedown 都能关，
无死路。浅色回归同法重截，几何一致（顶沿 687.5、高 107.5、
无顶栏）。验证：`bun run build:web` 通过（JS 386.64 kB，CSS
78.38 kB）；`bun run test` 5/5；`scripts/check-i18n.ts`
en/zh-CN 各 479，相等（`picker.effort` 仍被一级菜单使用，无
孤 key）；`go vet ./...` + `go build -o codex-ui .` 通过；干
净克隆构建通过（/tmp/r10b-clean，99 包，dist hash 与主构建一
致）；两个预览已按上文更新。未核实清单仍共 20 项：这项是拿
实拍核实过的 UI 修正，不是未核实项——它是在第十轮重截复核
时发现的，从未进过 20 项清单与"修不了 / 未修"诚实清单，所
以没有可去掉的条目、总数不变。本轮未 push、未建仓、未动远
端、未动用户 Mac。

修不了 / 未修（诚实清单）：
- Chat 首页深色：VM 里图标栏缺失（侧边栏从 x≈0 开始，
  `View → Toggle navigation panel` 与 Ctrl+Shift+E 均未恢复；
  XSendEvent 合成键触发不了 Electron 菜单快捷键），无分段开
  关、进不了 Chat 首页；47 张里也没有 Chat 首页深色图。复刻
  Chat 首页深色只按 token 与浅色结构校对，未逐视图比对，记
  入未核实清单。
- Chat 线程深色、Codex 线程内 diff 卡/用户气泡/白色 pill 按钮
  （“View changes”“Open as Work doc”）深色：无深色实拍（VM
  无内容线程，47 张无深色线程图），复刻仍为 `light-dark()`
  解析值，记入未核实清单。
- Getting started 卡：CSS 已按实测 #171717 改，但该模拟账号侧
  边栏没有这张卡（只在新账号出现），无截图验证。
- 侧边栏选中 pill 深色 #2b2b2b 与实测 #161616 差 2 级（token
  已验证、无视觉差），未改。
- VM 专属项（见上）不当 bug 修；本轮未 push、未建仓、未动远
  端、未动用户 Mac；VM 应用已关掉。

### 第十一轮：审计驱动修复（2026-12-12）

依据：`~/workspace/ui-trace-auditor/audit-report.md` 与
`audit-summary.json`（73 个元素、16 处不一致、15 项未声明未核验），
逐项对照 26.1123 token 表（`analysis/tokens.json`）、拆解指南、
本 README 各轮记录与 Mac/VM 实拍后处理。审计把 token 字面链直接当
运行时渲染值的地方不照改——实拍与字面链冲突时以实拍为准，运行时
映射记入未核实清单。本轮未 push、未动用户 Mac。

已修（审计成立）：
- 终端表面/前景/光标改用 `--color-codex-terminal-background`
  （`--app-color-background-surface`，#ffffff/#181818）与
  `--color-codex-terminal-foreground`（#1a1c1f/#dfdfdf），去掉
  写死的黑底 #0d0d0d / #c9c9c4；ANSI 配色仍未核实（清单第 5 项）。
- 遮罩 `--scrim` 改为 `--color-dialog-overlay: #0002`（两主题同为
  黑色约 13.3%），去掉浅 10% 黑 / 深 10% 白的自创值。
- 通知页按 logged-in-16：ChatGPT notifications 下 Codex、dots
  两行显示 Push 为值，删掉多余的 Push 开关行；通知声音 Default
  与 Push 走 i18n。
- 快捷键分类 pill 真正过滤表格；无已记录快捷键的分类显示空态
  文案。分类名已核实（logged-in-21），7 条已记录快捷键的分类
  归属为复刻 mock，记入未核实清单第 22 项。
- 设置行高改为 `--height-token-settings-row`（4rem = 64px）；
  侧边栏头高改为 `--height-toolbar`（46px，
  `--sidebar-navigation-header-height` 同值）。
- Chat 胶囊纵向 padding 6px → 4px，高度由第七轮实测 47px 降到
  实测 43px，落入实拍约 40–44px 区间；精确值仍为近似。
- Diff 详情头与线程内汇总对齐：vk-report 显示 21 个文件
  （+831 −44），只列已记录的 3 个文件名，其余 18 个注明名称
  未记录，不再显示“3 个文件已更改”。
- 装饰蓝别名 `--blue` 改为 `--color-blue`（blue-400 #0285ff），
  无 color-mix 回退值同步。
- 选中 pill 深色 #2b2b2b → 第十轮实测 #161616（浅色 #ececec
  实拍不变）；头像菜单与大头像圆的亮蓝 #3a83f7 改为与图标栏
  头像一致的灰色（精确色值未核实，清单第 23 项）。
- 中文界面硬编码英文走 i18n：外观页 Blue / System、通知页
  Push / Default、状态栏 Space & tools / Settings / Chat / Work
  / Local / Full access 与配额文案；i18n en/zh-CN 各 479 → 485，
  key 集一致（纯文本解析核对）。
- 状态栏重置时间 6:31 PM → 22:54，与 Codex/Work 共享用量横幅
  一致（Work 空状态横幅的 6:31 PM 是另一张实拍的 mock 状态，
  保留原样）。
- `<html>` 补 `data-codex-window-type="electron"`，使已定义的
  桌面字号覆盖（xs 12px / sm 13px / 字重 430）真正生效。
- Getting started 卡深色 #171717 的 CSS 注释由“实测”更正为
  未核实（该账号侧边栏无此卡、无截图验证，清单第 20 项）；
  右侧面板宽 400px（响应式 320px）抽为 `--right-panel-width`
  并标注未核实（清单第 21 项）。

审计说错 / 不照改（附证据）：
- 用户气泡：`--color-background-user-message` 与
  `--color-text-user-message` 字面链同为 `--color-text`
  （#282828/#dcdcdc），照改会底字同色；Mac 线程实拍是浅蓝气泡
  深色字。气泡改用 `--app-color-background-accent-active`
  （#e5f3ff/#00284d）贴合实拍色相，精确运行时 token 映射未
  核实（清单第 23 项）。
- 选中 pill 的 token 链 `--color-background-activity-rail-selected:
  var(--color-text)` 与浅色 #ececec、深色实测 #161616 均冲突，
  不照字面链改（深色实测值已按上条修）。
- Chat/Work 分段开关：token 链浅色为轨道 #f9f9f9、选中
  #ededed（选中比轨道深），Mac 首页实拍为灰轨道白选中段，
  方向相反；保留实拍映射，运行时 token 映射未核实
  （清单第 23 项）。
- 主按钮文字：`--color-text-on-accent: var(--black)` 对应强调
  表面；复刻主按钮是中性实心填充（#181818/#f3f3f3），文字
  必须反白/反黑，现有 `--on-accent` 正确，不改。
- 设置子页数：第六轮“27 子页”是旧计数；第九轮 Mac 导航为
  5 组 30 个入口（个人资料与账户为两个入口、同一页体），
  不删已核实页面去凑 27；源码注释已更正。
- 头像 token 家族（gray #212121 / blue #013566）与 Mac 实拍的
  灰绿头像不符，不套用到账号头像；只修掉菜单的亮蓝不一致。
- 设置控件默认值：无完整状态记录，不编造新默认值；已核实页
  （常规/语音/配置/外观）保留实拍值，其余 mock 默认值记入
  未核实清单第 22 项。

未核实清单变化：20 → 23 项。新增第 21 项（右侧面板宽）、
第 22 项（设置默认值与快捷键分类归属）、第 23 项（气泡/分段
开关/账号头像的运行时色值映射）；第 5 项收窄为仅 ANSI 配色，
第 20 项补入 Getting started 卡深色。

验证（2026-12-12 用户批准后补跑，全部通过）：
`bun run build:web`（tsc + vite，47 modules）、`bun run test`
（Menu 测试 5/5）、`bun run scripts/check-i18n.ts`（en/zh-CN
各 485，key 集一致）、`go vet ./...`、`go build`（Go 1.27.4）
通过；grep 确认前端源码无 `fetch(`/`XMLHttpRequest`/
`WebSocket`/外链。两个预览用 `python3 gen_preview.py` 重新
生成（widget 版 localStorage 0 次）。截图自查 19 张存
`qa/round11/`（1440×900 与 1280×800、深浅两色，覆盖设置
常规/通知/快捷键、Codex 空状态/线程/Diff/终端、Chat 首页/
线程），逐张看过：侧边栏头实测 46px、设置行 64px（带描述行
更高）、通知页 Codex/dots 显示 Push 为值且无多余 Push 行、
快捷键 All 显示 7 条、Chat 过滤剩 2 条、Coding/Voice 显示
空态、Chat 胶囊实测 43px、用户气泡浅蓝/深蓝可读、终端表面
浅色白/深色 #181818、Diff 头 21 files changed 与线程卡
+831 −44 一致；各视图 scrollHeight = innerHeight，无溢出
或布局破损。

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

未核实清单（指南第 16 节 12 项，第六轮后剩 10 项，第八轮新增 7 项，
第九轮核实 6 项、新增 10 项，共 21 项；2026-12-06 拆解复核查明
原第 13 项（横幅中英文翻转）机制，已去掉，共 20 项；第十轮
核实 1 项（原第 16 项深色新鲜实拍）、新增 1 项（Chat 首页/线
程深色），仍共 20 项；第十一轮审计后新增 3 项（右侧面板宽、
设置默认值与快捷键分类归属、运行时色值映射），现共 23 项，
一律未写进正式 token 表，也不在本仓库的界面里当事实呈现）：
1. 图标栏 CSS 宽度（JS 运行时计算；截图分隔线在 x=96 设备像素，
   但缩放比未知；前端保持 64px 近似值）。
2. 线程内容默认宽度（`:root` 为 `none`；前端沿用 48rem 内容列，
   未声称是实测值）。
3. Composer 在桌面缩放下的渲染圆角（基准 4xl/单行 22px 已写入，
   ×1.25 渲染值未量）。
4. 深色主题运行时覆盖值（只给了样式表 `:root` 默认值；第十轮已
   实测主画布 #181818、作曲器 #363636、命令面板 #171717 等主要
   运行时值，见第十轮；其余覆盖值仍只给了 `:root` 默认值）。
5. 语法高亮与终端 ANSI 配色（主样式表无 `--ansi-*` 定义；
   终端表面/前景已按 `--color-codex-terminal-*` token 核实，
   第十一轮）。
6. 图标组件精确数量（资产目录 2,700 个 SVG 已数过，独立组件未逐个清点）。
7. macOS 专属实测值（红绿灯、vibrancy、SF Pro 渲染；本机无 macOS）。
8. 登录后各页几何尺寸（有内容线程页、diff 卡、终端、评审/PR 面板、
   权限弹窗；需真实跑任务，未拍到）。空状态、设置页、模型选择器、
   命令面板、定时任务页、头像/更多菜单已由 2026-12-05 第二轮实拍
   （47 张）核实；Codex 模型选择器变体列表、空状态（额度用完时）
   与线程内容结构已由 2026-12-05 Mac 现场对比核实（第八轮），
   不在此项内。
9. 侧边栏在 Linux 下的半透明/模糊行为（未测量合成器输出）。
10. 深色模式各 token 的屏幕实测值（第十轮已实测主画布 #181818、
    图标栏 #161616、作曲器 #363636、命令面板 #171717/选中
    #282828/搜索 #131313、用量横幅 #353535、上下文栏 #282828、
    模型浮层 #2b2b2b/强度面板 #2d2d2d、滑杆轨道 #404040/档位点
    #6f6f6f/白手柄、深色缩略图 #0d0d0d、设置页内容 #181818；
    线程内卡片、用户气泡、diff 卡、右侧面板、白色 pill 按钮等
    仍无深色实拍，仍为 `light-dark()` 解析值，见新第 20 项）。
11. （第九轮）强度滑杆的精确档位与重置目标——Mac 证实是连续滑杆
    不是档位列表；第十轮 VM 深色实拍确认 4 档（轨道 3 个 #6f6f6f
    档位点在 0/33/67/100%），复刻四档吸附与之一致；重置目标仍
    未验证（重置按钮未点）。
12. （第九轮）启用快速模式的实际行为——只看到入口，未点击（避免
    改用户设置），未验证。
13. （第九轮）“!” rail 按钮的功能——Mac 侧边栏底部头像上方的
    "!"，未点击，未核实；复刻为模拟提示。
14. （第九轮）mlms 空状态项目行的 "…" pill 与侧边栏“展开显示”
    链接——Mac 有，触发内容未点开；复刻 "…" 只做展示、“展开
    显示”未实现。
15. （第九轮）Work 代码型线程——Mac 的“你好”是第二种 Work 线程
    （代码工作 + “更改”面板）；复刻 WorkView 仍为研究报告型线
    程，未重建。
16. （第九轮）其余设置子页——家长控制、受信任联系人、使用情况
    和计费、购买礼品卡、通知、个性化、迷你界面和智能伙伴、键盘
    快捷键、导入、已归档的聊天、设备存储、数据管理、插件、密码、
    电脑操控、应用快照、浏览器及集成组后半部分未在 Mac 上逐页
    核实；导航在“浏览器”之后的部分未拍到，集成组后半的归属未
    核实。
17. （第九轮）设置页各行副文案——Mac 实拍只确认了行标题与值，
    副文案多为复刻拟写。
18. （第九轮）Chat 线程输入框占位“随便问点什么…”——Mac 线程实拍
    未单独确认（首页“询问 ChatGPT”已核实）。
19. （第九轮）命令面板“用户”tab 的内容与“文本”tab 的筛选行为——
    Mac 上未验证（无用户数据）；复刻“用户”tab 为空态、“文本”
    tab 显示聊天线程。
20. （第十轮）Chat 首页深色、Chat/Codex 线程内卡片、用户气泡、
    diff 卡、右侧面板与白色 pill 按钮（“View changes”“Open as
    Work doc”）的深色实测值——VM 无内容线程、47 张无深色线程
    图，仍为 `light-dark()` 解析值；Chat 首页深色因 VM 图标栏
    缺失未能逐视图比对。Getting started 卡深色 #171717 同属
    此项：该账号侧边栏无此卡，无截图验证（第十一轮更正注释）。
21. （第十一轮）右侧面板宽度 400px（响应式 320px）——无 token
    或截图测量，沿用旧值并在 CSS 中标注未核实。
22. （第十一轮）设置控件默认值与快捷键分类归属——常规/语音/
    配置/外观页的值有 Mac/指南依据；通知页桌面开关、Git 页
    选择器等初始状态无状态记录，为 mock 默认值。快捷键分类名
    已核实（logged-in-21），7 条已记录快捷键的分类归属与各
    分类完整列表未记录，为 mock 归属。
23. （第十一轮）用户气泡、Chat/Work 分段开关与账号头像的
    运行时色值映射——token 字面链与 Mac 实拍冲突（气泡字面链
    底字同色、分段开关选中比轨道深、头像 token 家族与实拍
    灰绿不符）；复刻按实拍色相取值，精确 token 映射与头像
    精确色值未核实。

已从清单去掉（第九轮，2026-12-05 Mac 现场对比核实）：
- 原第 11 项“强度”子菜单：真实是滑杆面板（✦ + 档位 + 重置、
  “{模型} ›”、蓝色填充滑杆），不是档位列表。
- 原第 12 项模型列表尾部：列表止于 GPT-5.6 Luna，其下无内容。
- 原第 13 项 Chat 首页、Chat 线程、命令面板、设置页、头像菜单、
  更多菜单的 Mac 现场实拍：22 张 Mac 截图已补齐（见第九轮）。
- 原第 14 项线程右侧“输出内容”面板：Mac 线程显示单面板输出
  布局（Codex“输出内容”/Chat“更改”），已按 Mac 重做；触发条
  件为“打开的线程”，由两张 Mac 线程实拍确认。
- 原第 16 项“…”更多菜单与分享弹窗：Codex 线程“…”菜单 9 项
  与分享弹窗内容已按 Mac 实拍重做。
- 原第 17 项上下文压缩提示与“你已达到使用上限”行文案：Mac
  线程实拍确认中文原文（“上下文已自动压缩”“你已达到使用上
  限。升级套餐或充值额度以继续，或在 22:54后重试。”）；快速
  模式行为仍未核实，见新第 12 项。
- 原第 13 项用量横幅中英文翻转（2026-12-06 拆解复核查明）：
  文案按 key 索引（`codex.pages.automations.usageLimit`、
  `localConversation.usageLimit.*`），中文在 `zh-CN.keys.*`
  语言包里，英文是 JS 内嵌源文案（无 en 语言包）；语言包异
  步 fetch + gzip 解压加载，加载完成前先显示英文、加载后翻
  中文，横幅随用量刷新重渲染所以来回翻。这是应用本身的加
  载竞态，复刻保持中文横幅（沉稳态）是正确的，无需改代码。

已从清单去掉（第十轮，2026-12-07 VM 深色实拍核实）：
- 原第 16 项深色模式新鲜实拍：VM 深色实拍 8 张已补齐
  （`qa/round10-dark/vm_*.png`），主画布 #181818、命令面板
  #171717 等 10 项差异已修（见第十轮差异表）；Chat 首页与线
  程深色仍无实拍，见新第 20 项。

已从清单去掉（第八轮，2026-12-05 Mac 现场对比核实）：
- Codex 模型选择器变体列表：Default（推荐模型集）+ GPT-6.2
  Sol、GPT-6.2 Astra、GPT-6.1 Terra、GPT-6.1 Sol、GPT-6
  Astra、GPT-6 Sol、GPT-6 Luna、GPT-5.6 Luna；Mac 上 GPT-6.1
  Sol 被选中，全新 VM 账号上 Default 被选中、输入框显示
  "GPT-6.2 Sol Light"。第六轮“Codex 默认 GPT-6.2 Sol Light”
  的说法改为：模拟账号按 Mac 当前状态，空状态默认 GPT-6.1
  Sol 高、线程按线程模型（vk-report 为 GPT-6.2 Sol 高）。
- Codex 空状态（额度用完时）有用量横幅与“此计算机 / 项目”行；
  标题为项目相关；占位“随心输入”；权限控制在输入框内左下角。
- Codex 线程顶栏无仓库下拉/分段控件/状态 pill/面包屑；线程
  内有上下文压缩提示、用量上限行与行内 diff 汇总卡；命令面板
  有 7 个 tab 与 "Your dot" 区。

已从清单去掉（第六轮，2026-12-05 第二轮实拍核实）：
- 原第 5 项“GPT-6.2 Astra/Sol”“GPT-6.1”显示名：模型选择器实拍
  （logged-in-07b）列出 GPT-6.2 / GPT-6 / GPT-5.6；Codex 默认
  “GPT-6.2 Sol Light”、Work 默认 “GPT-6.1 Sol Light”
  （logged-in-03/30/08/29）。注意“GPT-6.2 Astra”全名从未在实拍
  UI 里出现，本仓库不用它。
- 原第 6 项 GPT-5.6 在 UI 里是否可用：选择器里有 GPT-5.6，标注
  “Leaving on December 23”——可用但 12 月 23 日下线，“已退役”是错的。

## 依据

复刻依据是 `~/workspace/research_notes/codex-desktop-deep-dive-20261204-1308/report.md`
（Codex 桌面版深度研究：26 项功能、快捷键、三层架构、沙箱模型）与已交付的
《Codex 桌面版 1:1 复刻技术文档》。2026-12-04 第四轮起，左侧结构的最新
依据改为用户真实截图 `workspace/user/media_library/image/image.png`；
codex-design.beacon.host（26.901，旧构建）只作旧版样式参考，不再是最新
依据。第五轮起，token 的最新依据是 26.1123 实测拆解（见上文“来源与
未核实清单”），左侧结构的最新依据是用户真实截图
`workspace/user/media_library/image/image.png`。第六轮起，界面里的
模型名改用 2026-12-05 登录后实拍证实的显示名（GPT-6.2 / GPT-6 /
GPT-5.6，Codex 默认 GPT-6.2 Sol Light，Work 默认 GPT-6.1 Sol Light），
不再用第五轮的包内 slug；空状态、设置页、命令面板、定时任务页、
头像/更多菜单以 47 张登录后实拍为准（见第六轮清单）。第八轮起，
Codex 模型选择器、空状态（额度用完时）与线程内容结构的最新依据
是 2026-12-05 的 Mac 现场对比（`qa/round8-mac/`，见第八轮），
命令面板的最新依据补上 VM 现场实拍 `qa/round7-live/`。第九轮起，
Chat 首页/线程、命令面板两模式、设置页（常规/语音/配置/账户/
外观）、头像/探索菜单、线程“…”菜单、分享弹窗、右侧输出面板、
侧边栏结构的最新依据是 2026-12-05 的 Mac 现场对比
（`qa/round9-mac/`，22 张，见第九轮）。第十轮起，深色模式
的最新依据是 2026-12-07 的 VM 深色实拍
（`qa/round10-dark/vm_*.png`，8 张）与 47 张深色图（见第十
轮）。线程、文件、diff、终端输出均为虚构的假数据（vk-report
线程的 diff 汇总除外，其文件名与数量取自 Mac 实拍）。

## 明确不做的事

- 不接 app-server、Responses API、OpenAI / ChatGPT 后端、MCP 或任何网络服务。
- 不实现 agent 循环、沙箱执行、文件读写、登录或计费——按钮和面板都只是界面，
  点了不会真的执行任何操作。
- 不对外公开分享。
