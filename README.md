# Higgsfield × 镜场 · AI 短剧 V3

[统一入口](<SKILL.md>) · [开工与续做](<references/开工与记录.md>) · [镜场技能与操作命令](<jingchang-previs/SKILL.md>) · [镜场离线工作台](<jingchang-previs/studio/镜场.html>)

把已选剧本转成 **资产图提示词、逐镜首帧灰模 PNG、逐镜正式首帧提示词、分组视频提示词**。沿用原有资产 ID，在同一份镜场布景上定镜。正式图片和视频使用外部软件生成。

## 怎么开始

用 Codex 打开完整仓库，在单独的制作项目中放剧本和已有素材。下面分别演示开工和续做。

> 用原稿直接拆解。成片横屏 16:9，全自动，做到逐镜灰模。我已有办公室场景图和两个人物的定妆图，按现有编号使用。先补缺少的道具词。

> 续做第 1 集第 1 场。只改镜 03 的右手，让纸和桌面之间留一条缝。重出该镜灰模，更新这条首帧词，保留其他机位和时长。

新项目只补五项信息。原稿、只审或优化三选一，风格由你选，成片画幅选 9:16 或 16:9，工作模式选全自动或分阶段人工确认，范围可选单项、阶段区间或全部。只要提示词无需提供视频平台或登录信息。

开工脚本使用 Node.js 18.3+。在仓库根目录运行下面两行可查看选项，不会创建制作项目。

```powershell
node scripts/kickoff.mjs paths
node scripts/kickoff.mjs menu
```

同级安装 `project-kickoff-cn` 和 `project-style-presets-cn` 时沿用共享菜单与风格快照。没有它们时自动启用独立模式，直接使用你提供的风格描述或 JSON 文件。[命令示例](<references/开工与记录.md>)。镜场图形界面可直接用本地浏览器打开，自动导出的运行条件见 [镜场说明](<jingchang-previs/SKILL.md>)。

## 用《停笔》试做一次

在本地双击 [镜场.html](<jingchang-previs/studio/镜场.html>)，首次打开会载入《停笔》。从左上角项目管理可重新载入。切到镜 03 看右手和纸边，切到镜 06 看笔尖，选择“导出灰模”下载单张 PNG 或七镜 ZIP。详见 [工作台说明](<jingchang-previs/studio/使用说明.md>)。

要把灰模与可复制的提示词放在一起，可在有 Playwright 和 Chromium 的环境中运行下面的命令。示例直接使用已有分镜，完成后打开 `outputs/停笔/提示词.html`。只要文字可在第二行加 `--text-only`。

```sh
node scripts/v3.mjs check jingchang-previs/examples/停笔.json jingchang-previs/examples/停笔-提示词.json
node scripts/v3.mjs pack jingchang-previs/examples/停笔.json jingchang-previs/examples/停笔-提示词.json outputs/停笔
```

命令行负责读取镜场项目、计算时码、检查引用和打包。导演判断与英文写作由技能完成。可在 [交付说明](<jingchang-previs/references/delivery.md>) 查看自己的项目如何使用这套工具。

后续开发时，修改工作台源码或示例项目后运行 `node jingchang-previs/studio/build.mjs` 更新单文件版。基础测试运行 `node --test tests/kickoff.test.mjs tests/v3.test.mjs`。有 Playwright 和支持 WebGL 的浏览器时，还可运行 `node tests/v3.browser.mjs` 核对实际导出与提示词手册。

## 从剧本到视频提示词

| 阶段 | 主责 | 实际工作 |
|---|---|---|
| 00 可选 | [剧本引擎](<00_剧本优化_可选/tig-scene-engine/SKILL.md>) | 按需诊断、提议修改，采用版本明确后继续 |
| 01 拆解 | [资产拆解](<01_剧本与资产拆解/script-asset-breakdown/SKILL.md>) | 继承角色、场景、道具 ID，记录状态、归属和原文证据 |
| 02 视觉与搭景 | [美术](<02_视觉开发与美术设计/project-visual-development/SKILL.md>)、[LIRA](<04_图像表演与站位/lira-image-prompts/SKILL.md>)、[ACTING](<04_图像表演与站位/acting-skill/SKILL.md>)、镜场 | 锁定外观、空间和角色习惯，为缺失视角写资产图提示词 |
| 03 三维导演分镜 | [导演](<03_全局分镜/skills/higgsfield-shotlist-director/SKILL.md>)、[单场表演](<04_图像表演与站位/tig-acting-task/SKILL.md>)、摄影、镜场 | 排戏、架机、看图、调姿态，确认镜长和切点。每个正式镜号导出一张独立的第 0 秒灰模 |
| 04 首帧图片提示词 | LIRA | 每镜用对应灰模定结构，结合外部场景图、人物图、道具图，写一条静态首帧图片编辑指令 |
| 05 视频提示词 | [CINEDANCE](<05_精细镜头导演/cinedance/SKILL.md>) | 每任务一条，按时点关联正式首帧，写镜内变化、声音与切点，保留原语言对白 |

## 怎样用在外部软件

1. 把资产提示词用于外部出图。用原资产编号和状态确认采用哪张，已有图可跳过。用相同机位核对场景图和三维空间里的门窗、家具与通行路线。
2. 用本镜灰模作底图，按说明配参考图，在外部生成正式首帧。灰色环境和彩色人物只用于预演，正式图恢复真实肌肤、衣物和材料。选图沿用原镜号。
3. 视频任务使用正式首帧。每组从零计时，组内一镜或多镜，总长最多 15 秒。例如 3、4、2、3、4、2、2 秒七镜，可组成 12 秒和 8 秒两组，仍需七张独立首帧。提示词描述切入时间，实际绑定能力取决于所用软件。

图片可以留在外部。需按画面核对时提供选图或可读路径。暂未见图时可写有依据的准备稿，待核项目会单列。制作记录留在项目内，另需表格、站位说明或返修时按需提供。

## 配套参考

- [CINEDANCE V4 中文对照](<05_精细镜头导演/CINEDANCE_V4_Seedance_2.0_提示词导演系统_中文版.md>) 与 [光学](<05_精细镜头导演/cinedance/references/optics.md>)、[站位](<05_精细镜头导演/cinedance/references/blocking.md>)、[物理与灯光](<05_精细镜头导演/cinedance/references/physics-lighting.md>) 可随镜头任务查阅。
- 03 里另有 [摄影机](<03_全局分镜/skills/higgsfield-camera/SKILL.md>)、[Seedance 2.0](<03_全局分镜/skills/higgsfield-seedance/SKILL.md>) 和 [Seedance 2.5](<03_全局分镜/skills/higgsfield-seedance-2-5/SKILL.md>)，供查阅摄影方法、提示词结构和参考图保留范围。它们不增加独立制作步骤。
- 分镜方法改编自 [OSideMedia 仓库快照](https://github.com/OSideMedia/higgsfield-ai-prompt-skill/tree/e90ed07753b879bb6be157a7cb12e3043a2cbe6f/skills)。保留上游的目录、[许可](<03_全局分镜/LICENSE>) 和 [第三方声明](<03_全局分镜/THIRD_PARTY_NOTICES.md>)。当前导演技能已按镜场重写。原始摄影、模型资料只作参考，不要求额外交付 HTML、上传素材或默认生成 15 秒。
- 上游的 [类型风格](https://github.com/OSideMedia/higgsfield-ai-prompt-skill/blob/e90ed07753b879bb6be157a7cb12e3043a2cbe6f/skills/higgsfield-style/SKILL.md) 和 [音频节奏](https://github.com/OSideMedia/higgsfield-ai-prompt-skill/blob/e90ed07753b879bb6be157a7cb12e3043a2cbe6f/skills/higgsfield-audio/SKILL.md) 属于可选扩展，原项目未附，按需在线查阅。部分模板已由作者撤回。
