# 简账

面向日常生活费记录的极简本地单机安卓记账 App。

## 核心特点

- **纯本地离线**：所有账单数据实时保存在手机本地（安卓端同时写入系统原生 `SharedPreferences` 与 `localStorage` 双重持久化），无需注册登录，关机断网数据稳稳保留。
- **启动即记**：打开 App 直接进入最新账单，底部常驻「用处 + 金额 + 添加」快捷输入栏。
- **手动分账单**：自由新建账单（名称默认空白手填），旧账单随时可点开补记或修改。
- **清晰无干扰**：消费明细极简无时间戳、按添加顺序排列；支持两位小数与负数冲抵（如 AA 退款），内部以整数分计算避免浮点误差。
- **暖白纸感极简风**：金额等宽对齐，自动跟随系统切换浅色与护眼深色模式。

## 苹果 iPhone 使用方法（离线桌面 App，永不过期）

1. 用 iPhone 自带 **Safari** 浏览器打开线上地址：`https://yyyyjian.github.io/jianzhang-ledger/`
2. 点击底部中间的 **分享按钮**（方框向上箭头） -> 选择 **「添加到主屏幕」** -> 点右上角 **「添加」**。
3. 之后直接从手机桌面点开「简账」图标即可全屏使用：**完全离线可用、无浏览器地址栏、关机重启数据稳稳保留**（本地 `localStorage` + `IndexedDB` 双重保存，且没有自签 `.ipa` 的 7 天过期限制）。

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

### 方式一：GitHub Actions 云端一键打包与自动发版（无需本机安装 Android Studio）

1. 将本项目推送到 GitHub 仓库（`main` 或 `master` 分支）后，Actions 会自动编译并生成构建产物。
2. 如需直接发布到 GitHub **Releases** 供手机直接点击下载，只需打一个版本标签并推送：
   ```bash
   git tag v1.0.1
   git push origin v1.0.1
   ```
   工作流会自动编译并把 `jianzhang-v1.0.1.apk` 挂载到对应 Release 页面。

### 方式二：本机 Android Studio / Gradle 构建

确保本机已安装 JDK 17 与 Android SDK，执行：

```bash
npm run cap:sync
cd android
./gradlew assembleDebug
```

生成的安装包位于 `android/app/build/outputs/apk/debug/app-debug.apk`。
