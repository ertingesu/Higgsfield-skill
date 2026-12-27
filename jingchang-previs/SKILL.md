---
name: jingchang-previs
description: 在镜场中把剧本或已有分镜排成可编辑的三维场景，设置逐镜人物、道具与摄影机，查看实际取景并导出带角色识别色的首帧灰模 PNG。用于 Higgsfield 搭景、定镜、局部返修及按镜号交接提示词。
---

# 镜场三维预演

在同一个镜场项目里试拍、看图、调整和定镜。正式输出每镜一张灰模。人物、场景、道具参考图和电影首帧由创作者在外部生成。图像词由 LIRA 写，视频词由 CINEDANCE 写。本技能不调用生成平台。

## 实际操作

以下命令在 Higgsfield 仓库根目录运行。输入、工作稿和交付目录放在对应制作项目。单独做一个机位时可只调用 `inspect` 与 `render`。一份已经可以打开的演示项目见 [停笔](<examples/停笔.json>)。

1. 先读已有可编辑项目、采用的剧本、角色及资产 ID、画幅、对应场景图。续做保留原镜号、资产号、整体布局和已通过的机位。新项目可以从下方命令生成布景起点。脚本只匹配关键词与基础机位，导演必须复核原文和图像。
2. 根据 [项目格式](<references/project.md>) 直接编辑 JSON 副本，或双击 [镜场.html](<studio/镜场.html>) 操作并保存项目。定位置、尺寸、通道与主光依据。用相同观察方向比对已有场景图。未知背面记为设计补全，缺图时标明待核。
3. 用 [分镜导演](<../03_全局分镜/skills/higgsfield-shotlist-director/SKILL.md>) 排戏。让每次剪辑切入对应自己的机位与当时的姿态。按镜配置 `blocking`，每个角色跨场沿用主 ID 的颜色，家具和道具保持灰色。
4. 先渲染小图，**实际打开 PNG 看图**。检查角色、手别、触点、视线、遮挡、门窗及前后镜动作进度。够不到就调站位，看不见就调机位。重新渲染用新目录，保留正确旧版。姿态表达不足时说清限制，不能用站姿冒充特写。
5. 定稿用成片画幅和约定尺寸。核对每镜恰好一张灰模。只改镜长时沿用原图，重算视频时间。导出清单、试拍、项目 JSON 留作内部工作资料。

```sh
node scripts/v3.mjs init 剧本.txt 项目.json --aspect 16:9
node scripts/v3.mjs inspect 项目.json
node scripts/v3.mjs render 项目.json 试拍 --shot C01/01 --size 640
node scripts/v3.mjs render 项目.json 首帧灰模 --size 1920
```

单镜参数按 inspect 输出的场内键填写。镜号 `1` 与 `01` 按原样保留。CLI 使用 Node.js 和 Playwright。优先使用本地依赖，其次使用 Codex 随附运行库。需要浏览器时可设置 `JINGCHANG_BROWSER` 为 Chrome 或 Edge 路径。没有 Playwright 时可用工作台直接打开项目、切换机位及导出。安装命令行依赖的可选方式为仓库根目录运行 `npm install --no-save --package-lock=false playwright` 和 `npx playwright install chromium`。

## 提示词交接

按需读 [交付格式](<references/delivery.md>)。只要提示词时可以直接输出文字。需要整套交付时，复用同一项目和同一镜号，生成待写模板，按实际画面补全三类提示词，再校验与打包。默认输出一份可复制的离线手册和每镜一张 PNG。已有审核通过的灰模可复用。文字版不计作图片已交付。

```sh
node scripts/v3.mjs draft 项目.json 提示词.json
node scripts/v3.mjs check 项目.json 提示词.json
node scripts/v3.mjs pack 项目.json 提示词.json 交付
```

不要把中文配图说明、灰模角色色或假定平台标签写进视频正文。每个任务用对应正式图，镜号、组内时点与外部素材槽位分别记录。实际图未返回时写清需配什么图，不虚构已经看过图或完成绑定。
