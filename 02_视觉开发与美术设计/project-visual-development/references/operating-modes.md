# 运行模式

## `CONCEPT_EXPLORE`

适用于还没有确定视觉方向的项目。

1. 读取`VISUAL_DESIGN_REQUEST`并冻结所有不可改事实。
2. 找出真正需要创作决定的问题。
3. 生成2–3个整体视觉方向，而不是为每项资产各自随机提案。
4. 用相同维度比较各方案：主题适配、世界区别、资产统一、生成稳定性、制作成本和主要风险。
5. 推荐一个方向并说明理由，但保持`PROPOSED`，等待批准。

输出重点：`OPTION_COMPARISON`、`RECOMMENDED_SELECTION`、`DECISIONS_REQUIRED`。此模式不能产生正式`READY_FOR_LIRA`任务单，只能产生`CONCEPT_EXPLORATION`任务。

## `SYSTEM_DESIGN`

适用于视觉方向已经明确或已选择。

1. 把整体方向发展为项目级颜色、材质、形状、光线和图形语言。
2. 建立世界、阵营、地点类别和时间层之间的差异矩阵。
3. 建立角色、地点、道具、VFX和图文资产家族。
4. 把状态变化挂到母设计，避免每个状态重新设计身份。
5. 生成规则卡、连续性矩阵和项目圣经候选。
6. 标出需要单资产阶段进一步决定的问题。

如果用户只“选择了方案”但尚未批准细节，系统规则仍可以是`SELECTED_FOR_DEVELOPMENT`，不得误标为`APPROVED`。

## `ASSET_DEFINITION`

适用于把已选视觉系统落实到具体资产。

每项资产按以下顺序处理：

1. 继承项目、世界、阵营和资产类别规则。
2. 锁定母身份或母结构。
3. 只设计当前资产独有的差异。
4. 绑定状态、剧本互动和需要的视图。
5. 检查是否与其他资产发生尺寸、材质、颜色、年代或功能冲突。
6. 通过审批门后生成`LIRA_ASSET_BRIEF`。

批量工作时，先定义代表性母资产，再扩展同类资产；不要让每一项从零开始。

## `REVISION_AUDIT`

适用于剧本、项目圣经、视觉方向或批准资产发生变化。

保持稳定ID，只输出：

```text
RULE_ADDED
RULE_REMOVED
RULE_MODIFIED
ASSET_DEFINITION_CHANGED
STATE_ADDED
STATE_RETIRED
REFERENCE_REPLACED
CONFLICT_INTRODUCED
LIRA_BRIEF_REISSUE_REQUIRED
GENERATED_ASSET_REBUILD_REQUIRED
SHOT_IMPACT
```

每项变更记录旧值、新值、批准来源、受影响资产/状态、是否重发LIRA任务、是否需要重做图片或视频镜头。删除的规则和资产标记`RETIRED`，不得复用旧ID。
