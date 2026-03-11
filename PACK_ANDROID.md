# 生成安卓安装包（APK）

目标：把当前 `app` 做成可直接安装到手机的安装包。

## 方案

使用 `Capacitor` 包装当前 H5 页面为 Android App。

## 一次性准备

1. 安装 Node.js（建议 20+）
2. 安装 Android Studio（含 Android SDK）
3. 配置环境变量 `ANDROID_HOME`

## 打包步骤

在 `app` 目录执行：

```powershell
npm init -y
npm i @capacitor/core @capacitor/cli
npx cap init study.clock.app "学习奖励时钟" --web-dir .
npx cap add android
npx cap copy android
npx cap open android
```

然后在 Android Studio 里：

1. 等待 Gradle 同步完成
2. 菜单 `Build > Build Bundle(s) / APK(s) > Build APK(s)`
3. 在输出目录拿到 `app-release.apk` 或 `app-debug.apk`

## 安装到手机

1. 把 APK 传到安卓手机
2. 手机允许“安装未知来源应用”
3. 点击 APK 安装

## 说明

- 当前项目是纯前端静态页，直接作为 `web-dir` 使用即可。
- 如果后续改成前端构建项目（如 Vite），把 `web-dir` 改成构建输出目录（例如 `dist`）。
