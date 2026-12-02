# 代码重构计划

## 引用文档
temp\qq_readers\claude_qq_reader_ssr_card_guide.md,temp\qq_readers\gemini_qq_reader_ssr_card_guide.md,temp\docs_v5\*.md, 这些文档是参考的，不是必须的。需要根据当前项目的具体需求来调整。
参考图片 temp\qq_readers\PixPin_2026-12-02_13-52-07.jpg, temp\qq_readers\1C4C67F65A8C0CACE9C40475B210E21E.jpg, temp\qq_readers\20261129093108_48_2.jpg

## 重构目标
1.是否需要使用 IndexedDB 来存储用户数据，IndexedDB 可以用来存储图片吗？存图片会不会占用空间？先用
2.编辑器优先；不做 PNG 导出与移动端。
3.设计指导文件：temp\refero_styles\DESIGN_Awesomic.md
4.引入 shadcn/ui 组件库；
5.编辑器，全屏三栏，占满 `100% × 100vh`，可以吗？
6.使用 IndexedDB，需要建立数据模型吗？
7.卡牌层级

### 7.0 说明
左栏按分组展示；组内按视觉上层在前（z-index 从高到低）。选中图层时，右栏「图层属性」分区展示该层字段；取消选中时该分区显示空状态。`front.graffiti` 不使用 `imageField`，它的图片/文本内容统一放在 `front.graffiti` 联合类型里，由属性面板切换模式。

### 7.1 正面图层

| Layer ID | 名称 |
| :--- | :--- |
| `front.badges` | 元素属性圆形徽章 |
| `front.info` | 星级/名字/台词 |
| `front.glare` | 玻璃高光 |
| `front.leaves` | 飘落树叶 |
| `front.holoB` | 镭射 B |
| `front.holoA` | 镭射 A |
| `front.pet` | 小动物 |
| `front.character` | 角色立绘 |
| `front.graffiti` | 涂鸦大字 |
| `front.bgDots` | 深蓝网点 |
| `front.bgImage` | 背景图（立绘放大） |
| `front.innerFrameFront` | 内框前景 |
| `front.bottomPanel` | 底部弧形面板 |
| `front.innerFrame` | 内框底 |
| `front.metalRim` | 包边金属框 |
| `front.baseBorder` | 底座边框 |
| `front.glow` | 外发光 |

### 7.2 卡背图层

| Layer ID | 名称 |
| :--- | :--- |
| `back.goldSheen` | 金色流光 |
| `back.glare` | 玻璃高光 |
| `back.infoBar` | 底部信息条 |
| `back.quote` | 卡背台词 |
| `back.avatar` | 头像 |
| `back.logoGlow` | Logo 柔光 |
| `back.logoSub` | Logo 字标 |
| `back.logo` | Logo 徽记 |
| `back.innerLine` | 内细线 + 角徽 |
| `back.ornaments` | 深蓝底 + 祥云 + 放射线 + 角饰 |
| `back.goldRim` | 金色包边 |
| `back.baseRings` | 底座双圈 |
| `back.glow` | 外发光 |

> `back.emblem`（金环 + 白圆）需要。

### 7.3 图片字段映射

| Layer ID | 图片字段 |
| :--- | :--- |
| `front.character` | `front.characterImage` |
| `front.graffiti` | `front.graffiti.image`（仅图片模式） |
| `front.pet` | `front.petImage` |
| `back.logo` | `back.logoImage` |
| `back.logoSub` | `back.logoSubImage` |
| `back.avatar` | `back.avatarImage` |

> `front.graffiti` 不在 `ImageField` 联合里：图片模式存 `front.graffiti.image`，文本模式存 `front.graffiti.text`，两者互斥。
> `front.bgImage` 复用 `front.characterImage`，不新增图片字段；`front.bgDots` 为纯 CSS 网点，无图片字段。
> `front.badges` 没有图片字段：`front.badgesElement` 只存 7 种元素枚举，logo 由组件 `ELEMENT_LOGOS` 映射内置素材；圆形背景色存 `front.badgesLogoBg`。


## 7.4 GenShinCard 集成

- 涂鸦层：`front.graffiti` 传 `{ kind: 'image', src }` 或 `{ kind: 'text', text }`；文本模式由组件用 CSS 纵向排版渲染（`writing-mode: vertical-rl`），不接受 SVG 文件。
- 背景拆分：`front.bgImage`，`front.bgDots`；网点不跟随背景图位移。
- 角色立绘、背景图片推拽，要不要再弹窗大图拖拽，或者侧边栏显示自定义控件拖拽。
- 卡牌可以缩放。

### 7.5 编辑器 UI 布局

```text
┌──────────────────────────────────────────────────────────────┐
│ ← 卡牌管理   项目名 [可编辑]   已保存   ↶ ↷   导入  导出   编辑/预览 │
├──────────────┬──────────────────────────────┬────────────────┤
│ 图层          │  正面 | 背面    50% 100% 150% │ 图层属性        │
│              │                              │  选中后显示字段  │
│ 信息          │      ┌──────────────┐        │                │
|  卡片信息      │                              │                │
│  徽章         │      │              │        │                │
│  星级/台词    │      │   卡牌主体     │        │                 │
│ 特效          │      │   420px      │        │                │
│  高光/树叶    │      │              │        │                 │
│  镭射 A/B     │      └──────────────┘        │                │
│ 内容          │                              │                │
│  立绘/涂鸦    │                              │                │
│ 框架          │                              │                │
│  内框/包边    │                              │                │
└──────────────┴──────────────────────────────┴────────────────┘
```

不想编辑和预览分开，想要编辑器实时预览。
当前项目的卡牌尺寸为 324px * 530px


### 7.6 左栏图层

- 按“信息 → 特效 → 内容 → 框架”分组；组内视觉上层在前。
- 每行：图层名 + 显隐眼睛；选中行高亮。
- 只有当前面的图层；正/反面 Tab 切换时同步切换左栏。
- 不提供拖拽排序、增删、锁定。

### 7.7 中栏画布

- 顶部：正面/背面 Tab、缩放（50% / 75% / 100% / 125% / 150%）。
- 深色画布：近黑底 + 细点阵 + 轻微暗角；卡片 `420px` 宽，居中。
- 中栏 `overflow: auto`；画布缩放后仍保持卡片居中。
- 画布可双向滚动；全部关闭时保持常规居中留白。
- 拖拽移动、`Alt + 滚轮` 缩放。
- 卡片可倾斜/翻面；点击翻面同步回 Tab。

### 7.8 右栏属性

右栏为单栏滚动，按「信息/图层属性」两个分区排列，不使用 Tab；分区标题常驻。

- **卡片信息**：名称、台词、星级（1–5 分段按钮）、星星对齐（左/中/右图标分段按钮）、题材（v1 只有 `anime`，`real` 置灰）。五档星级（1=B、2=A、3=S、4=SR、5=SSR）。
- **图层属性**：有选中图层时展示该层字段；图片层提供“上传/替换”“重置图层”；涂鸦层提供“图片 / 文本”模式切换（图片模式上传替换，文本模式直接输入文字）；无选中时分区内显示空状态。
- **元素徽章**：`front.badges` 用下拉选择 7 种元素属性（风/岩/雷/草/水/火/冰），默认岩；圆形盒尺寸与位置固定，不开放位移。
- 圆形背景色用 `input[type=color]` + hex 输入，写入 `front.badgesLogoBg`；元素 Logo 不做上传，由 `badgesElement` 映射内置素材。
- **角色立绘**：不提供超出卡片开关。
- “重置图层”删除该层的 override，回到模板默认。
- 图片上传放在图层属性里；不做独立素材库页面。

### 7.9 素材复制

从 `temp/images` 复制到 `public/demo/`（不修改 `temp/`）：

| 源文件 | 目标 | 用途 |
| :--- | :--- | :--- |
| `mihoyo-2.png` | `public/demo/albedo.png` | 正面立绘（透明底，2154×1320） |
| `image (4).png` | `public/demo/element-logo.png` | 元素属性 Logo 占位图（透明底，2860×3060）；7 种元素暂时共用 |
| `image (3).png` | `public/demo/genshin-emblem.png` | 卡背主徽记（透明底，2446×2446），需要可以替换 |
| `image (2).png` | `public/demo/genshin-wordmark.png` | 卡背 Logo 字标（透明底，3840×1453） |
| `albedo-avatar.webp` | `public/demo/albedo-avatar.webp` | 卡背头像 |

### 7.10 种子数据

首次启动且库为空时创建一个示例项目：

| 字段 | 值 |
| :--- | :--- |
| 项目名 | 阿贝多 |
| 卡名 | 阿贝多 |
| 台词 | 想要探索世界的本源？那我们就是同路人了。 |
| 星级 | 5 |
| 题材 | anime |
| 元素徽章元素 | 岩（geo） |
| 元素徽章背景色 | `#1f2a44` |
| 正面立绘 | `/demo/albedo.png` |
| 正面涂鸦 | image (4).png \ 纯文本「原神」（纵向） |
| 小动物 | 不设置 |
| 卡背主徽记 | `/demo/genshin-emblem.png` |
| 卡背字标 | `/demo/genshin-wordmark.png` |
| 卡背头像 | `/demo/albedo-avatar.webp` |
| 卡背台词 | 同正面 |