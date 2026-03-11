# 卷卷

卷卷是一个移动端优先的学习计时与奖励管理应用，围绕“学习时长 -> 月度奖励 -> 长期目标”设计。

这个目录已经整理成适合上传 GitHub 的精简版本，只保留运行需要的源码、主题配置、图片资源和 Capacitor 基础配置。

## 功能

- 学习计时：开始/停止学习，实时显示本次时长与奖励。
- 日历视图：按月查看每日学习时长与热力分布。
- 顺手记账：在首页快速记录消费。
- 消费明细：查看和删除本月消费记录。
- 月度目标：设置目标学习时长与奖励金额，自动计算本月进度。
- 长期目标：设置梦想金额，按净奖励累计长期进度。
- 主题切换：支持哆啦A梦、日出手账、道具夜空等主题。

## 运行

### 1. 本地网页运行

直接打开 [www/index.html](/f:/Luskyen/compileFile/HeiMa/agent/github-upload/juanjuan-app/www/index.html) 即可。

如果需要本地服务：

```powershell
python -m http.server 8000
```

然后访问 `http://localhost:8000/www/`

### 2. Capacitor Android

先安装依赖：

```powershell
npm install
```

如果你要重新生成 Android 工程：

```powershell
npx cap add android
npx cap copy android
```

已有 Android 打包说明见 [PACK_ANDROID.md](/f:/Luskyen/compileFile/HeiMa/agent/github-upload/juanjuan-app/PACK_ANDROID.md)。

## 目录

源码结构见 [SOURCE_STRUCTURE.md](/f:/Luskyen/compileFile/HeiMa/agent/github-upload/juanjuan-app/SOURCE_STRUCTURE.md)。

## 技术栈

- HTML
- CSS
- JavaScript
- LocalStorage
- Capacitor

## 上传 GitHub 建议

- 直接上传整个 `github-upload/juanjuan-app` 目录
- 不要上传本地 `node_modules`
- Android 工程建议按需重新生成，避免提交构建产物
