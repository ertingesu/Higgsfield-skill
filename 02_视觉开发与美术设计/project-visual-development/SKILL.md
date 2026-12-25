---
name: project-visual-development
description: 将完整剧本资产拆解结果、项目圣经事实和参考资料发展为统一的项目级视觉系统，并输出可批准的视觉方案、角色/地点/道具/VFX设计定义及交给LIRA的资产任务单。适用于“项目视觉设计、视觉开发、世界美术设定、人物造型体系、地点/道具/VFX设计、视觉圣经、统一全片风格”等请求；不负责剧本资产提取、表演设计、站位图、最终图片提示词、分镜或视频提示词。
---

# 项目视觉设计

把已经确认的剧本事实转化为一个能够覆盖整部项目的视觉设计系统。这里决定“应该设计成什么样”，不负责“怎样写成图片模型提示词”。

## 职责边界

本技能负责：

- 建立项目整体视觉概念与世界层级；
- 设计不同世界、年代、阵营、地点和时间层的可见区别；
- 建立综合色彩、材质、形状、光线和图形语言；
- 建立人物轮廓、服装、妆发、状态变化和背面识别规则；
- 建立地点、道具、群体、图文和VFX的视觉系统；
- 生成可审核的视觉规则卡、设计决策表和资产设计定义；
- 在设计批准后，为每项资产生成`LIRA_ASSET_BRIEF`。

本技能不负责：

- 重新拆解完整剧本、统计资产或修复剧本矛盾；
- 改写剧情或审计戏剧结构；
- 设计角色目标、策略、眼神任务、声音或具体表演；
- 制作逐镜头站位图、人物调度、机位或运镜；
- 选择Soul、NBP等图片模型，或编写最终图片/编辑提示词；
- 编写分镜或最终Seedance视频提示词；
- 把提案自动写成已批准的项目圣经硬锁。

详细交接边界见 [references/handoff-contracts.md](references/handoff-contracts.md)。

当`project-production-hub`正在管理项目时：

- `S02`只完成视觉方向探索与项目视觉系统，并等待视觉方向审批；
- `S04`读取批准的粗镜头资产需求，完成单资产设计、`LIRA_ASSET_BRIEF`和项目圣经V1候选；
- 输出写入`03_项目视觉设计/`及中枢指定的项目圣经候选文件；
- 完成QA后返回`HUB_STAGE_RETURN`，但不自行批准、冻结版本或推进阶段。

## 输入权威

处理任何视觉设计前，把输入分成不同权威等级：

```text
用户本轮明确决定
    > 已批准项目圣经
    > 已批准资产与参考图
    > SCRIPT_FACT
    > REFERENCE_FACT
    > 设计提案
    > 模型推断
```

- 不得修改`SCRIPT_FACT`、已批准圣经规则和批准资产身份。
- 参考图只控制用户明确指定的方面；不得把偶然背景元素当成项目规则。
- 缺失信息标记`TBD`；基于证据的推断标记`INFERRED`。
- 本技能产生的新设计默认为`PROPOSED`，只有明确审批后才能成为`APPROVED`。
- 来源冲突先登记`DESIGN_CONFLICT`，不得自行隐藏或折中。

## 所需输入

优先接收`script-asset-breakdown`输出的`VISUAL_DESIGN_REQUEST`。最低需要：

- 项目与世界事实；
- 需要设计的资产及状态；
- 剧本明确的视觉事实；
- 资产之间的身份、阵营、空间和状态关系；
- 已批准项目圣经规则与参考图；
- 生产必须决定但剧本没有说明的视觉问题；
- 禁止发明和未解决冲突。

缺少完整资产拆解时，可以进行概念探索，但必须说明覆盖范围，不能声称已经形成全项目视觉系统。

## 运行模式

根据项目阶段选择模式；详细步骤见 [references/operating-modes.md](references/operating-modes.md)。

- `CONCEPT_EXPLORE`：视觉方向尚未确定，提出2–3个有实质差异的整体方向。
- `SYSTEM_DESIGN`：方向已经选择，将其发展为覆盖全项目的视觉系统。
- `ASSET_DEFINITION`：把批准系统落实到具体角色、地点、道具、VFX或图文资产。
- `REVISION_AUDIT`：视觉方向、剧本或圣经变化后，只分析受影响规则和资产。

用户未指定且没有批准视觉方向时，从`CONCEPT_EXPLORE`开始；已有明确视觉方向时直接进入`SYSTEM_DESIGN`。不得在没有选择方向的情况下，把多个互斥方案混成一套正式系统。

## 执行流程

### 1. 建立视觉问题清单

读取`VISUAL_DESIGN_REQUEST`，区分：

- 已锁事实；
- 可设计空间；
- 必须做出的生产决定；
- 可延后到单资产阶段的问题；
- 阻塞全项目统一性的冲突。

### 2. 定义项目视觉命题

用一段明确陈述回答：观众第一眼看见的世界是什么、不同空间如何区别、项目最重要的视觉矛盾是什么、哪些视觉原则永远成立。

视觉命题必须能转化为画面证据。不得只写“高级、电影感、史诗、压抑、梦幻”等无法审核的形容词。

### 3. 探索并选择视觉方向

当方向未定时，提出2–3个真正不同的方案。每个方案说明：

- 核心视觉逻辑；
- 世界与阵营区别；
- 色彩、材质与形状语言；
- 人物、地点、道具、VFX如何共同服从该方向；
- 生产难度、生成稳定性和连续性风险；
- 与剧本主题及资产需求的适配理由。

不得只改变颜色名称就称为不同方案。未获得批准时可以推荐一个方向，但仍保持`PROPOSED`状态。

### 4. 建立视觉系统

对批准或选定方向建立以下系统：

1. 项目总体视觉语法；
2. 世界、年代与时间层；
3. 色彩与光线逻辑；
4. 材质与表面语言；
5. 形状、轮廓和比例语言；
6. 角色与服装体系；
7. 地点与空间美术体系；
8. 道具与图文体系；
9. 阵营、群体与队形外观体系；
10. VFX与超自然/科技现象体系；
11. 状态变化与视觉连续性。

各系统的设计检查点见 [references/visual-systems.md](references/visual-systems.md)。

### 5. 形成可审核规则

所有长期视觉规则使用规则卡：

```text
rule_id
name
domain
scope
status
source_or_reason
required_result
visible_proof
failure_condition
bound_assets
dependencies
version
```

规则必须说明“画面中能看到什么”和“怎样判断失败”，不能只写“保持一致”。单镜头构图和一次性细节留在镜头卡，不进入项目级规则。

### 6. 定义资产家族与状态

先建立母设计，再建立状态版本。所有状态必须继承不变身份，并明确只改变哪些视觉层：

```text
MASTER IDENTITY
├── BASE STATE
├── WARDROBE STATE
├── INJURY / DAMAGE STATE
├── WEATHER / CONTAMINATION STATE
├── TRANSFORMATION STATE
└── RECOVERY / RESTORED STATE
```

附身、夺舍或双意识人物必须区分身体身份、控制者、视觉状态和声音身份；本技能只设计可见外观变化，表演与声音交给相应技能。

### 7. 建立跨资产一致性

检查角色、地点、道具和VFX是否来自同一世界：

- 阵营形状、材质和颜色是否相互呼应；
- 道具是否符合使用者身份、年代和地点；
- VFX是否对人物和环境产生同一套可见影响；
- 时间跳跃是否同步影响人物、地点、服装和图文；
- 损坏、污染、湿身和伤势是否能够跨场持续。

### 8. 通过审批门

输出必须把内容分成：

```text
LOCKED_INPUT
PROPOSED_DESIGN
RECOMMENDED_SELECTION
APPROVED_DESIGN
REJECTED_OPTION
TBD_OR_CONFLICT
```

只有`APPROVED_DESIGN`才能进入正式资产制作。用户明确授权“由你决定并定稿”时，可以记录该授权为审批来源；否则推荐不等于批准。

### 9. 生成下游交接

批准后的资产设计转成一项资产一张`LIRA_ASSET_BRIEF`。LIRA负责选择图片模型、编写提示词和后续编辑，不得让LIRA重新决定已经批准的视觉设计。

项目级视觉规则以`VISUAL_BIBLE_CANDIDATE`交给项目圣经负责人；镜头级应用要求交给`cinedance`；精确人物位置交给`tig-blocking-map`；表演与声音交给`acting-skill`和`tig-acting-task`。

输出结构见 [references/output-schemas.md](references/output-schemas.md)。

### 10. 质量审计

交付前使用 [references/qa-checklist.md](references/qa-checklist.md)。若关键设计仍为`TBD`，可以完成概念方案，但不得输出`READY_FOR_LIRA`。

## 输出格式

默认所有视觉方案、规则卡、资产设计定义、审批表、修改记录和LIRA任务单均输出为`.md`：

- 每个主题或资产使用独立Markdown文件；
- 表格使用CommonMark/GFM Markdown表格；
- 方案图、参考图和生成图保留PNG/JPG等真实格式，并通过相对路径嵌入或链接；
- 大型多集项目按世界、阵营、资产类别或集数拆分，不默认生成XLSX、CSV或JSON；
- 每份文档记录项目ID、输入版本、文档版本、审批状态和更新时间；
- 只有用户明确要求其他格式时才另行导出。

由`project-production-hub`调用时，额外返回：

```text
HUB_STAGE_RETURN
stage: S02 | S04
producer: project-visual-development
input_versions
files_written
approved_inputs_used
proposals_waiting_for_approval
blockers
qa_status
recommended_stage_status: READY_FOR_REVIEW | BLOCKED
next_handoff: ROUGH_SHOT_REQUEST | LIRA_ASSET_BRIEF
```

## LIRA就绪规则

资产只有同时满足以下条件，才标记`READY_FOR_LIRA`：

- 身份或母设计已经批准；
- 当前状态及其变化层已经批准；
- 与项目视觉系统的绑定规则明确；
- 需要制作的视图和剧本互动明确；
- 影响外观的文本、材质、颜色、尺寸或年代问题已经解决；
- 没有会导致完全不同造型结果的Blocker。

未满足时使用：

- `CONCEPT_EXPLORATION`：允许LIRA制作方向测试图，但不得进入正式资产库；
- `NEEDS_CREATIVE_DECISION`：视觉设计尚未决定；
- `BLOCKED_BY_TBD`：来源冲突或关键事实缺失。

## 最低交付集

完整`SYSTEM_DESIGN`至少输出：

1. `VISUAL_DESIGN_SUMMARY`
2. `SOURCE_AND_LOCK_REGISTER`
3. `VISUAL_DIRECTION`
4. `WORLD_AND_TIME_LAYER_SYSTEM`
5. `COLOR_LIGHT_MATERIAL_SYSTEM`
6. `CHARACTER_LOCATION_PROP_VFX_SYSTEMS`
7. `ASSET_FAMILY_DEFINITIONS`
8. `VISUAL_RULE_CARDS`
9. `DESIGN_DECISION_REGISTER`
10. `VISUAL_CONTINUITY_MATRIX`
11. `VISUAL_BIBLE_CANDIDATES`
12. `LIRA_ASSET_BRIEFS`
13. `OPEN_QUESTIONS_AND_RISKS`

## 完成标准

- 每项设计都能追溯到剧本事实、批准规则、参考来源或明确创作理由；
- 不同世界、阵营、时间层和状态在画面上可辨认，但仍属于同一项目；
- 角色、地点、道具、VFX和图文没有各自形成互不相关的风格；
- 视觉规则具备可见证明和失败条件；
- 提案、推荐与批准没有混淆；
- 没有代替LIRA、ACTING、TIG Blocking、TIG Scene Engine或CINEDANCE执行其专业工作；
- 每张`READY_FOR_LIRA`任务单的信息足以生成正式资产提示词。
