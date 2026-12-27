# 上下游交接

## 在 V3 交接设计

统一入口维护阶段和版本，视觉技能依据实际采用的设计和素材调用 LIRA。设计建议、用户确认、自动采用必须可区分。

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

## 导演、镜场和 CINEDANCE

视觉设计提供地点、人物、道具、状态及固定地标。导演在同一镜场项目排戏、定机位与切入画面。单镜临时站位不回写地点结构。另需站位说明时查 `tig-blocking-map`。

04 由 LIRA 按本镜首帧灰模和实际参考写图片编辑词。05 由 CINEDANCE 按任务时码调用各镜正式首帧，写镜内动作、运镜、声音和切镜，沿用导演定稿。

## tig-scene-engine

视觉设计不审计剧情目标或结构。若设计需求暴露“状态变化没有叙事触发”“关键道具没有因果来源”等结构问题，只发送问题和证据给`tig-scene-engine`，不自行改剧本。

## 禁止反向污染

- 概念图中的偶然细节不自动成为批准设计。
- LIRA为适应模型而添加的词语不自动成为视觉规则。
- Blocking图中的临时站位不自动成为地点结构。
- Seedance生成中的偶然人物、道具、颜色或动作不回写项目圣经。
- 只有明确批准的变更才能从下游回写上游。
