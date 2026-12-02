# 代码重构计划（v1：纯前端卡牌编辑器）

> 状态：已逐项确认（2026-12-02）。本文档覆盖 `temp/docs_v5/*.md` 与旧版计划中的冲突项，冲突处以本文为准。

## 0. 参考

- 参考文档：`temp/qq_readers/claude_qq_reader_ssr_card_guide.md`、`temp/qq_readers/gemini_qq_reader_ssr_card_guide.md`、`temp/docs_v5/*.md`。这些只作参考，不是必须遵守的规格。
- 参考图片：`temp/qq_readers/PixPin_2026-12-02_13-52-07.jpg`、`temp/qq_readers/1C4C67F65A8C0CACE9C40475B210E21E.jpg`、`temp/qq_readers/20261129093108_48_2.jpg`。
- 设计参考：`temp/refero_styles/DESIGN_Awesomic.md`。

## 1. 范围

### 1.1 v1 做

- 编辑器优先，先实现前端界面、图层效果与交互。
- 保留现有页面与路由，新增全屏 `/editor`。
- 数据驱动卡牌组件、图层显隐/属性、文本排版、撤销/重做。
- 内置阿贝多示例数据，素材复用 `apps/web/public/assets/genshin/`。

### 1.2 v1 不做

- 不做 IndexedDB、localStorage、自动保存、保存状态、导入、导出。
- 不做图片上传、图片压缩、素材库、object URL 管理。
- 不做 PNG 导出、移动端、触摸拖拽、陀螺仪。
- 不做画布内图层拖拽、弹窗大图拖拽、图层增删/排序/锁定。
- 不做公开卡册、后端、登录、分享。
- 不引入 Tailwind、shadcn/ui；现有页面 CSS 不动。
- 不引入测试框架；只做类型检查、ESLint 与浏览器手动冒烟。
- 不主动执行构建命令。

## 2. 路由与入口

| 路由 | 页面 | 说明 |
| :--- | :--- | :--- |
| `/` | 首页 | 保持现状 |
| `/studio` | Studio | 保持现有 3D 演示，不改 |
| `/templates` | 模板库 | 保持现状 |
| `/manage` | 卡牌管理 | 保持现有静态表格 |
| `/editor` | 卡牌编辑器 | 新增，独立全屏，单项目，无 `:id` |

- `/editor` 是顶层路由，不套 `RootLayout`，不渲染 Navbar/Footer，根容器 `100% × 100dvh`。
- Navbar 中间四项保持不动：首页、工坊 Studio、模板库、卡牌管理。
- Navbar 右上角原「体验工坊」按钮改为「打开编辑器」，指向 `/editor`。
- `/manage` 的「新建卡牌」改跳 `/editor`；「进入工坊」仍跳 `/studio`。
- 编辑器顶栏「返回」跳 `/manage`。
- 无存储，刷新 `/editor` 后回到默认示例数据；`/manage` 仍为静态展示。

## 3. 技术栈与状态

### 3.1 技术栈

- React 19 + Vite 8 + TypeScript strict（现有工程）。
- UI：Radix UI 无样式原语 + sonner；不引入 Tailwind/shadcn。
- 图标：lucide-react（已有）。
- 新编辑器使用新的数据驱动卡牌组件；`GenshinSSRCard` 保持给 Studio 使用。

### 3.2 状态模型

不使用 `CardDocument / schemaVersion / templateId / ImageRef` 那套存储型文档模型。使用扁平内存状态：

```ts
export type CardSide = 'front' | 'back';
export type StarLevel = 1 | 2 | 3 | 4 | 5;
export type StarsAlign = 'left' | 'center' | 'right';
export type SubjectType = 'anime' | 'real';
export type ElementType =
  | 'anemo' | 'geo' | 'electro' | 'dendro' | 'hydro' | 'pyro' | 'cryo';

export type Graffiti =
  | { kind: 'image'; src: string }
  | { kind: 'text'; text: string };

export type TextSlot = 'prefix' | 'name' | 'quote' | 'graffiti' | 'backQuote';

export interface TextStyle {
  fontSize: number;      // 8..72 px
  color: string;
  fontWeight: 400 | 500 | 600 | 700 | 800;
  letterSpacing: number; // -2..10 px
  lineHeight: number;    // 0.8..2.4
  align: 'left' | 'center' | 'right';
}

export interface CardData {
  prefix: string;
  name: string;
  quote: string;
  stars: StarLevel;
  starsAlign: StarsAlign;
  subject: SubjectType;
  badgesElement: ElementType;
  badgesLogoBg: string;
  graffiti: Graffiti;
  characterImage: string;
  petImage?: string;
  backLogoImage: string;
  backLogoSubImage: string;
  backAvatarImage: string;
  textStyles: Record<TextSlot, TextStyle>;
}

export interface LayerOverride {
  visible?: boolean;
  opacity?: number;   // 0..1
  intensity?: number; // 0..1
  x?: number;         // px
  y?: number;         // px
  scale?: number;     // 0.2..4
  rotation?: number;  // -180..180 deg
  blur?: number;      // px，仅 front.bgImage
}

export type LayerOverrides = Partial<Record<LayerId, LayerOverride>>;

export interface EditorDoc {
  projectName: string;
  card: CardData;
  overrides: LayerOverrides;
}
```

- 图片字段就是 URL 字符串，组件直接使用。
- `back.quote` 文案复用 `card.quote`；排版使用 `textStyles.backQuote`，独立于正面台词。
- `projectName` 只存在 `EditorDoc`，不进入撤销历史。

### 3.3 撤销/重做

- 内存历史，上限 50 步；`past / present / future` 保存 `{ card, overrides }`。
- 不记录项目名、选中层、缩放、正反面、折叠状态。
- 文本输入、开关、星级、对齐、元素属性等普通修改提交一步。
- 滑杆一次拖动合并为一步：`beginGesture()` 记录起点，`endGesture()` 入栈。
- 撤销/重做按钮 + `Ctrl/Cmd+Z`、`Shift+Ctrl/Cmd+Z`；刷新清空。

## 4. 编辑器布局

```text
┌──────────────────────────────────────────────────────────────────────┐
│ ← 返回   项目名 [可编辑]   已保存(无)   ↶ ↷   正面|背面   50% 100% 150% │
├────────────────┬──────────────────────────────────┬──────────────────┤
│ 卡片信息        │                                  │ 卡片信息 / 图层属性 │
│ 信息            │        深色画布 + 点阵             │                  │
│  徽章           │                                  │  选中后展示字段    │
│  星级/名字/台词  │          ┌────────────┐          │                  │
│ 特效            │          │  324×530   │          │                  │
│  ...           │          │   卡牌主体   │          │                  │
│ 内容            │          └────────────┘          │                  │
│  ...           │                                  │                  │
│ 框架            │                                  │                  │
│  ...           │                                  │                  │
└────────────────┴──────────────────────────────────┴──────────────────┘
```

- 编辑器根容器：`width: 100%; height: 100dvh;`。
- 顶栏 `56px`；左栏 `260px`；右栏 `320px`；中栏自适应。
- 最小按 `1200px` 桌面宽度设计；更窄时左右栏固定，只有中栏横向滚动。

### 4.1 顶栏

从左到右：

- 返回：跳 `/manage`。
- 项目名：行内输入，失焦/Enter 生效；只存内存。
- 撤销 / 重做。
- 正面 / 背面切换。
- 缩放：`50% / 75% / 100% / 125% / 150%`，`100%` 对应卡牌 `324px` 宽。
- 不显示保存状态、导入、导出、编辑/预览切换。

### 4.2 左栏

- 顶部是「卡片信息」独立条目，与「信息 / 特效 / 内容 / 框架」四个分组同级。
- 四个分组可折叠，默认全部展开；折叠状态只存在 UI，不进撤销。
- 单选模型：点「卡片信息」清空图层选中；点图层取消「卡片信息」选中。
- 默认选中「卡片信息」。
- 每行图层：图层名 + 显隐眼睛；选中行高亮。
- 只显示当前面的图层；正面/背面切换时同步切换左栏。
- 若当前选中层不属于新面，自动切回「卡片信息」。
- 不提供拖拽排序、增删、锁定。

### 4.3 中栏

- 深色画布：近黑底 + 细点阵 + 轻微暗角；卡片是唯一高饱和主体。
- 卡牌 `324 × 530`，居中显示。
- 中栏 `overflow: auto`；缩放后仍保持卡片居中。
- 卡片悬停倾斜、点击翻面；翻面与顶栏「正面/背面」同步。
- 没有画布内图层拖拽、没有交互开关、没有拖拽选中框。
- 图层位置只通过右栏滑杆调整。

### 4.4 右栏

右栏为单栏滚动，按选择上下文切换，不同时显示两套内容：

- 选中「卡片信息」：显示卡片信息表单。
- 选中图层：显示该图层属性。
- 都没有：显示空状态。

**卡片信息表单**：

- 称号（前缀）。
- 名字。
- 台词。
- 星级：1–5 分段按钮。
- 星星对齐：左 / 中 / 右分段按钮；只影响星星那一行。
- 题材：`anime` 可选，`real` 置灰。

**图层属性**：

- 框架层：显隐、透明度、强度。
- 特效层：显隐、透明度或强度。
- 图片/内容层：显隐、透明度、x、y、缩放、旋转。
- `front.bgImage` 额外提供模糊。
- 信息/徽章层：显隐、透明度。
- `front.info` 额外提供称号 / 名字 / 台词三段排版。
- `front.graffiti` 文本模式提供涂鸦排版，图片模式显示内置示例图。
- `back.quote` 提供独立排版。

## 5. 卡牌图层

### 5.1 分组

左栏按「信息 → 特效 → 内容 → 框架」分组；组内按视觉上层在前（z-index 从高到低）。分组是语义分组，不代表全局渲染顺序；实际渲染顺序以 5.2 / 5.3 的表格顺序为准（表格从上到下 = 视觉从上到下）。

| 分组 | 正面 | 卡背 |
| :--- | :--- | :--- |
| 信息 | `front.badges`、`front.info` | `back.infoBar`、`back.quote` |
| 特效 | `front.glare`、`front.leaves`、`front.holoB`、`front.holoA`、`front.glow` | `back.goldSheen`、`back.glare`、`back.logoGlow`、`back.glow` |
| 内容 | `front.pet`、`front.character`、`front.graffiti`、`front.bgImage`、`front.bgDots` | `back.avatar`、`back.logoSub`、`back.logo` |
| 框架 | `front.innerFrameFront`、`front.bottomPanel`、`front.innerFrame`、`front.metalRim`、`front.baseBorder` | `back.emblem`、`back.innerLine`、`back.ornaments`、`back.goldRim`、`back.baseRings` |

### 5.2 正面图层（17 层）

| Layer ID | 名称 | 分组 | 可编辑字段 | 图片字段 |
| :--- | :--- | :--- | :--- | :--- |
| `front.badges` | 左上徽章组 | 信息 | visible, opacity | — |
| `front.info` | 称号/名字/台词/星级 | 信息 | visible, opacity + 三段排版 | — |
| `front.glare` | 玻璃高光 | 特效 | visible, intensity | — |
| `front.leaves` | 飘落树叶 | 特效 | visible, opacity | — |
| `front.holoB` | 镭射 B | 特效 | visible, opacity | — |
| `front.holoA` | 镭射 A | 特效 | visible, opacity | — |
| `front.pet` | 小动物 | 内容 | visible, opacity, x, y, scale, rotation | `petImage` |
| `front.character` | 角色立绘 | 内容 | visible, opacity, x, y, scale, rotation | `characterImage` |
| `front.graffiti` | 涂鸦大字 | 内容 | visible, opacity, x, y, scale, rotation + 涂鸦排版 | `graffiti.image`（仅图片模式） |
| `front.bgDots` | 深蓝网点 | 内容 | visible, opacity | — |
| `front.bgImage` | 背景图（立绘放大） | 内容 | visible, opacity, x, y, scale, blur | 复用 `characterImage` |
| `front.innerFrameFront` | 内框前景 | 框架 | visible, opacity | — |
| `front.bottomPanel` | 底部弧形面板 | 框架 | visible, opacity | — |
| `front.innerFrame` | 内框底 | 框架 | visible, opacity | — |
| `front.metalRim` | 包边金属框 | 框架 | visible, opacity, intensity | — |
| `front.baseBorder` | 底座边框 | 框架 | visible, opacity | — |
| `front.glow` | 外发光 | 特效 | visible, intensity | — |

### 5.3 卡背图层（14 层）

| Layer ID | 名称 | 分组 | 可编辑字段 | 图片字段 |
| :--- | :--- | :--- | :--- | :--- |
| `back.goldSheen` | 金色流光 | 特效 | visible, intensity | — |
| `back.glare` | 玻璃高光 | 特效 | visible, intensity | — |
| `back.infoBar` | 底部信息条 | 信息 | visible, opacity | — |
| `back.quote` | 卡背台词 | 信息 | visible, opacity + 独立排版 | — |
| `back.avatar` | 头像 | 内容 | visible, opacity, x, y, scale | `backAvatarImage` |
| `back.logoGlow` | Logo 柔光 | 特效 | visible, intensity | — |
| `back.logoSub` | Logo 字标 | 内容 | visible, opacity, x, y, scale, rotation | `backLogoSubImage` |
| `back.logo` | Logo 徽记 | 内容 | visible, opacity, x, y, scale, rotation | `backLogoImage` |
| `back.emblem` | 金环 + 白圆 | 框架 | visible, opacity | — |
| `back.innerLine` | 内细线 + 角徽 | 框架 | visible, opacity | — |
| `back.ornaments` | 深蓝底 + 祥云 + 放射线 + 角饰 | 框架 | visible, opacity | — |
| `back.goldRim` | 金色包边 | 框架 | visible, opacity, intensity | — |
| `back.baseRings` | 底座双圈 | 框架 | visible, opacity | — |
| `back.glow` | 外发光 | 特效 | visible, intensity | — |

> `back.emblem` 保留，作为不可编辑的框架层，内部承载 `back.logo` 与 `back.logoSub`。
> 卡背不设信息条标题；`back.quote` 文案复用正面台词。

### 5.4 图片字段映射

| Layer ID | 图片字段 |
| :--- | :--- |
| `front.character` | `characterImage` |
| `front.graffiti` | `graffiti.image`（仅图片模式） |
| `front.pet` | `petImage` |
| `back.logo` | `backLogoImage` |
| `back.logoSub` | `backLogoSubImage` |
| `back.avatar` | `backAvatarImage` |

- `front.bgImage` 复用 `characterImage`，不新增图片字段。
- `front.bgDots` 为纯 CSS 网点，无图片字段。
- `front.badges` 无图片字段：元素 Logo 由 `badgesElement` 映射内置素材，背景色写 `badgesLogoBg`。

### 5.5 裁切与发光

- 卡面统一 `overflow: hidden`，所有图层被卡牌圆角裁切，不再有破框/超出。
- 角色立绘不允许超出卡面：`object-fit: contain`、`object-position: bottom center`，完整显示在卡内；不提供四边溢出开关。
- `front.glow` / `back.glow` 是外发光，放在裁切容器之外，允许超出卡面；使用 `box-shadow` / `drop-shadow` / 径向渐变实现。
- 卡背放射线（`back.ornaments` 内的 sunburst）属于卡面内容，裁切在卡内。
- 正面不做额外放射光线层。

### 5.6 左上徽章组

- 位置固定在卡面左上角，内缩 `16px`。
- 竖向两枚：品阶徽章在上，元素徽章在下。
- 外层是圆角矩形，半透明深色底 + 细边框；`front.badges` 的显隐控制整组。
- 品阶徽章文字由星级推导：`1=B、2=A、3=S、4=SR、5=SSR`。
- 元素徽章：7 种元素可选，图标暂时共用岩元素占位图；切换元素只改变文字/背景色，Logo 素材待补。
- 圆形背景色用 `input[type=color]` + hex 输入，写入 `badgesLogoBg`。
- 不再使用左上角 SSR 大字；品阶只在徽章组内表达。

## 6. 字段与控件

### 6.1 图层字段注册表

`layerRegistry` 是图层列表、分组、字段白名单和控件类型的唯一来源。字段声明包含 `id / label / type / min / max / step / default`，后续加字段只改注册表和渲染器，不改数据结构。

### 6.2 文本排版

适用文本槽位：`prefix`、`name`、`quote`、`graffiti`、`backQuote`。

字段：

- 字号：`8..72px`，步进 `1`。
- 字色：`input[type=color]` + hex。
- 字重：`400 / 500 / 600 / 700 / 800`。
- 字距：`-2..10px`，步进 `0.5`。
- 行高：`0.8..2.4`，步进 `0.05`。
- 对齐：`left / center / right`。

编辑位置：

- 选中 `front.info`：右栏显示「称号 / 名字 / 台词」三个折叠子分组。
- 选中 `front.graffiti` 且为文本模式：显示「涂鸦」排版。
- 选中 `back.quote`：显示「卡背台词」排版。
- `back.quote` 文案与正面台词同步，不单独编辑文案。

字体使用系统字体栈，不加载 Web Font。

### 6.3 滑杆范围

| 字段 | 范围 | 步进 |
| :--- | :--- | :--- |
| x / y | `-200..200px` | `1` |
| scale | `0.2..4` | `0.01` |
| rotation | `-180..180` | `1` |
| opacity / intensity | `0..100%` | `1` |
| blur | `0..20px` | `0.5` |
| 字号 | `8..72px` | `1` |
| 字距 | `-2..10px` | `0.5` |
| 行高 | `0.8..2.4` | `0.05` |

### 6.4 图片层

- 图片层保留 x / y / 缩放 / 旋转 / 透明度控件。
- 「替换图片」按钮置灰，点击 toast「v1 暂不支持上传」。
- 不做上传、压缩、object URL、素材库。
- 涂鸦切到图片模式时，显示内置示例图 `/assets/genshin/genshin-logo-cn.png`。
- 小动物默认不设置；如需展示，使用固定内置示例图。

### 6.5 重置、空状态与错误

- 重置图层：直接删除该层 override，回到模板默认；toast 提示 + 可撤销。
- 右栏未选中任何条目：显示空状态。
- 图片加载失败、未选中图层时的非法操作：统一 toast 提示，不阻断编辑器。
- 不做 AlertDialog 二次确认（重置有撤销兜底）。

## 7. 默认数据与素材

使用现有 `apps/web/public/assets/genshin/`，不复制新目录。

| 字段 | 值 |
| :--- | :--- |
| 项目名 | 阿贝多 |
| 称号 | 白垩之子 |
| 名字 | 阿贝多 |
| 台词 | 想要探索世界的本源？那我们就是同路人了。 |
| 星级 | 5 |
| 星级对齐 | center |
| 题材 | anime |
| 元素徽章元素 | 岩（geo） |
| 元素徽章背景色 | `#1f2a44` |
| 正面涂鸦 | 纯文本「原神」，纵向排版 |
| 正面立绘 | `/assets/genshin/albedo.png` |
| 小动物 | 不设置 |
| 卡背主徽记 | `/assets/genshin/mondstadt-crest.png` |
| 卡背字标 | `/assets/genshin/genshin-logo-en.png` |
| 卡背头像 | `/assets/genshin/albedo-avatar.webp` |
| 卡背台词 | 复用正面台词 |
| 元素占位图 | `/assets/genshin/geo-element.png`（7 种元素共用） |

- 默认 override 全部 `x=0 / y=0 / scale=1 / rotation=0`；实现后在浏览器截图微调。
- 文本排版初值按现有样式近似，浏览器微调。
- 刷新页面回到这套默认数据。

## 8. 与旧文档的差异

| 旧内容 | v1 结论 |
| :--- | :--- |
| docs_v5：IndexedDB 存 projects/assets | 不做存储，纯内存 |
| docs_v5：自动保存、保存状态 | 不做 |
| docs_v5：导入/导出 JSON | 不做 |
| docs_v5：编辑态/预览态两套模式 | 不做，编辑器实时可编辑，卡片始终可倾斜/翻面 |
| docs_v5：画布卡片 420px | 改为 324×530，缩放 100% = 324px |
| docs_v5：画布内拖拽 + Alt 滚轮缩放 | 改为右栏 x/y 滑杆 |
| docs_v5：角色四边溢出开关 | 不做，立绘裁切在卡内 |
| docs_v5：删除 `back.emblem` | 保留 |
| docs_v5：删除卡背信息条标题 | 保留删除结论 |
| docs_v5：`back.quote` 独立文案 | 文案复用正面，排版独立 |
| docs_v5：shadcn/ui + Tailwind | 改为 Radix 原语 + sonner，不加 Tailwind |
| 旧计划：420px、独立预览、弹窗拖拽 | 全部取消 |
| 旧计划：IndexedDB 是否使用 | v1 不使用 |

## 9. 实现顺序

1. 路由与入口：新增 `/editor` 顶层全屏路由；Navbar 右上角按钮改「打开编辑器」；Manage「新建卡牌」改跳 `/editor`。
2. 依赖与外壳：安装 Radix 原语与 sonner；搭三栏布局、顶栏、深色画布。
3. 数据层：`types.ts`、`layerRegistry.ts`、`defaults.ts`、`history.ts`。
4. 卡牌组件：新建数据驱动卡牌组件，按 17 + 14 层渲染；Studio 继续用 `GenshinSSRCard`。
5. 编辑器 UI：左栏卡片信息/图层分组、右栏上下文表单、文本排版、滑杆、重置、撤销/重做、toast。
6. 视觉微调与验证：浏览器截图调默认位置/缩放；类型检查、ESLint、手动冒烟；不执行 build。

## 10. 验收清单

- [x] 现有 `/`、`/studio`、`/templates`、`/manage` 正常，Navbar 中间四项不变。
- [x] Navbar 右上角「打开编辑器」进入 `/editor`；`/editor` 全屏、无 Navbar/Footer。
- [x] Manage「新建卡牌」进入 `/editor`；编辑器「返回」回到 `/manage`。
- [x] 左栏有「卡片信息」+ 信息/特效/内容/框架；分组可折叠；默认选中卡片信息。
- [x] 点「卡片信息」右栏显示称号/名字/台词/星级/对齐/题材；点图层右栏显示图层属性；切换互斥。
- [x] 正面/背面切换同步左栏；选中层不属于当前面时回到卡片信息。
- [x] 卡片 324×530；缩放 50/75/100/125/150% 生效且保持居中。
- [x] 卡片悬停倾斜、点击翻面；与顶栏正面/背面同步。
- [x] 立绘不超出卡面；外发光可以超出；卡背放射线被裁切。
- [x] 左上徽章组竖向两枚；品阶随星级变化；元素 7 选 1 共用占位图；背景色可改。
- [x] 图层显隐、透明度、强度、x/y、缩放、旋转、模糊生效；~~重置图层可撤销~~（撤销 UI 按 Task 12 跳过，重置本身可用）。
- [x] 称号/名字/台词/涂鸦/卡背台词排版生效；卡背台词文字随正面台词变化。
- [ ] ~~撤销/重做 50 步；一次滑杆拖动只占一步；刷新后历史清空。~~（v1 跳过：历史与手势合并逻辑已实现，未接入 UI）
- [x] 图片层「替换图片」置灰并 toast；涂鸦图片模式显示示例图。
- [x] 未选中条目右栏空状态；错误 toast 不阻断编辑器。
- [x] 类型检查与 ESLint 通过；未执行 build。

## 11. 后续扩展

- 接入 IndexedDB、自动保存、导入/导出。
- 图片上传与素材库。
- 字段注册表扩展：滤镜（亮度/对比度/饱和度/色相）、几何（宽/高/倾斜/翻转）、字体族、描边/阴影。
- 多模板、更多徽章类型。
- 视觉微调：星级色值、卡背 lockup、立绘默认位置。
