# 简账

面向大学生日常生活费记录的极简纯本地单机记账应用，支持 **安卓手机（`.apk` 安装包 / PWA）** 与 **苹果 iPhone（Safari 离线桌面 App）**。

## 快速安装与使用

所有账单数据仅保存在各自手机本地，无需注册登录、完全离线可用、关机重启数据稳稳保留，分享给朋友使用也完全互不可见。

### 苹果 iPhone（离线桌面 App，永不过期）

1. 用 iPhone 自带 **Safari** 浏览器打开：https://yyyyjian.github.io/jianzhang-ledger/
   - 若从微信点开，请先点右上角 `...` -> **「在默认浏览器（Safari）中打开」**。
2. 点击底部中间的 **分享按钮**（方框向上箭头） -> 选择 **「添加到主屏幕」** -> 点右上角 **「添加」**。
3. 之后直接从桌面点开「简账」图标即可全屏独立使用：无浏览器地址栏、飞行模式/断网秒开、无自签 `.ipa` 的 7 天过期限制；本地采用 `localStorage` + `IndexedDB` 双重持久化保存。

### 安卓手机（独立 `.apk` 安装包）

- **方式一（推荐）**：直接前往 [GitHub Releases](https://github.com/yyyyjian/jianzhang-ledger/releases) 下载最新 `jianzhang-v*.apk`（如 `v1.0.0`）安装到手机即可。安卓端同时写入系统原生 `SharedPreferences` 与 `localStorage` 双重保存。
- **方式二（免装包）**：也可以直接用手机浏览器打开 https://yyyyjian.github.io/jianzhang-ledger/ 并选择「添加到主屏幕」离线使用。

## 核心特点

- **纯本地离线**：无账号、无云端、无广告，双端均做双重本地持久化，断网与关机重启数据均不丢失。
- **启动即记**：打开直接进入最新账单，底部常驻纯净的「用处 + 金额 + 添加」快捷输入栏，无预设标签干扰。
- **手动分账单**：自由新建账单（名称默认空白手填），旧账单不锁定，随时可点开补记、重命名或二次确认删除。
- **清晰无干扰**：消费明细极简无时间戳、按添加顺序排列；支持两位小数与负数冲抵（内置 `±` 切换按钮适配手机数字键盘），内部以整数“分”运算杜绝浮点误差。
- **暖白纸感极简风**：金额采用等宽字体对齐，自动跟随系统切换浅色与护眼深色模式，适配移动端安全区与软键盘。

## 本地开发与构建

> 给开发者或 AI 协作者：根目录提供 [AGENTS.md](./AGENTS.md) 项目交接说明书，涵盖架构约束、设计规范与双端构建注意事项。

```bash
# 安装依赖
npm install

# 启动本地开发预览（同局域网手机可通过终端输出的 Network 地址访问）
npm run dev

# 运行单元测试与生产构建
npm test
npm run build
```

## 打包发布

- **iPhone / Web 离线版**：推送代码至 `main` 分支后，GitHub Actions（`deploy-pages.yml`）会自动测试构建并更新 GitHub Pages。
- **安卓 `.apk` 云端自动发版**（无需本机安装 Android Studio）：打一个 `v` 开头的版本标签并推送，Actions（`android-apk.yml`）会自动编译并挂载到对应 GitHub Release：
  ```bash
  git tag v1.0.1
  git push origin v1.0.1
  ```
- **本机 Gradle 编译安卓 APK**（需本机已安装 JDK 17 与 Android SDK）：
  ```bash
  npm run cap:sync
  cd android
  ./gradlew assembleDebug
  ```
  产物位于 `android/app/build/outputs/apk/debug/app-debug.apk`。
