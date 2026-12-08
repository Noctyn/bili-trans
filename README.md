<img src="./assets/logo.svg" alt="Bili Trans" width="300" />

为 B 站网页版评论区及楼中楼补上手机 APP 原生的评论翻译功能，直连 B 站官方 gRPC 翻译接口（`bilibili.main.community.reply.v1.Reply/TranslateReply`），**无需扫码登录或额外配置 API Key**。

[![Direct Install](https://img.shields.io/badge/Direct%20Install-%E4%B8%80%E9%94%AE%E5%AE%89%E8%A3%85%E8%84%9A%E6%9C%AC-00aeec?logo=tampermonkey&logoColor=white)](https://raw.githubusercontent.com/Noctyn/bili-trans/main/bili-trans.user.js)
[![Bilibili-Evolved](https://img.shields.io/badge/Bilibili--Evolved-%E5%8E%9F%E7%94%9F%E7%BB%84%E4%BB%B6-ff6699?logo=bilibili&logoColor=white)](https://github.com/Noctyn/Bilibili-Evolved/tree/master/registry/lib/components/utils/comments/comment-translate)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://github.com/Noctyn/bili-trans/blob/main/LICENSE)

---

## 预览

### 翻译前 / 翻译后（APP 原生替换模式）
在主评论与楼中楼的「回复」按钮右侧展示与手机 APP 同款的 `文A` 翻译图标；点击后原地替换为译文，按钮高亮为 `A文`，再次点击可无损切回原文。

![翻译前](./docs/images/translate-before.jpg)

![翻译后](./docs/images/translate-after.jpg)

### 双语对照模式
可在设置面板中切换为「双语对照」模式，同时保留原文并在下方展示带高亮标识的译文区块。

![双语对照模式](./docs/images/bilingual-mode.jpg)

<details>
<summary>设置面板截图</summary>
<p><img src="./docs/images/settings-modal.jpg" alt="Bili Trans 评论翻译设置" /></p>
</details>

---

## 主要特性

- **APP 同款图标与交互**：在评论操作栏「回复」按钮右侧展示官方同款 `文A` 翻译图标；点击后原地替换为译文，按钮高亮为 `A文`，再次点击可无损切回原文。
- **全场景评论覆盖**：支持视频页、动态流、动态详情、专栏 / Opus 页的主评论与楼中楼回复，同时兼容新版 Shadow DOM（`<bili-comments>`）与旧版评论列表。
- **富文本完整保留**：自动保留楼中楼 `回复 @用户名 :` 前缀、B 站 `[表情]` 图片、`@提及` 链接与网页 URL，纯 DOM 节点安全渲染。
- **灵活的设置面板**（油猴菜单 →「打开 Bilibili 评论翻译设置」）：
  - **仅在可翻译评论显示按钮（APP 原生模式）**：默认开启，仅在 B 站标记为 `translation_switch = 2` 的外语/混合语言评论上显示按钮；关闭后可对任意评论显示按钮（例如把中文评论翻译为英文/日文）。
  - **自动翻译外语评论**：可选自动将可翻译外语评论译为目标语言。
  - **显示模式**：支持「替换原文（APP 同款）」与「双语对照」两种展示方式。
  - **目标语言**：支持简体中文 (`zh-CN`)、繁體中文 (`zh-TW`)、English (`en-US`)、日本語 (`ja-JP`)、한국어 (`ko-KR`)。
- **免授权 & 本地缓存**：直连匿名 gRPC 接口，译文按目标语言和评论 ID 缓存在本地油猴存储（默认 7 天 TTL），避免重复请求。
- **Bilibili-Evolved 兼容**：自动适配 [Bilibili-Evolved](https://github.com/Noctyn/Bilibili-Evolved) 夜间模式（`body.dark` / `dark-shadow-dom` 样式覆盖）与自定义主题色（`--theme-color`）；同时在该仓库提供原生组件版本（[`commentTranslate`](https://github.com/Noctyn/Bilibili-Evolved/tree/master/registry/lib/components/utils/comments/comment-translate)）。

---

## 安装与使用

1. 安装浏览器扩展 **Tampermonkey**（Chrome / Edge 需在扩展详情页开启「允许运行用户脚本」）。
2. 直接点击 [bili-trans.user.js](https://raw.githubusercontent.com/Noctyn/bili-trans/main/bili-trans.user.js) 一键安装，或将本地 `bili-trans.user.js` 导入 Tampermonkey。
3. 打开任意 B 站视频、动态或专栏评论区，点击外语评论操作栏中的 `文A` 图标即可翻译；如需双语对照、自动翻译或切换目标语言，点击 Tampermonkey 扩展图标 →「打开 Bilibili 评论翻译设置」。

---

## Bilibili-Evolved 原生组件版

如果你已经在使用 **Bilibili-Evolved**，也可以直接在 Bilibili-Evolved 中安装原生组件版本 `commentTranslate`，无需额外挂载独立油猴脚本，组件样式与设置面板均深度集成：

- **增强分支仓库**：[Noctyn/Bilibili-Evolved](https://github.com/Noctyn/Bilibili-Evolved)（同步包含全站评论区导出 `exportComment` 等增强组件）
- **组件源码与说明**：[registry/lib/components/utils/comments/comment-translate](https://github.com/Noctyn/Bilibili-Evolved/tree/master/registry/lib/components/utils/comments/comment-translate)
- **组件直链导入**：[comment-translate.js](https://raw.githubusercontent.com/Noctyn/Bilibili-Evolved/master/registry/dist/components/utils/comments/comment-translate.js)（在 Bilibili-Evolved「设置 → 组件 → 安装」中粘贴下方链接即可在线导入）：

```text
https://raw.githubusercontent.com/Noctyn/Bilibili-Evolved/master/registry/dist/components/utils/comments/comment-translate.js
```

---

## 本地构建与测试

```bash
npm run build     # 打包 src/ 为 bili-trans.user.js
npm test          # 运行单元测试 (node --test)
npm run test:e2e  # 运行 Patchright 真机 E2E 验证（需 Playwright/Patchright 与 Chrome）
```

---

## 开源协议

[MIT](https://github.com/Noctyn/bili-trans/blob/main/LICENSE)
