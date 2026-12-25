# 上下游交接

## 调度中枢：project-production-hub

中枢是流程、文件、审批与版本的唯一管理者，不是视觉创作者。它提供当前阶段、输入版本、指定输出路径和审批状态；本技能返回`HUB_STAGE_RETURN`，由中枢决定登记为`READY_FOR_REVIEW`或`BLOCKED`。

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
recommended_stage_status
next_handoff
```

中枢不得把`PROPOSED_DESIGN`自动改成`APPROVED_DESIGN`，本技能也不得直接修改`项目状态.md`或推进阶段。

## 上游：script-asset-breakdown

首选输入为：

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
conflicts_and_TBD
prohibited_inventions
priority
```

本技能不得重新解释资产身份、删除状态或静默修复异常。发现遗漏时返回`ASSET_BREAKDOWN_FEEDBACK`，由上游更新基线。

## 下游：lira-image-prompts

只把`LIRA_ASSET_BRIEF`交给LIRA。职责关系：

```text
project-visual-development：批准前探索、批准后定义“资产长什么样”
lira-image-prompts：选择图片模型并把设计写成可执行提示词
```

LIRA提出的模型限制可以形成`DESIGN_FEASIBILITY_FEEDBACK`。视觉设计技能据此提出最小修改，但不能偷偷改变批准设计。

## 项目圣经

本技能输出`VISUAL_BIBLE_CANDIDATE`。项目圣经负责人审批后返回规则ID、版本和适用范围。本技能随后把批准规则绑定到资产定义与LIRA任务单。

## acting-skill与tig-acting-task

角色设计只提供身份、身体轮廓、服装、妆发和视觉状态。表演技能提供行为与声音。两者不得互相覆盖：视觉设计不根据情绪随意换脸、换体型或换服装；表演技能不重设计造型。

## tig-blocking-map

视觉设计提供批准地点帧、人物/道具尺寸和固定地标。Blocking技能决定当前画面的站位、朝向和轨迹。站位图中的临时关系不得成为地点永久结构。

## cinedance

视觉设计只提供当前镜头所需的批准规则、资产状态和视觉连续性。CINEDANCE负责第一帧、镜头位置、光学、运镜、动作时序、物理、逐镜头灯光和最终提示词。

## tig-scene-engine

视觉设计不审计剧情目标或结构。若设计需求暴露“状态变化没有叙事触发”“关键道具没有因果来源”等结构问题，只发送问题和证据给`tig-scene-engine`，不自行改剧本。

## 禁止反向污染

- 概念图中的偶然细节不自动成为批准设计。
- LIRA为适应模型而添加的词语不自动成为视觉规则。
- Blocking图中的临时站位不自动成为地点结构。
- Seedance生成中的偶然人物、道具、颜色或动作不回写项目圣经。
- 只有明确批准的变更才能从下游回写上游。
