# 技能职责与路由

这套流程采用“一个结果、一个负责人”。上游技能提供已确认事实，下游技能不得反向改写剧本事实；下游产生的新创作决定只有批准后才能回写资产注册表或项目圣经。

## 唯一职责表

| 技能 | 唯一主责 | 本技能交给它什么 | 它必须返回什么 |
|---|---|---|---|
| `higgsfield-film-workflow-cn` | 统一开工、续做与交接 | 当前剧本版本、变更和影响范围 | 按需更新已有记录，不回写未确认事实 |
| `jingchang-previs` | 维护同源三维布景与逐镜预演状态 | 原地点号、角色主号、道具和表演约束 | 实际取景、可编辑项目及首帧灰模 |
| `higgsfield-shotlist-director` | 在镜场决定调度、切点、时长、机位与正式首帧构图 | 叙事、场景、原对白、进出状态 | 唯一镜头表与对应机位 |
| `script-asset-breakdown` | 完整剧本事实解析、实体去重、资产需求、状态/生命周期、隐式转场、异常、圣经种子、任务路由 | — | 资产基线与标准交接包 |
| `project-visual-development` | 把剧本事实发展为项目视觉系统、资产母设计、状态设计和视觉规则 | `VISUAL_DESIGN_REQUEST` | 批准候选、视觉规则和`LIRA_ASSET_BRIEF` |
| `tig-scene-engine` | Goal/Obstacle/Tactic/Reversal/Value Shift 的场景与序列结构审计或改写 | 原始场景、上下文、结构疑问 | 结构诊断或批准改稿；不得直接建立美术资产 |
| `acting-skill` | 角色长期表演母版、身体行为、声音母版、逐场可见表演适配 | 角色事实、关系、状态、出场场景 | acting master、voice master、scene adaptation |
| `tig-acting-task` | 从完整对话建立共享场景方向、人物 motive/goal/obstacle/tactic 和眼神任务 | 完整场景对白、角色关系、已批准角色事实 | `ACTING TASK`；不得写镜头、服装或资产外观 |
| `tig-blocking-map` | 按明确需求说明站位和朝向 | 批准地点帧、角色清单、所需站位事实 | 仅应要求补充，沿用镜场布局 |
| `lira-image-prompts` | 人物、地点、道具、状态资产的图片生成/编辑提示词、模型路由与图片修复 | 由`project-visual-development`签发的`LIRA_ASSET_BRIEF` | 模型适配的图片提示词或编辑提示词 |
| `cinedance` | 使用批准资产、站位、表演和镜头意图生成最终 Seedance 提示词 | 当前镜头最小资产包、地点图、站位、表演、对白和连续性输入 | 按自然时长分组的视频提示词，每组最多 15 秒 |

## 表演技能的配合方式

`acting-skill` 与 `tig-acting-task` 都处理表演，但层级不同：

1. `acting-skill` 负责跨项目持续的角色身体与声音身份，以及最终可见表演适配。
2. `tig-acting-task` 负责单场戏中人物真正“在争取什么”和眼神如何执行策略。
3. 两者冲突时，单场策略与眼神任务以 `tig-acting-task` 为语义核心；跨场身体习惯和声音身份以已批准的 `acting-skill` 母版为连续性边界。
4. 最终由 `cinedance` 把两者压缩到当前镜头所需的信息，避免整段母版原样堆入提示词。

## 交接与回写

- 只保留一个资产主号。素材的用途和真实图位分开登记。视觉方案、表演母版、声音或镜头用图按原号关联。
- 交给导演的空间依据以镜场为准。固定地点规则可提议长期采用，逐镜变化仅保留在该镜。只在另有站位说明需求时参考 `tig-blocking-map`。
- 主流程只让 `cinedance` 编写视频提示词。镜头切入画面由已定的逐镜正式首帧控制。其他资料只按需查技术细节。
- 交接信息可在制作记录中共用。批准、修改原因、版本和影响范围通过现有项目记录追踪。

## 交接时需要的信息

### 给 project-visual-development

```text
VISUAL_DESIGN_REQUEST
project_id
script_version
bible_version
project_facts
world_and_time_facts
assets_and_states
script_visual_facts
relationships_and_dependencies
scripted_interactions
continuity_scope
approved_references
creative_decisions_required
stress_test_requirements
conflicts_and_TBD
prohibited_inventions
priority
```

`project-visual-development`完成视觉方向、系统和单资产设计审批后，负责生成`LIRA_ASSET_BRIEF`。本技能不得绕过它直接让LIRA补全视觉设计。

### 给 acting-skill

```text
ACTING_MASTER_REQUEST
character_id
scripted_biography_facts
relationships
physical_states
recurring_behavior_evidence
speaking_scenes
voice_channel_facts
TBD
```

### 给 tig-acting-task

```text
TIG_ACTING_TASK_REQUEST
scene_id
complete_scene_dialogue
all_present_characters
ending_beat
given_circumstances
approved_character_facts
```

### 给导演与镜场，另需站位说明时交给 tig-blocking-map

```text
BLOCKING_MAP_REQUEST
shot_or_scene_id
approved_location_frame
active_character_ids
scripted_position_facts
scripted_contact_or_path
required_crop_or_pose
```

### 给 CINEDANCE

```text
CINEDANCE_SHOT_INPUT
shot_or_clip_id
approved_active_asset_tags
location_zone_state
continuity_in/out
shot_ids_and_official_first_frames_in_order
relative_cut_times_and_end_states
approved_acting_task/adaptation
scripted_action_and_dialogue
production_cues
unresolved_blockers
```

## 禁止反向污染

- 视觉方案和图片提示词生成出的偶然颜色、纹理或物件，不自动成为剧本事实。
- 站位图为了构图添加的关系，不自动成为地点永久结构。
- 视频模型的偶然动作、道具或人物，不进入资产注册表。
- 下游输出只有在用户或指定审批者批准后，才能以 `APPROVED` 状态回写。
