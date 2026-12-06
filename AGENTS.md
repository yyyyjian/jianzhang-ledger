# AGENTS.md

## 项目定位
- **「简账」**：面向大学生生活费记录的极简纯本地单机记账应用（支持安卓 `.apk` 与 iPhone 离线 PWA 桌面版）。初版已完成开发、10 项单测与移动端端到端实测验收，已发布 GitHub Release（`v1.0.0`）并部署 GitHub Pages 线上离线版。
- 核心功能：启动直达最新账单、底部常驻「用处 + 金额 + 添加」极速入账、手动新建账单（名称默认空白、旧账单不锁定且可改）、极简无时间戳清单、整数分精确累加（支持两位小数与负数 AA 冲抵）、点击编辑/删除消费、历史账单重命名与二次确认删除。
- 核心技术栈：Vite 6 + React 18 + TypeScript 5.6 + Vitest 2 + Lucide React + Capacitor 6（`@capacitor/android`、`@capacitor/preferences`、`@capacitor/status-bar`、`@capacitor/keyboard`）+ 原生 CSS 变量 + 构建期离线 Service Worker。
- 线上与仓库地址：公开仓库 `https://github.com/yyyyjian/jianzhang-ledger`；iPhone 离线版 `https://yyyyjian.github.io/jianzhang-ledger/`。

## 文件结构
- `index.html`、`src/main.tsx`、`src/App.tsx`：应用入口、视图切换（最新账单 / 历史账单 / 首次空态）、原生与 Web 双存储同步、返回手势监听。
- `src/types.ts`：`Expense`、`Bill`、`PersistedLedger` 数据结构定义。
- `src/utils/money.ts` & `src/utils/money.test.ts`：整数“分”解析、去尾零格式化、求和、正负号切换与输入清洗（6 项单测）。
- `src/store/ledgerStore.ts` & `src/store/ledgerStore.test.ts`：账单与消费 CRUD 纯函数、`localStorage` 序列化读写与损坏容错（4 项单测）。
- `src/store/nativeStorage.ts` & `src/store/webIdbStorage.ts`：安卓原生 `Preferences` 持久化封装与 Web/iPhone `IndexedDB` 镜像备份。
- `src/utils/nativeChrome.ts` & `src/utils/pwa.ts`：Capacitor 状态栏主题联动、Web 端离线 `sw.js` 注册及 iOS `visualViewport` 键盘高度同步。
- `src/components/`：`BillDetailView.tsx`（当前账单页与底部常驻输入栏）、`HistoryView.tsx`（历史账单页）、`EmptyWelcomeView.tsx`（首次空态引导）、`Modals.tsx`（新建/重命名/编辑消费/二次确认删除弹窗）。
- `src/styles/app.css`：全部浅色/深色 CSS 变量与移动端布局样式。
- `public/`：`manifest.webmanifest`、`icon.svg` 及 iOS/PWA 高清 PNG 图标（`apple-touch-icon.png`、`icon-192.png`、`icon-512.png`）。
- `vite.config.ts` & `vitest.config.ts`：Vite 配置（`base: './'` + 构建期自动生成 `dist/sw.js` 离线缓存清单）与独立 Vitest 配置。
- `capacitor.config.ts` & `android/`：Capacitor 安卓原生工程（`appId: com.jianzhang.ledger`，`AndroidManifest.xml` 已配 `windowSoftInputMode="adjustResize"`）。
- `.github/workflows/`：`android-apk.yml`（推送/打 `v*` 标签云端编译 APK 并自动发 Release）与 `deploy-pages.yml`（推送 `main` 自动部署 GitHub Pages）。
- `release/`：本地已下载的 APK 产物（`简账.apk`、`jianzhang-v1.0.0.apk`，已纳入 `.gitignore`）。

## 本地预览
```bash
# 安装依赖（如需）
npm.cmd install

# 启动本地开发预览（支持局域网手机访问）
npm.cmd run dev

# 运行单元测试与生产构建
npm.cmd test
npm.cmd run build

# 同步前端构建产物到安卓原生壳
npx.cmd cap sync android
```
- 默认访问地址：`http://localhost:5173/`（`vite.config.ts` 已开启 `host: true`，同局域网手机可通过 `Network` 地址访问）。
- 环境说明：当前 Windows 本机仅安装 Node.js，未安装本地 JDK / Android SDK；Windows PowerShell 下建议使用 `npm.cmd` / `npx.cmd` 避开 `.ps1` 执行策略限制。安卓 APK 编译与发版依赖 GitHub Actions（`git tag v1.x.x && git push origin v1.x.x`）。

## 视觉设计规范
- **整体风格**：暖白纸感极简风，呈现“电子草稿纸清单”质感，自动通过 `@media (prefers-color-scheme: dark)` 切换护眼暖炭深色模式。
- **色彩与字体**（详见 `src/styles/app.css` 顶部 `:root` 变量）：
  - 浅色：纸面背景 `#faf7f2`、浮层 `#ffffff`、主墨色 `#1f1d1a`、次级文字 `#756e64`、松绿强调色 `#2f5d50`、负数冲抵 `#2a6f5b`、警示红 `#b9382c`、细分割线 `#ebe4d9`。
  - 深色：背景 `#161513`、浮层 `#201e1b`、主文字 `#f2ede6`、强调色 `#4c907c`、负数冲抵 `#6ec2a9`、警示红 `#e46458`。
  - 字体：系统中文无衬线栈；所有金额必须加 `.tabular`（`font-variant-numeric: tabular-nums`）确保等宽对齐；总消费字号 `40px` 突出展示，输入框统一 `16px` 防止移动端自动缩放。
- **布局与交互**：
  - 移动端单栏全屏壳（`max-width: 520px` 居中，高度使用 `var(--app-height, 100dvh)` 兼容 iOS 软键盘，顶部与底部保留 `env(safe-area-inset-*)` 安全区）。
  - 账单明细按添加顺序自上而下排列，新增后自动滚至底部；点按消费弹出底部卡片编辑，删除账单必须弹窗二次确认。

## 代码约定
- **目录与命名**：组件按页面/弹窗拆分在 `src/components/`（PascalCase），纯逻辑与存储封装在 `src/store/` 与 `src/utils/`（camelCase），同目录放置 `*.test.ts` 单测；状态由 `src/App.tsx` 集中管理并通过 `commitBills` 同步落盘。
- **开发约束**：
  - **金额严禁浮点运算**：所有金额以整数“分”（`amountCents`）存储和累加，统一经 `src/utils/money.ts` 解析与去尾零格式化；保留底部金额框内 `±` 切换按钮以适配缺少负号的手机数字键盘。
  - **产品克制边界（未经用户明确要求不得添加）**：不做预算/余额、不做预设消费标签、不显示消费时间戳、不做设置页与导入导出入口；新建账单名称输入框默认必须为空白。
  - **双端路径与存储隔离**：静态资源保持相对路径 `./`（同时兼容 GitHub Pages 子路径与 Capacitor `https://localhost/`）；Service Worker 与 `IndexedDB` 仅在 Web/iOS 端启用，安卓原生壳走 `@capacitor/preferences` + `localStorage`。
- **注意事项**：
  - `vitest.config.ts` 必须与 `vite.config.ts` 分离，避免 `vitest` 内部 Vite 5 与根 Vite 6 插件类型冲突。
  - `android/` 为 Capacitor 6（Gradle 8.2.1 / AGP 8.2.1），CI 与本机构建均需 **Java 17**，勿随意升为 Java 21；修改前端后发版前需确保 `npm run build` 与 `npx.cmd cap sync android` 通过。
