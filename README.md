# 薪水计算器

面向 iPhone 的多人排班与工资记录 PWA。每位阿姨拥有独立的月薪、基准天数、排班和保存记录。

## 功能

- 多阿姨档案：可新增、切换和删除，每位阿姨单独设置月薪与基准天数。
- 私人访问码：账本使用 PBKDF2 派生密钥并通过 AES-GCM 加密保存；同一台设备也可以创建多个互相隔离的访问码。
- 首次启动为空账本：解锁后先创建自己的阿姨，不预置他人数据。
- 旧 draft 的未加密数据和旧访问码账本不会自动导入新版本。
- 每日排班：点击日期切换上班、半天或休息，自动计算工资。
- 自定义结算周期：可任选开始和结束日期，支持跨月汇总工资。
- 固定保存：点击“保存记录”后，当月已过去的日期会锁定，之后可继续记录并再次保存。
- 可逆锁定：如果发现之前录错，可以点击“解锁修改”，修正后再次保存重新锁定。
- 长期使用：支持 2000 至 2100 年，可跨年跳转月份。
- 节假日同步：导航到新年度时自动读取通知镜像并缓存，国务院原文链接会随数据展示；离线时使用已缓存数据或法定日期兜底。
- 长图下载：生成当前阿姨的整月工资长图，可下载或通过 iPhone 分享面板保存到相册。
- 本地存储：加密账本保存在每位访问者自己的浏览器 `localStorage`，不上传服务器，不同手机之间不会共享。

## 本地运行

```bash
cd salary-calculator
python3 -m http.server 4173
```

打开 `http://localhost:4173`。在 iPhone Safari 中打开后，可通过“共享 -> 添加到主屏幕”作为独立应用使用。

## iOS / Android APP

原生工程位于 `ios/` 和 `android/`，使用 Capacitor 5 打包，应用 ID 为
`com.mutou888.salarycalculator`。

- Android 工程可以生成可直接安装的 APK，也可以改为签名 AAB 上传 Google Play。
- iOS 工程可以打开 `ios/App/App.xcworkspace`，配置 Apple Developer Team 后归档上传 TestFlight / App Store。
- 原生 APP 中的工资长图会调用系统分享面板保存到相册或发送给阿姨。

Android 0.2.1 测试 APK：
https://github.com/Mutou888/salary-calculator-draft/releases/download/v0.2.1/salary-calculator-android-0.2.1.apk

完整构建说明见 [NATIVE_BUILD.md](./NATIVE_BUILD.md)。

## 测试

```bash
node --test salary-calculator/tests/*.test.mjs
```

## 计薪规则

- 日薪：每位阿姨的月薪基准 ÷ 基准天数。
- 普通上班：1 倍日薪。
- 普通休息：不计薪。
- 普通半天：0.5 倍日薪。
- 法定节假日休息：照常计 1 倍日薪。
- 春节法定假日上班：3 倍日薪。
- 其他法定节假日上班：2 倍日薪。
- 春节法定假日半天：2 倍日薪；其他法定假日半天：1.5 倍日薪。
- 非法定假日的节假日调休、补班和普通上班：1 倍日薪。

2026 年数据依据国务院办公厅公布的放假安排内置：
https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm

其他年份通过 `NateScarlet/holiday-cn` 的国务院通知镜像读取放假日和补班日，并结合法定节日规则、农历转换和节气日期确定 2 倍或 3 倍日薪。同步后数据会缓存到本机。
