# 输出结构

所有文字和结构化记录默认输出为Markdown文件。图片仍保存为PNG/JPG等媒体格式，并在Markdown中用相对路径引用。大型表格拆分为多个`.md`文件，并由`索引.md`统一链接；不默认生成XLSX、CSV或JSON。

每份文档建议包含：

```markdown
---
document_id: VIS-DOC-000
project_id: PROJECT-000
input_versions:
  script: v001
  bible: v001
document_version: v001
approval_status: PROPOSED
updated_at: YYYY-MM-DD
---

# 文档名称
```

## `VISUAL_DESIGN_SUMMARY`

```text
project_id
mode
input_versions
selected_direction
approval_status
locked_fact_count
proposed_rule_count
approved_rule_count
TBD_or_conflict_count
READY_FOR_LIRA_count
top_risks
next_approval
```

## `SOURCE_AND_LOCK_REGISTER`

`item_id, domain, statement, authority_type, source, scope, status, can_change, conflict_id`

## `VISUAL_DIRECTION`

`direction_id, name, visual_thesis, shared_world_core, world_differences, color_logic, material_logic, shape_logic, light_logic, asset_examples, production_cost, generation_risk, continuity_risk, recommendation, status`

## `VISUAL_RULE_CARDS`

`rule_id, name, domain, scope, status, source_or_reason, required_result, visible_proof, failure_condition, bound_assets, dependencies, version`

## `DESIGN_DECISION_REGISTER`

`decision_id, question, options, recommendation, selected_value, approval_source, approval_date, affected_rules, affected_assets, status`

## `ASSET_FAMILY_DEFINITIONS`

`family_id, asset_class, world_or_faction, master_design, inherited_rules, variation_axes, state_logic, representative_assets, prohibited_drift, status`

## `ASSET_DESIGN_DEFINITIONS`

`asset_id, state_id, family_id, locked_script_facts, approved_visual_design, inherited_rules, unique_differences, dimensions_or_scale, material_color_surface, required_views, scripted_interactions, continuity_scope, open_questions, status`

## `VISUAL_CONTINUITY_MATRIX`

`entity_id, scene_or_period, visual_state, inherited_identity, changed_layers, related_prop_location_vfx, continuity_in, continuity_out, evidence, status`

## `VISUAL_BIBLE_CANDIDATES`

`candidate_id, proposed_rule, domain, scope, repeated_use, visible_proof, failure_condition, bound_assets, source_design_decisions, approval_status`

## `LIRA_ASSET_BRIEF`

一项资产一个任务单：

```text
brief_id
task_status
asset_id
state_id
asset_class
asset_name
generation_goal
locked_script_facts
approved_visual_design
approved_bible_rules
identity_or_master_source
required_views
scripted_interactions
continuity_scope
must_preserve
exact_copy_if_any
stress_test_requirements
open_questions
prohibited_inventions
source_versions
```

`task_status`只能是：

- `READY_FOR_LIRA`：正式资产提示词；
- `CONCEPT_EXPLORATION`：只允许生成候选图；
- `NEEDS_CREATIVE_DECISION`：不能写正式提示词；
- `BLOCKED_BY_TBD`：必须先解决冲突或事实缺口。

LIRA自行负责模型路由、提示词结构和编辑策略，因此任务单不得预写Soul/NBP/GPT Image提示词，除非用户已经指定模型。

## `OPEN_QUESTIONS_AND_RISKS`

`item_id, type, severity, question_or_risk, evidence, affected_rules, affected_assets, decision_owner, temporary_handling, status`

## `REVISION_IMPACT`

`change_id, change_type, old_value, new_value, approval_source, affected_rules, affected_assets, reissue_LIRA_brief, rebuild_image_asset, affected_shots, action, status`
