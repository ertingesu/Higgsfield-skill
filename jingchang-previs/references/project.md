# 镜场项目的读写约定

完整例子见 [停笔.json](<../examples/停笔.json>)。读取旧版时先保留原文件。工作台的“保存项目”提供可编辑 JSON，导出 ZIP 中可选的只读清单无法还原布景。

## 只改需要的字段

- `version: 1`、`name`、`aspect`、`scenes`。画幅支持 16:9、9:16、2.39:1、1:1、4:3。改变画幅须重新看构图。场和镜按数组顺序剪辑。
- 场用 `id` 区分场次，`assetId` 关联真实地点号，多个场次可以共用同一地点号。新建一个地点先在一场搭好，复制到同地其他场次时保留位置、编号和颜色，给场次新的内部 id。布局改变后复核引用的其他场次。
- `type` 可为 living、office、cafe、bedroom、street、empty。time 为 day、dusk、night。w 和 d 为场地宽、深。定制空间从 empty 组合 wall、window、door。各段原点在内侧地面中心，局部 +Z 指向室内，width 控制米宽。门用 openAngle 0–110 度，0 表示关闭。
- 全局米制，X 向右，Y 向上，Z 指向俯视图下方。旋转 rot 以度计。演员初始朝 +Z，180 度面向 -Z。镜场内 id 使用字母、数字、下划线或短横线。请保留原始 `assetId` 和 `shotId`，勿用对象 id 顶替。
- `items` 中各对象有 id、kind、name、x、y、z、rot、scale、variant（0 到 3）、pose、hidden，可带 assetId。人物 kind 为 actor，color 为 #RRGGBB。不同角色不可同色。相同主号换装或改名保持颜色。无编号旧项目按姓名临时匹配，定稿前与主表核对同名异人。可用模型以 [model.js](<../studio/model.js>) 的 labels 为准。
- `shots` 中各镜有 id、shotId、name、kind、pos、to、lens、roll、desc。pos 是相机位置，to 是目标点，都为三个数字。lens 12–200 mm，按长边 36 mm 换算。roll 为度。duration 是整镜秒数，可保留三位小数。仅做灰模可不定镜长。若在本镜后主动收组，可写 `breakAfter: true`。
- `blocking` 用场内元素 id 作键，只覆盖本镜有变化的 x、y、z、rot、scale、pose、hidden、openAngle、heldBy、lookDown。未写字段继承场内基础值。**不会自动继承上镜覆盖**，应根据上镜切出状态设置下镜。复制机位后复查动作相位。

## 桌面动作的实用摆法

```json
{
  "lin": {"pose": "place", "rot": 180, "x": 0, "z": 0.646},
  "contract": {"heldBy": "lin"},
  "entry": {"openAngle": 95}
}
```

上例是镜 03 的 blocking 片段。stand 站立，sit 坐下，carry 持纸，stride 右脚跨步，place 俯身放纸，write 坐姿执笔。lookDown 正值低头。agreement 在 carry、stride、place 姿势下可用 heldBy 关联人物右手。pen 配 write。离手后解除关联，用物件的独立坐标放到桌面。胳膊、手指和笔尖的匹配必须看实际画面。

净桌 deskBare 原始桌面高 0.75 米。示例中周远和椅子在 z=-0.61，书写纸 sheet 在桌北。镜 03 协议悬空，镜 04 以后落在桌南。镜 06 门缝保留 3 度，镜 07 关闭。仅从同一视角看到重叠不足以证明接触，可临时换角度检查。复杂手势仍需补模型。
