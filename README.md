# 简账

面向日常生活费记录的极简本地单机安卓记账 App。

## 核心特点

- **纯本地离线**：所有账单数据实时保存在手机本地（安卓端同时写入系统原生 `SharedPreferences` 与 `localStorage` 双重持久化），无需注册登录，关机断网数据稳稳保留。
- **启动即记**：打开 App 直接进入最新账单，底部常驻「用处 + 金额 + 添加」快捷输入栏。
- **手动分账单**：自由新建账单（名称默认空白手填），旧账单随时可点开补记或修改。
- **清晰无干扰**：消费明细极简无时间戳、按添加顺序排列；支持两位小数与负数冲抵（如 AA 退款），内部以整数分计算避免浮点误差。
- **暖白纸感极简风**：金额等宽对齐，自动跟随系统切换浅色与护眼深色模式。

## 本地预览与开发

```bash
npm install
npm run dev
```

手机与电脑在同一局域网时，用手机浏览器打开终端输出的 `Network` 地址即可直接体验，也可通过浏览器菜单「添加到主屏幕」离线使用。

## 运行测试与构建

```bash
npm test
npm run build
```

## 生成安卓 `.apk` 安装包

### 方式一：GitHub Actions 云端一键打包（无需本机安装 Android Studio）

1. 将本项目推送到 GitHub 仓库（`main` 或 `master` 分支）。
2. 打开仓库的 **Actions** -> **Build Android APK**（支持推送自动触发或手动点击 **Run workflow**）。
3. 构建完成后，在产物（Artifacts）中下载 `jianzhang-debug-apk`，解压即可得到 `app-debug.apk` 安装到安卓手机。

### 方式二：本机 Android Studio / Gradle 构建

确保本机已安装 JDK 17 与 Android SDK，执行：

```bash
npm run cap:sync
cd android
./gradlew assembleDebug
```

生成的安装包位于 `android/app/build/outputs/apk/debug/app-debug.apk`。
