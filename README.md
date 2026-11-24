# 夜班便利店：七夜

一个离线单人像素游戏：白天经营便利店，晚上取证与潜行。包含七夜主线、六位人物、三件关键物品选择和五种结局。

## 游玩

浏览器直接打开 `night_shift_convenience_store.html`。Windows 便携版将作为 GitHub Releases 附件发布，不放入 Git 历史。

- WASD / 方向键：移动
- E：互动；长按 E 取证或撬锁
- Shift：打烊
- Space：诱饵
- J：档案
- Esc / P：暂停与存档

剧情阅读会暂停计时。物证必须安全带出才归档；剧情模式允许七天内缓缴欠款。经典生存保留原版经济挑战。

## 开发

使用 Node.js 22.12 或更高版本。桌面打包面向 Windows x64。

```sh
npm ci
npm run build
npm start
npm run pack
```

`base.html` 是原始游戏基础；`build-game.cjs` 将剧情、场景、人物和界面文件组合为单文件 HTML。修改生成的 HTML 会在下一次构建时被覆盖，请修改对应源文件。

## 文件

- `story-data.js` / `story-engine.js`：剧情和状态
- `visual.js` / `actors.js`：场景、人物和头像
- `visual.css` / `story.css` / `ui.js`：界面
- `main.cjs`：Electron 入口
- `verify.cjs` 等：本地开发测试脚本，原环境路径需按本机调整

已验证剧情状态流、8192种证据与协作组合、第一昼夜键盘实玩，以及 EXE 存档重开；并未人工通关每种结局。截图与测试存档不包含在仓库中。

目前未授予开源许可证；公开仓库不等于授权再分发。Electron 等第三方依赖遵循各自许可证。

## AI 生成内容说明

开发中使用了生成式 AI 工具辅助编写代码与剧情，并经人工校验、修改与实机测试。itch.io 提交页亦有相同说明。
