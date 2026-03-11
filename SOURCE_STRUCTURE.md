# 源码结构

```text
juanjuan-app/
├─ README.md
├─ SOURCE_STRUCTURE.md
├─ .gitignore
├─ package.json
├─ package-lock.json
├─ capacitor.config.json
├─ PACK_ANDROID.md
├─ themes/
│  ├─ README.md
│  └─ themes.js
└─ www/
   ├─ index.html
   ├─ script.js
   ├─ styles.css
   ├─ themes/
   │  └─ themes.js
   └─ assets/
      ├─ doraemon-collage.jpg
      ├─ doraemon-sleep.jpg
      └─ doraemon-wave.jpg
```

## 主要文件说明

- `www/index.html`
  页面结构和主要组件入口。

- `www/styles.css`
  所有移动端页面样式、主题色、卡片布局和交互表现。

- `www/script.js`
  计时、奖励计算、记账、长期目标、主题切换和本地存储逻辑。

- `www/themes/themes.js`
  前端实际使用的主题配置。

- `themes/themes.js`
  主题配置源文件和扩展入口。

- `capacitor.config.json`
  Capacitor 应用基础配置。

- `package.json`
  项目依赖与脚本配置。
