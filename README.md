# 影视制作流程 · 暂定版

[制作入口](<SKILL.md>) · [开工命令与项目记录](<references/开工与记录.md>) · [交付阶段](<assets/制作阶段.json>)

开工设置由 `project-kickoff-cn` 统一处理。9 个专业技能沿用原来的 00–05 顺序，3 个摄影和 Seedance 配套技能供分镜参考。各制作项目单独保存选择和进度。

## 开始新项目

在 Codex 中打开此文件夹，提供剧本并说明要开始新项目。系统会把以下五项放在一条消息中，已有答案直接沿用。

| 选项 | 怎样选择 |
|---|---|
| 剧本优化 | A 先审查并提出建议，B 直接用原稿。也可指定只审不改。原稿保留，改稿另存 |
| 全局风格 | 从共享风格库当次展示的完整列表中自行选择。全自动模式也不代选 |
| 成片画幅 | A 竖屏 9:16，B 横屏 16:9。图片资产默认 16:9，可另行指定 |
| 运行模式 | A 全自动，在授权范围内逐阶段验收并继续。B 人工确认，每个阶段含最后一阶段都集中确认 |
| 交付范围 | 选择 1–5 中的单个阶段、连续范围、全部或交付物名称。00 由剧本优化选项单独决定 |

例如，在看到当次风格菜单后回复“优化 B｜风格 07｜画幅 A｜模式 B｜做到第 3 阶段”，会沿用原稿，按 01–03 逐阶段确认，交付全局分镜后停止。若只选“第 3 阶段”，则复用已有剧本和视觉方案，只交全局分镜。

续做时从该制作项目的设置、风格快照和进度恢复。单独修改图片或镜头时，资料齐全即可直接处理。05 默认交付视频提示词，不自动提交视频生成。

## 运行环境

使用 Node.js 18.3+ 和同级安装的 `project-kickoff-cn`、`project-style-presets-cn`。本库直接复用这两个共享技能，换电脑或克隆仓库时需另备它们。用以下命令检查本机路径和菜单，均不会创建项目。

```powershell
node scripts/kickoff.mjs paths
node scripts/kickoff.mjs menu
```

## 从剧本到视频

| 步骤 | 技能 | 交付内容 |
|---|---|---|
| 00 · 可选优化 | [tig-scene-engine](<00_剧本优化_可选/tig-scene-engine/SKILL.md>) | 戏剧结构诊断、优化建议，按需另存改稿 |
| 01 · 剧本与资产拆解 | [script-asset-breakdown](<01_剧本与资产拆解/script-asset-breakdown/SKILL.md>) | 场景树、角色与道具清单、状态变化及连续性问题 |
| 02 · 视觉开发与美术设计 | [project-visual-development](<02_视觉开发与美术设计/project-visual-development/SKILL.md>) | 统一视觉方向、角色与场景设计。粗分镜完成后补齐所需视图和图片任务单 |
| 03 · 全局分镜 | [higgsfield-shotlist-director](<03_全局分镜/skills/higgsfield-shotlist-director/SKILL.md>) | 全片镜头表、时长、生成片段分组、切点和素材缺口 |
| 04 · 图片资产 | [lira-image-prompts](<04_图像表演与站位/lira-image-prompts/SKILL.md>) | 角色、场景、道具图片生成或编辑提示词 |
| 04 · 角色表演 | [acting-skill](<04_图像表演与站位/acting-skill/SKILL.md>) | 跨场动作习惯、身体反应与声音母版 |
| 04 · 单场表演 | [tig-acting-task](<04_图像表演与站位/tig-acting-task/SKILL.md>) | 依据整场对白确定人物目标、策略及眼神任务 |
| 04 · 空间站位 | [tig-blocking-map](<04_图像表演与站位/tig-blocking-map/SKILL.md>) | 依据参考帧确定人物位置、朝向、接触点和运动轨迹 |
| 05 · 精细镜头导演 | [cinedance](<05_精细镜头导演/cinedance/SKILL.md>) | 细化首帧、构图、镜头光学、动作时序和切镜，逐片段输出英文 Seedance 提示词 |

图片与表演可以并行准备。确定参考帧后再核对站位。进入 05 前，按镜头核对人物、素材标签、时长、对白、动作起止状态和前后镜头的衔接。视频生成使用最终提示词和实际素材，生成工具按项目选定。

## 配套参考

- [CINEDANCE V4 中文对照](<05_精细镜头导演/CINEDANCE_V4_Seedance_2.0_提示词导演系统_中文版.md>) 与 [光学](<05_精细镜头导演/cinedance/references/optics.md>)、[站位](<05_精细镜头导演/cinedance/references/blocking.md>)、[物理与灯光](<05_精细镜头导演/cinedance/references/physics-lighting.md>) 可随镜头任务查阅。
- 03 里另有 [摄影机](<03_全局分镜/skills/higgsfield-camera/SKILL.md>)、[Seedance 2.0](<03_全局分镜/skills/higgsfield-seedance/SKILL.md>) 和 [Seedance 2.5](<03_全局分镜/skills/higgsfield-seedance-2-5/SKILL.md>)，供查阅摄影方法、提示词结构和参考图保留范围。它们不增加独立制作步骤。
- 分镜原文来自 [OSideMedia 仓库快照](https://github.com/OSideMedia/higgsfield-ai-prompt-skill/tree/e90ed07753b879bb6be157a7cb12e3043a2cbe6f/skills)。保留上游的目录、[许可](<03_全局分镜/LICENSE>) 和 [第三方声明](<03_全局分镜/THIRD_PARTY_NOTICES.md>)。原版保留 Claude 的 `user-invocable` 字段，按本地文档读取，未作 Codex 安装适配。
- Shotlist Director 另引的 [类型风格](https://github.com/OSideMedia/higgsfield-ai-prompt-skill/blob/e90ed07753b879bb6be157a7cb12e3043a2cbe6f/skills/higgsfield-style/SKILL.md) 和 [音频节奏](https://github.com/OSideMedia/higgsfield-ai-prompt-skill/blob/e90ed07753b879bb6be157a7cb12e3043a2cbe6f/skills/higgsfield-audio/SKILL.md) 属于可选扩展，原项目未附，按需在线查阅。部分模板已由作者撤回。
