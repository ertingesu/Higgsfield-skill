---
name: script-asset-breakdown
description: 将完整电影、短剧或多集剧本解析为可追踪的场景层级、资产注册表、状态生命周期、项目圣经种子、连续性依赖、制作缺口和下游技能任务包。适用于“完整剧本资产拆解、资产清单、角色状态表、项目圣经初稿、场景/道具/VFX/群演资产统计、剧本改稿资产影响审计”等请求；不负责剧本创作、表演设计、站位图、图片提示词、分镜设计或最终视频提示词。
---

# 完整剧本资产拆解

把剧本中的叙事信息转译成可生产、可复用、可版本化和可审核的资产系统。忠实记录剧本已经成立的事实；不得为了让表格完整而替剧本补设定。

## 能力边界

本技能负责回答：

- 剧本中需要哪些视觉、声音、文字和系统型资产？
- 每项资产首次出现、状态变化、持续范围和退出条件是什么？
- 哪些资产可以复用，哪些必须制作独立状态版本？
- 哪些地方存在隐式转场、连续性冲突、来源不明或信息不足？
- 哪些剧本事实可以进入项目圣经种子，哪些仍需创作决定或人工批准？
- 哪些内容应交给项目圣经、资产提示词、表演、分镜或视频提示词模块继续处理？

本技能不负责：

- 改写剧情或默默修复矛盾；
- 决定镜头景别、机位、运镜、表演节拍或剪辑方案；
- 编写角色表演母版、声音母版或逐场表演任务；
- 制作站位图、轨迹图、机位图或人物调度方案；
- 编写最终图片、分镜或视频生成提示词；
- 决定最终视觉风格、色彩、镜头系统、灯光方案或已批准资产标签；
- 把每次提及都误判为一项需要生成的资产。

用户同时要求上述工作时，先完成资产拆解，再把批准后的资产与缺口交给相应下游模块。

## 与其他技能的职责关系

本技能是上游分析与路由器，不是全流程替代品。涉及下游工作时读取 [references/skill-routing.md](references/skill-routing.md)，只输出相应技能真正需要的事实包；如果用户同时要求继续制作，再调用唯一对应技能。所有视觉资产先交给`project-visual-development`完成设计定义，再由该技能向LIRA签发正式任务单。

当`project-production-hub`正在管理项目时：

- 从中枢指定的当前剧本版本和`S01`阶段记录读取输入；
- 把结果写入`01_剧本资产拆解/`及中枢指定的项目圣经种子文件；
- 用稳定ID保持场景、资产、状态和交接可追溯；
- 完成QA后返回`HUB_STAGE_RETURN`，建议中枢把`S01`设为`READY_FOR_REVIEW`；
- 不自行把阶段设为`APPROVED`，也不自行推进`S02`。

特别注意：`cinedance`、`higgsfield-seedance-prompt`、`seedance-clean` 和 `Prompt-builder` 存在明显重叠及规则冲突，不得把它们同时混写进一条视频提示词。默认以 `cinedance` 作为最终 Seedance 提示词执行器，其余只在用户明确指定其格式时使用。

## 来源权威与未知项

按以下优先级处理事实：用户本轮明确指令 > 已批准项目圣经 > 最新批准剧本 > 旧版剧本或辅助材料 > 模型推断。

- 来源冲突时保留冲突并标明出处，不自行择一。
- 缺失信息标记为 `TBD`；合理推断标记为 `INFERRED`，并写明依据与置信度。
- 剧本错误或疑似错误进入 `FORMAT_ANOMALY_REPORT` 或 `GAPS`，不得直接改原文。
- 资产记录必须能追溯到集、场、段落或原文证据。

## 运行模式

根据输入阶段选择一种模式；需要判断或执行增量更新时，读取 [references/operating-modes.md](references/operating-modes.md)。

- `DISCOVERY`：首次通读完整剧本，建立资产基线。
- `ENRICH`：结合已批准项目圣经，为资产补充视觉和世界规则。
- `RECONCILE`：结合分镜、镜头表或故事板，补充镜头所需角度、构图用途与 Clip 级调用关系。
- `UPDATE_AUDIT`：对比剧本版本，只输出新增、删除、修改及其影响链。

若用户未指定：第一次处理剧本使用 `DISCOVERY`；已有基线且提供新版本时使用 `UPDATE_AUDIT`。

## 核心层级

必须按以下层级解析，不能只依赖剧本中的显式场次标题：

```text
PROJECT
└── EPISODE
    └── SCENE
        └── SUBSCENE
            └── ASSET BEAT
                └── CLIP（只建议资产边界，不设计镜头）
```

- `SCENE`：剧本标注或可确认的主要时空单元。
- `SUBSCENE`：正文中发生地点、时间层、现实层或主行动空间切换，但未另写场次标题的单元。
- `ASSET BEAT`：人物、地点、道具、声音或 VFX 调用集合发生变化的原文区间。它不是戏剧结构判断；Goal/Obstacle/Tactic/Reversal/Value Shift 由 `tig-scene-engine` 负责。
- `CLIP`：为后续生成建议的连续资产调用区间；只标记切分需求与状态边界，不规定摄影设计。

看到“切到、与此同时、另一边、画面一转、回到、闪回、幻象、内景变外景、电话另一端”等信号时，检查是否产生隐式 `SUBSCENE`。

## 执行流程

### 1. 格式预检

先识别集数、显式场次、角色标记、对白、动作、旁白、内心声、闪回/幻象、字幕、定格和转场。检查：

- 场次标题与正文地点、时间、人物是否一致；
- 重复段落、缺号、跳号、人数或数量冲突；
- 未建立却突然出现的固定场景元素；
- 同名异人、同物异名、人物称谓漂移；
- 正文中的隐式时空切换。

先产出异常，不因异常中止后续拆解；只有无法确认实体身份或版本时才标记 `BLOCKED_BY_TBD`。

### 2. 建立场景树与节拍表

逐集建立 `EPISODE → SCENE → SUBSCENE → ASSET BEAT`，保留原始编号并另建稳定内部 ID。长场、跨地点、闪回、幻象、附身意识切换和多年时间跳跃必须显式标记。只按资产调用变化划分，不审判或改写戏剧结构；用户要求结构审计时移交 `tig-scene-engine`。

### 3. 建立实体与资产主表

按需识别：

- 角色与角色群组；
- 地点、地点分区与地点状态；
- 服装、妆发、伤痕和身体状态；
- 道具、容器及其内容物；
- 车辆、武器、动物/生物；
- 群演、队形与大规模阵列；
- VFX/法术/能量系统；
- 文件、报纸、屏幕、字幕等图文资产；
- 声音身份、声道与画外来源。

详细判断规则见 [references/decision-rules.md](references/decision-rules.md)。

这里只登记“剧本要求存在什么”和“它在何处变化”。人物造型、地点美术、道具产品图及图文资产的最终图片提示词交给 `lira-image-prompts`；本技能不得提前选择模型、编写生成提示词或加入剧本没有的视觉设计。

### 4. 拆解身份、状态与控制关系

人物存在附身、夺舍、双意识、变身、年龄变化或伪装时，不得简单拆成互不相关的“新角色”。使用复合身份字段：

```text
identity_id
body_carrier
visual_state
controller
consciousness_state
voice_identity
voice_channel
```

任何持续性变化都登记为状态转移事件：`from_state → trigger → transition_state → to_state → persist_until/end_trigger`。

本技能只记录身份与状态事实。角色如何站立、倾听、撒谎、改变策略和说话，由 `acting-skill` 与 `tig-acting-task` 完成；本技能不得把情绪形容词扩写成表演设计。

### 5. 追踪生命周期与依赖

对叙事关键资产记录：首次出现、来源、所有权/持有者、数量、容器关系、状态变化、消耗/破坏/转移、最后出现。建立依赖，例如“受伤服装依赖角色母版”“瓶内丹药数量依赖上场消耗结果”“地点破坏版依赖正常版布局”。

### 6. 生成项目圣经种子

从剧本结果生成 `PROJECT_BIBLE_SEED`，严格分成：

- `SCRIPT_FACT`：剧本明确成立、可追溯的事实；
- `BIBLE_CANDIDATE`：在多处重复出现、可能值得长期锁定的归纳；
- `CREATIVE_DECISION_REQUIRED`：剧本无法决定，需要导演、美术、表演或用户选择；
- `CONFLICT_OR_UNKNOWN`：来源冲突、格式异常或 `TBD`。

本技能不得把 `BIBLE_CANDIDATE` 自动升级成项目圣经硬锁。最终视觉风格、色彩、材质、人物/地点/道具/VFX母设计交给`project-visual-development`；摄影执行交给CINEDANCE；表演母版交给表演技能。所有结果经过批准后，再由项目圣经负责人冻结。

### 7. 生成下游交接

把结果分流，不把所有内容都塞入项目圣经：

- `BIBLE_CANDIDATE`：跨多个场景反复成立、经确认后应长期锁定的规则。
- `ASSET_BUILD_TASK`：记录需要制作什么资产及其剧本依据，不包含视觉设计答案。
- `VISUAL_DESIGN_REQUEST`：把视觉资产事实、状态、关系、互动、TBD和禁止发明项交给`project-visual-development`。
- `PERFORMANCE_HANDOFF`：表演、声音或行为问题。
- `BLOCKING_HANDOFF`：空间位置、轴线、接触与行动路径问题。
- `SHOT_HANDOFF`：需要导演/分镜决定的摄影与剪辑问题。
- `VIDEO_HANDOFF`：已批准资产进入单镜头视频提示词阶段时的调用清单。

交接包的字段、所有者和优先级见 [references/skill-routing.md](references/skill-routing.md)。一个任务只能有一个明确负责人；不要让多个技能重复改写同一层结果。

### 8. 建立压力测试需求

压力测试需求必须来自剧本真实使用场景，而不是通用摆拍。至少识别资产将经历的：极端角度、全身/近景、多人同框、遮挡、跑跳打斗、持物接触、湿身/伤势、表情极值、强逆光、复杂背景、VFX接触和状态转换。

本技能只输出测试对象、剧本依据、测试场景和可见通过标准。视觉压力测试需求先进入`VISUAL_DESIGN_REQUEST`，由`project-visual-development`绑定批准设计后生成LIRA任务单；测试图提示词与修复提示词由`lira-image-prompts`负责。站位压力测试图交给`tig-blocking-map`；动态镜头测试交给`cinedance`。

### 9. 质量审计

交付前按 [references/qa-checklist.md](references/qa-checklist.md) 检查，并按 [references/output-schemas.md](references/output-schemas.md) 建立Markdown文档。默认所有文字、表格、登记表、任务单和日志均输出为`.md`；大型项目按集数或资产类别拆成多个Markdown文件，不默认生成XLSX、CSV或JSON。只有用户明确指定其他格式时才例外。

## 输出格式

- 每一种登记表使用独立`.md`文件；
- 表格使用CommonMark/GFM Markdown表格；
- 长表按集、场或资产类别拆分，并保留相同字段；
- 每个文档包含项目ID、来源版本、文档版本、状态和更新时间；
- 图片、音频、视频保留真实媒体格式，在Markdown登记页中使用相对路径链接；
- `.md`是项目事实和规则的权威记录，媒体文件不能替代其审批与版本信息。

由`project-production-hub`调用时，额外返回：

```text
HUB_STAGE_RETURN
stage: S01
producer: script-asset-breakdown
input_script_version
files_written
stable_ids_created
blockers
qa_status
recommended_stage_status: READY_FOR_REVIEW | BLOCKED
next_handoff: VISUAL_DESIGN_REQUEST
```

## 资产版本规则

使用稳定 ID，名称变化不改变 ID。建议格式：

```text
CHAR-001
CHAR-001-STATE-03
LOC-004-ZONE-02-STATE-01
PROP-012-STATE-02
VFX-003-LEVEL-04
CROWD-002-FORM-03
GFX-005
AUD-CHAR-001-VOICE-02
```

只有满足以下任一条件才建立独立状态资产：

- 变化持续跨越多个节拍、场景或镜头；
- 变化影响身份识别、轮廓、服装、材质、数量或连续性；
- 后续会重复调用；
- 无法仅靠动作/提示词修饰稳定得到。

瞬间动作、一次性微表情和不改变外观连续性的短暂效果通常只记为 `prompt_modifier_only`。

## 最低交付集

完整 `DISCOVERY` 至少包含：

1. `EXECUTIVE_SUMMARY`
2. `FORMAT_ANOMALY_REPORT`
3. `SCENE_SUBSCENE_MAP`
4. `ASSET_REGISTER`
5. `CHARACTER_STATE_TIMELINE`
6. `LOCATION_ZONE_STATE_REGISTER`
7. `PROP_LIFECYCLE_REGISTER`
8. `VFX_CROWD_GRAPHIC_AUDIO_REGISTER`
9. `STATE_TRANSITION_MATRIX`
10. `DEPENDENCY_AND_GAP_LOG`
11. `PROJECT_BIBLE_SEED`
12. `VISUAL_DESIGN_REQUEST`
13. `DOWNSTREAM_HANDOFF`
14. `ASSET_STRESS_TEST_REQUIREMENTS`

大型或多集项目再增加 `CLIP_ASSET_MANIFEST`。用户只要求局部范围时，明确范围后可交付相应子集。

## 完成标准

完成不等于“列出名词”。结果必须同时做到：

- 每个重要资产可定位到原文；
- 同一实体在不同称谓下不重复建档；
- 状态变化有触发、持续和结束条件；
- 隐式转场不会把两个地点混为一场；
- 人数、数量、容器内容和所有权可追踪；
- 大规模人群使用群组/队形资产表达；
- 复合身份的身体、控制者、意识和声音分离记录；
- 异常被报告而不是被模型悄悄修正；
- 剧本事实、圣经候选、创作决定和未知项没有混为一类；
- 视觉资产需求已经形成`VISUAL_DESIGN_REQUEST`，没有绕过视觉设计直接要求LIRA定稿；
- 没有代替`lira-image-prompts`、`acting-skill`、`tig-blocking-map`、`tig-scene-engine`或`cinedance`执行其专业工作；
- 下游模块能知道“用什么资产、缺什么事实、谁负责补完”。
