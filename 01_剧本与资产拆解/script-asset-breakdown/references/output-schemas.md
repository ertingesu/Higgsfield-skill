# 输出结构

默认所有结构化输出均为Markdown文件。不得默认生成CSV、XLSX或JSON；只有用户明确要求时才导出其他格式。完整多集项目按集数或资产类别拆分文件，使用稳定ID和Markdown相对链接建立关系。

每份Markdown文档建议使用：

```markdown
---
document_id: DOC-000
project_id: PROJECT-000
source_version: script-v001
document_version: v001
status: PROPOSED
updated_at: YYYY-MM-DD
---

# 文档名称

## 摘要

## 数据表

| 稳定ID | 字段 | 状态 | 来源 |
|---|---|---|---|
```

长表超过单文件可读范围时，例如按`第01集.md`、`第02集.md`拆分，并在`索引.md`中链接。不得仅用颜色表达状态。

## 必备Markdown文档与表

### `Scenes`

`episode_id, scene_id, script_scene_no, heading_raw, location_id, zone_id, time_of_day, time_layer, characters, source_range, summary, flags`

### `Subscenes`

`subscene_id, parent_scene_id, trigger_text, change_type, location_zone, characters, evidence`

### `Beats`

`beat_id, subscene_id, event, state_change, asset_ids, clip_flags, source_range`

### `Assets`

`asset_id, asset_type, canonical_name, aliases, description_facts, first_appearance, last_appearance, reuse_scope, status, source_authority, evidence, notes`

### `CharacterStates`

`character_id, state_id, state_name, visual_changes, wardrobe_id, makeup_injury, body_condition, controller, consciousness_state, voice_identity, onset, persist_until, end_trigger, asset_required, evidence`

### `StateTransitions`

`transition_id, entity_id, from_state, trigger_event, transition_state, to_state, onset_scene, persist_until, end_trigger, reversible, asset_required, evidence`

### `Locations`

`location_id, canonical_name, aliases, master_structure, fixed_elements, entrances_exits, source_authority, first_appearance, evidence, gaps`

### `LocationZones`

`zone_id, location_id, zone_name, adjacency, anchors, access_path, action_use, evidence`

### `LocationStates`

`location_state_id, location_or_zone_id, time, weather, damage, occupancy, lighting_fact, onset, persist_until, evidence`

### `PropLifecycle`

`prop_id, state_id, container_id, contents, quantity, owner_or_location, acquired_at, transferred_at, used_or_consumed_at, damaged_or_destroyed_at, final_state, evidence`

### `Crowds`

`crowd_id, class, faction, scale, representative_look, featured_members, formation_id, density_layers, scenes, evidence`

### `VFXSystems`

`vfx_id, owner_or_source, base_form, color_fact, motion, activation, contact_effect, dissipation, strength_level, environment_effect, bible_candidate, evidence`

### `Graphics`

`graphic_id, carrier, exact_copy, language, legibility, front_back, period_constraint, closeup_required, scenes, copy_status, evidence`

### `AudioChannels`

`audio_id, voice_identity, body_carrier, channel, language_accent, voice_state, scenes, fixed_description_status, evidence`

### `ProductionCues`

`cue_id, scene_or_beat_id, cue_type, cue_text, downstream_owner, asset_impact, evidence`

### `Dependencies`

`dependency_id, source_asset, relation, target_asset, condition, affected_scenes, risk_if_missing`

### `Gaps`

`gap_id, type, severity, question, conflicting_evidence, affected_assets, affected_scenes, owner_to_confirm, temporary_handling, status`

### `ProjectBibleSeed`

`seed_id, classification, domain, statement, scope, evidence, repeated_occurrences, bound_assets, confidence, decision_owner, approval_status`

其中 `classification` 只能是：`SCRIPT_FACT, BIBLE_CANDIDATE, CREATIVE_DECISION_REQUIRED, CONFLICT_OR_UNKNOWN`。本表是圣经种子，不是已批准的项目圣经。

### `StressTestRequirements`

`test_id, asset_ids, scripted_requirement, evidence, test_context, required_visible_result, fail_signs, execution_owner, priority, status`

本技能不编写测试图或视频提示词；`execution_owner` 必须路由到相应下游技能。

### `Changes`

仅 `UPDATE_AUDIT` 必需：`change_id, change_type, old_evidence, new_evidence, affected_ids, affected_scenes_or_clips, rebuild_required, recommendation, status`。

### `ClipAssetManifest`

大型项目或进入分镜后使用：`clip_id, episode_scene_beat, active_character_states, location_zone_state, props_and_states, crowd_formation, vfx_levels, graphics, audio_channels, continuity_in, continuity_out, unresolved_gaps`。

## 汇总页

`EXECUTIVE_SUMMARY` 至少说明：范围、模式、版本、集/场/子场/节拍数量、资产分类数量、状态版本数量、Blocker/Major 数量、最主要重做风险、下一步。

不要只给统计数字；列出优先级最高的 5–10 个问题及其影响。

## 下游任务包

### `ASSET_BUILD_TASK`

```text
task_id
asset_id/state_id
asset_class
required_facts
reference_sources
required_views_or_tests
continuity_scope
must_preserve
must_not_invent
open_questions
priority
```

### `VISUAL_DESIGN_REQUEST`

交给`project-visual-development`，不直接交给LIRA：

```text
request_id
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

本技能只填写剧本事实、已批准规则和需要设计的问题，不填写最终综合色彩、材质、造型或图片提示词。`project-visual-development`完成设计审批后，再生成`LIRA_ASSET_BRIEF`。

### `DOWNSTREAM_HANDOFF`

`handoff_id, destination_skill, task_type, source_ids, locked_facts, prohibited_inventions, open_questions, expected_return, priority, blocking_status`。

每条交接必须只有一个 `destination_skill`。多个下游技能需要同一事实时，分别建立交接，不允许共同拥有一个输出。

## 状态值

统一使用：

```text
TBD
INFERRED
PROPOSED
APPROVED
REJECTED
RETIRED
BLOCKED_BY_TBD
```

推断、提案和批准不可混用。任何 `APPROVED` 必须能指出批准来源。
