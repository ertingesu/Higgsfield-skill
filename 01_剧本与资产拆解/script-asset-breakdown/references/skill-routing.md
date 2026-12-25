# 技能职责与路由

这套流程采用“一个结果、一个负责人”。上游技能提供已确认事实，下游技能不得反向改写剧本事实；下游产生的新创作决定只有批准后才能回写资产注册表或项目圣经。

## 唯一职责表

| 技能 | 唯一主责 | 本技能交给它什么 | 它必须返回什么 |
|---|---|---|---|
| `project-production-hub` | 项目阶段、中文目录/Markdown、审批门、版本、交接和状态回写 | `HUB_STAGE_RETURN`、产物路径、Blocker和下游交接包 | 阶段记录、审批状态、下一阶段工作区；不得改写拆解事实 |
| `script-asset-breakdown` | 完整剧本事实解析、实体去重、资产需求、状态/生命周期、隐式转场、异常、圣经种子、任务路由 | — | 资产基线与标准交接包 |
| `project-visual-development` | 把剧本事实发展为项目视觉系统、资产母设计、状态设计和视觉规则 | `VISUAL_DESIGN_REQUEST` | 批准候选、视觉规则和`LIRA_ASSET_BRIEF` |
| `tig-scene-engine` | Goal/Obstacle/Tactic/Reversal/Value Shift 的场景与序列结构审计或改写 | 原始场景、上下文、结构疑问 | 结构诊断或批准改稿；不得直接建立美术资产 |
| `acting-skill` | 角色长期表演母版、身体行为、声音母版、逐场可见表演适配 | 角色事实、关系、状态、出场场景 | acting master、voice master、scene adaptation |
| `tig-acting-task` | 从完整对话建立共享场景方向、人物 motive/goal/obstacle/tactic 和眼神任务 | 完整场景对白、角色关系、已批准角色事实 | `ACTING TASK`；不得写镜头、服装或资产外观 |
| `tig-blocking-map` | 从批准帧制作人物站位/朝向的几何示意图与连接块 | 批准地点帧、角色清单、所需站位事实 | `@staging_` 图生成提示与 connector block |
| `lira-image-prompts` | 人物、地点、道具、状态资产的图片生成/编辑提示词、模型路由与图片修复 | 由`project-visual-development`签发的`LIRA_ASSET_BRIEF` | 模型适配的图片提示词或编辑提示词 |
| `cinedance` | 使用批准资产、站位、表演和镜头意图生成最终 Seedance 提示词 | 当前镜头最小资产包、地点图、站位、表演、对白和连续性输入 | 单条自包含 Seedance 视频提示词 |

## 表演技能的配合方式

`acting-skill` 与 `tig-acting-task` 都处理表演，但层级不同：

1. `acting-skill` 负责跨项目持续的角色身体与声音身份，以及最终可见表演适配。
2. `tig-acting-task` 负责单场戏中人物真正“在争取什么”和眼神如何执行策略。
3. 两者冲突时，单场策略与眼神任务以 `tig-acting-task` 为语义核心；跨场身体习惯和声音身份以已批准的 `acting-skill` 母版为连续性边界。
4. 最终由 `cinedance` 把两者压缩到当前镜头所需的信息，避免整段母版原样堆入提示词。

## 重复或冲突技能

### Seedance 提示词

- `CINEDANCE HIGGSFIELD SKILL.md` 与其 `.skill` 包属于同一能力的源码/打包形态，只选一份作为执行规则。
- `higgsfield-seedance-prompt.skill` 与 `prompt-writter.skill` 的主体内容近乎重复，只保留一个即可。
- `Prompt-builder skill.md` 使用固定 Style Prefix 和固定约 15 秒骨架；它与“样式分布在各功能块”和 CINEDANCE 的按需结构存在冲突。
- 默认最终执行器：`cinedance`。
- 只有用户明确要求旧模板、固定 Style Prefix 或其 HTML shotlist 格式时，才单独使用 `Prompt-builder`。
- 不得把多个视频提示词技能的硬规则拼成一条提示词。

### Blocking

`tig-diagram.skill` 内实际打包的是 `tig-blocking-map`，与 `tig-blocking-map.skill` 重复。默认只使用 `tig-blocking-map.skill`。

## 项目圣经的职责边界

`project-production-hub`负责“项目圣经批准、版本冻结、规则冲突记录和跨模块回写”的流程治理。因此：

- 本技能生成 `PROJECT_BIBLE_SEED`，不生成最终硬锁。
- `project-visual-development`产生项目视觉系统、资产设计方案和视觉圣经候选；批准结果可回写人物、地点、道具、VFX和视觉规则。
- `lira-image-prompts`只把批准设计转成图片生成/编辑提示词；其生成结果必须审核后才能成为批准资产。
- `acting-skill` / `tig-acting-task` 产生表演与声音规则；批准结果可回写角色行为与声音母版。
- `tig-blocking-map` 产生场景站位几何；只有反复成立的空间事实才回写圣经，单镜头站位留在镜头卡。
- `cinedance` 暴露的反复生成失败可成为新圣经候选，但不能自行修改旧规则。

最终批准、版本号、修改原因、影响镜头和是否重做，由`project-production-hub`登记；规则内容仍来自对应专业技能，批准权仍属于用户或明确指定的审批者。

## 给project-production-hub的阶段返回

```text
HUB_STAGE_RETURN
stage: S01
producer: script-asset-breakdown
input_script_version
files_written
stable_ids_created
blockers
qa_status
recommended_stage_status
next_handoff
```

中枢只据此更新状态、版本和交接，不得修改`SCRIPT_FACT`、资产身份、状态转换或异常结论。

## 标准交接包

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

### 给 tig-blocking-map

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
approved_blocking_or_staging_tag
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
