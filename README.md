# 影视制作流程 · 暂定版

从这里查阅 **9 个流程技能**。各目录保存完整技能副本，另有 3 个分镜配套技能。重新使用这套流程时，保留整个文件夹即可。

## 开始新项目

新项目尚未明确选择时，先询问 **“这个项目要先用 `tig-scene-engine` 优化剧本吗？”** 等用户回答后再处理剧本。

- **要** → 做戏剧结构审查，保留原稿，按选定的剧本版本拆解。
- **跳过** → 使用原剧本，直接进入 01。

[开工规则](<AGENTS.md>) 规定每个新项目单独选择，续做同一项目时沿用已有决定。在 Codex 中以本文件夹为工作目录即可读取这里的规则。若在其他项目目录使用这套副本，可明确指定“按影视制作流程暂定版的 AGENTS.md 开始新项目”。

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
