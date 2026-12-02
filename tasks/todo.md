# 任务清单：纯前端卡牌编辑器（/editor）

来源规格：`docs/refact_plan.md`；实现计划：`tasks/plan.md`。

约定：

- 所有命令在 `apps/web` 下执行。
- 类型检查：`npx tsc -b`；lint：`npm run lint`（oxlint）。不执行 build。
- 手工冒烟：`npm run dev` 后访问 `http://localhost:5173/editor`。
- 未勾选任务表示尚未开始；完成后勾选并记录偏差。

---

## Task 1：新增 `/editor` 顶层路由与入口跳转（含占位页面）

**Description：** 在 `App.tsx` 中把 `/editor` 挂到 `Layout` 之外，保证全屏且不渲染 Navbar/Footer；新增最小占位 `EditorPage`；把 Navbar 右上角「体验工坊」改为「打开编辑器」，Manage 的「新建卡牌」改为跳 `/editor`。

**Acceptance criteria：**
- [x] `/editor` 可作为顶层路由访问，根容器 `width: 100%; height: 100dvh;`，无 Navbar/Footer。
- [x] Navbar 中间四项不变；右上角按钮文案「打开编辑器」并指向 `/editor`。
- [x] Manage 页「新建卡牌」指向 `/editor`；「进入工坊」仍指向 `/studio`。
- [x] `/`、`/studio`、`/templates`、`/manage` 行为不变，未知路由仍重定向首页。

**Verification：**
- [x] `npx tsc -b` 通过
- [x] `npm run lint` 通过
- [x] `npm run dev` 手工点击 Navbar/Manage 入口与浏览器直接访问 `/editor`

**Dependencies：** None

**Files likely touched：**
- `apps/web/src/App.tsx`
- `apps/web/src/components/Navbar.tsx`
- `apps/web/src/pages/Manage.tsx`
- `apps/web/src/editor/EditorPage.tsx`（新建占位）

**Estimated scope：** S（4 个文件）

---

## Task 2：安装 Radix 原语与 sonner

**Description：** 安装 `@radix-ui/react-collapsible`、`@radix-ui/react-slider`、`@radix-ui/react-toggle-group`、`sonner`，为折叠分组、滑杆、分段按钮与 toast 提供基础能力；不引入 Tailwind/shadcn。

**Acceptance criteria：**
- [x] 4 个依赖写入 `apps/web/package.json` 与 lockfile。
- [x] `npm ls @radix-ui/react-collapsible @radix-ui/react-slider @radix-ui/react-toggle-group sonner` 无 invalid/extraneous。
- [x] 无 React 19 peer 依赖错误；未使用 `--force`。

**Verification：**
- [x] `npm ls` 检查通过
- [x] `npx tsc -b` 通过
- [x] `npm run lint` 通过

**Dependencies：** None（可与 Task 1 并行）

**Files likely touched：**
- `apps/web/package.json`
- `apps/web/package-lock.json`

**Estimated scope：** XS（2 个文件）

---

## Task 3：类型、图层注册表与默认示例数据

**Description：** 建立 `src/editor/` 数据层：按规格 §3.2 定义状态类型；建立覆盖 31 个 `LayerId` 的 `layerRegistry`（分组、名称、字段白名单、控件类型、范围、步进、默认值）；写入阿贝多默认数据与默认文本排版。

**Acceptance criteria：**
- [x] `types.ts` 包含 `CardSide / StarLevel / StarsAlign / SubjectType / ElementType / Graffiti / TextSlot / TextStyle / CardData / LayerOverride / LayerOverrides / EditorDoc`。
- [x] `LayerId` 覆盖正面 17 + 卡背 14 共 31 个 ID，命名与规格 §5.2 / §5.3 一致。
- [x] 注册表分组为「信息 / 特效 / 内容 / 框架」，组内顺序与表格一致（视觉上层在前）；字段与「可编辑字段」列一致。
- [x] 滑杆范围与步进符合规格 §6.3（x/y ±200、scale 0.2–4、rotation ±180、opacity/intensity 0–100%、blur 0–20、字号 8–72、字距 -2–10、行高 0.8–2.4）。
- [x] `defaults.ts` 与规格 §7 完全一致：项目名/称号/名字/台词/5 星/居中/anime/geo/`#1f2a44`/涂鸦「原神」/立绘/卡背三图/台词复用。
- [x] `front.pet` 默认隐藏（无素材），图层行仍保留。
- [x] 默认 override 全部 `x=0 / y=0 / scale=1 / rotation=0`。

**Verification：**
- [x] `npx tsc -b` 通过
- [x] `npm run lint` 通过
- [x] 人工核对 31 个 LayerId 数量与 §7 默认值表

**Dependencies：** Task 2

**Files likely touched：**
- `apps/web/src/editor/types.ts`（新建）
- `apps/web/src/editor/layerRegistry.ts`（新建）
- `apps/web/src/editor/defaults.ts`（新建）

**Estimated scope：** M（3 个文件）

---

## Task 4：编辑器状态与撤销/重做历史

**Description：** 实现纯函数历史栈与 `useEditorState` hook：`past / present / future` 上限 50；只记录 `{ card, overrides }`；提供编辑动作、图层 override 更新/重置、面/缩放/选中项等 UI 状态、滑杆手势合并。

**Acceptance criteria：**
- [x] 历史上限 50，超出丢弃最早一步；新提交清空 future。
- [x] `undo / redo / canUndo / canRedo` 正确；`projectName` 修改不进历史。
- [x] 默认选中「卡片信息」；面、缩放、选中项、折叠状态均不进历史。
- [x] `updateCard`、`updateOverride`、`resetLayer`、`setProjectName`、`setFace`、`setZoom`、`setSelection` 可用。
- [x] `beginGesture()` 记录起点，`endGesture()` 只入栈一步；无 begin 的普通修改每次一步。
- [x] 刷新后历史自然清空（纯内存，无持久化）。

**Verification：**
- [x] `npx tsc -b` 通过
- [x] `npm run lint` 通过
- [x] 代码走查：历史只包含 `card/overrides`，无 UI 字段泄漏

**Dependencies：** Task 3

**Files likely touched：**
- `apps/web/src/editor/history.ts`（新建）
- `apps/web/src/editor/useEditorState.ts`（新建）

**Estimated scope：** M（2 个文件）

---

## Task 5：数据驱动卡牌——正面 17 层

**Description：** 新建 `CardRenderer`（倾斜/翻面容器）与 `CardFront`，按规格 §5.2 渲染正面 17 层；数据来自 `CardData`，显示参数来自 `LayerOverrides`；卡面 `324 × 530`、统一裁切，外发光置于裁切容器之外。

**Acceptance criteria：**
- [x] 正面按 §5.2 顺序渲染 17 层，`LayerId` 与注册表一致；外发光 `front.glow` 允许溢出卡面。
- [x] 卡面 `324 × 530`、`overflow: hidden`；立绘 `object-fit: contain`、底部对齐，不超出卡面。
- [x] 左上徽章组竖向两枚：品阶由星级推导（1=B…5=SSR），元素 7 选 1 共用 `geo-element.png`，背景色取 `badgesLogoBg`。
- [x] 称号/名字/台词/星级使用 `textStyles` 与 `starsAlign` 渲染；涂鸦文本模式纵向排版。
- [x] 背景图复用 `characterImage` 并支持 `blur`；网点为纯 CSS。
- [x] override 的 visible/opacity/intensity/x/y/scale/rotation/blur 全部生效。
- [x] 悬停倾斜基于 ref + rAF + CSS 变量，鼠标移动不触发 React 重渲染；StrictMode 下 rAF 正确清理。
- [x] 点击卡牌触发 `onFlipChange`，翻面状态由外部控制。

**Verification：**
- [x] `npx tsc -b` 通过
- [x] `npm run lint` 通过
- [x] Task 7 集成后浏览器截图检查层序、裁切与徽章

**Dependencies：** Task 3

**Files likely touched：**
- `apps/web/src/editor/components/CardRenderer.tsx`（新建）
- `apps/web/src/editor/components/CardFront.tsx`（新建）

**Estimated scope：** M（2 个文件）

---

## Task 6：数据驱动卡牌——卡背 14 层

**Description：** 新建 `CardBack` 并接入 `CardRenderer`，按规格 §5.3 渲染 14 层；`back.emblem` 承载 `back.logo` 与 `back.logoSub`；台词复用 `card.quote`，排版用 `textStyles.backQuote`。

**Acceptance criteria：**
- [x] 卡背按 §5.3 顺序渲染 14 层，LayerId 与注册表一致。
- [x] 金色包边/外发光等可视层与表格字段匹配；放射线裁切在卡面内；`back.glow` 可溢出。
- [x] 卡背不显示信息条标题；台词文字随正面台词实时变化。
- [x] 头像、Logo、字标分别绑定对应图片字段，并支持 x/y/scale/rotation/opacity。
- [x] 与正面共用倾斜/翻面容器，翻面后布局与裁切正常。

**Verification：**
- [x] `npx tsc -b` 通过
- [x] `npm run lint` 通过
- [x] Task 7 集成后翻面截图检查

**Dependencies：** Task 5

**Files likely touched：**
- `apps/web/src/editor/components/CardBack.tsx`（新建）
- `apps/web/src/editor/components/CardRenderer.tsx`

**Estimated scope：** S（2 个文件）

---

## Task 7：编辑器三栏外壳、顶栏与深色画布

**Description：** 用真实编辑器页面替换 Task 1 占位：`100dvh` 三栏布局、56px 顶栏、260px 左栏、320px 右栏、自适应中栏；接入 `useEditorState`、`CardRenderer`、缩放与翻面；左右栏先放占位容器。

**Acceptance criteria：**
- [x] 根容器全屏 `100% × 100dvh`，无页面滚动条；顶栏 56px、左栏 260px、右栏 320px。
- [x] 顶栏含：返回 `/manage`、项目名行内编辑（失焦/Enter 生效，不进历史）、撤销/重做占位按钮、正面/背面切换、缩放 50/75/100/125/150%。
- [x] 中栏为近黑底 + 细点阵 + 轻微暗角；卡片居中，缩放后仍居中；中栏 `overflow: auto`。
- [x] 卡片悬停倾斜、点击翻面；顶栏正反面状态与卡片同步。
- [x] 100% 缩放对应卡片 324px 宽；最小按 1200px 设计，更窄时左右栏固定、仅中栏滚动。
- [x] 页面无控制台错误。

**Verification：**
- [x] `npx tsc -b` 通过
- [x] `npm run lint` 通过
- [x] `npm run dev` 截图检查布局、缩放五档、翻面同步

**Dependencies：** Task 1、Task 2、Task 4、Task 5、Task 6

**Files likely touched：**
- `apps/web/src/editor/EditorPage.tsx`
- `apps/web/src/editor/components/EditorTopbar.tsx`（新建）
- `apps/web/src/editor/components/CardStage.tsx`（新建）

**Estimated scope：** M（3 个文件）

---

## Task 8：左栏卡片信息 + 图层分组/显隐/选中

**Description：** 实现左栏 `LayerPanel`：「卡片信息」独立条目 + 信息/特效/内容/框架四个可折叠分组；每行图层名 + 显隐眼睛；单选模型与正反面联动。

**Acceptance criteria：**
- [x] 「卡片信息」与四个分组同级；分组可折叠，默认全部展开，折叠状态不进历史。
- [x] 只显示当前面的图层；组内顺序与注册表一致（视觉上层在前）。
- [x] 点击「卡片信息」清空图层选中；点击图层取消「卡片信息」选中；选中行高亮。
- [x] 眼睛按钮切换该层 `visible` override，卡片实时反映。
- [x] 切换正反面时左栏同步；若选中层不属于新面，自动回到「卡片信息」。
- [x] 不提供拖拽排序、增删、锁定。

**Verification：**
- [x] `npx tsc -b` 通过
- [x] `npm run lint` 通过
- [x] 手工逐层点击/显隐，确认正反面联动

**Dependencies：** Task 7

**Files likely touched：**
- `apps/web/src/editor/components/LayerPanel.tsx`（新建）

**Estimated scope：** S（1 个文件）

---

## Task 9：右栏卡片信息表单与基础控件

**Description：** 实现右栏上下文切换与「卡片信息」表单，并沉淀通用控件（分段按钮、色板+hex、滑杆、文本输入）。未选中或选中图层时先显示占位/空状态，图层属性由 Task 10 补齐。

**Acceptance criteria：**
- [x] 右栏单栏滚动，按上下文只显示一套内容：卡片信息 / 图层属性 / 空状态。
- [x] 卡片信息表单包含称号、名字、台词、星级 1–5、星星对齐左/中/右、题材（anime 可选、real 置灰）。
- [x] 所有表单修改实时反映到卡片，并进入撤销历史。
- [x] `ColorField` 的色板与 hex 输入双向同步；`SegmentedControl` 与 `NumberSlider` 可复用。
- [x] 默认选中「卡片信息」时右栏直接显示表单。

**Verification：**
- [x] `npx tsc -b` 通过
- [x] `npm run lint` 通过
- [x] 手工修改每个字段并观察卡片

**Dependencies：** Task 7

**Files likely touched：**
- `apps/web/src/editor/components/InspectorPanel.tsx`（新建）
- `apps/web/src/editor/components/controls.tsx`（新建）

**Estimated scope：** M（2 个文件）

---

## Task 10：右栏图层属性、重置、特殊图层表单

**Description：** 由 `layerRegistry` 驱动渲染图层属性：显隐、透明度、强度、位置、缩放、旋转、模糊；补充徽章组、背景图、涂鸦、替换图片占位与重置按钮。

**Acceptance criteria：**
- [x] 字段严格按注册表白名单显示；滑杆范围/步进符合 §6.3。
- [x] 框架/特效层的 intensity、图片层的 x/y/scale/rotation、`front.bgImage` 的 blur 均生效。
- [x] `front.badges` 提供元素 7 选 1 与背景色，切换只改文字/背景色，图标共用占位图。
- [x] 「替换图片」按钮置灰，点击 toast「v1 暂不支持上传」；涂鸦图片模式显示 `/assets/genshin/genshin-logo-cn.png`。
- [x] 「重置图层」删除该层 override 并恢复默认，toast 提示且可撤销。
- [x] 未选中任何条目时右栏显示空状态；无非法操作阻断编辑器。

**Verification：**
- [x] `npx tsc -b` 通过
- [x] `npm run lint` 通过
- [x] 手工抽查每类图层字段与重置行为

**Dependencies：** Task 8、Task 9

**Files likely touched：**
- `apps/web/src/editor/components/InspectorPanel.tsx`
- `apps/web/src/editor/components/controls.tsx`

**Estimated scope：** M（2 个文件）

---

## Task 11：五处文本排版编辑器

**Description：** 新增 `TextStyleEditor`，接入 `front.info` 的称号/名字/台词三个折叠子分组、`front.graffiti` 文本模式、`back.quote`；字段为字号、字色、字重、字距、行高、对齐。

**Acceptance criteria：**
- [x] 排版字段范围/步进符合 §6.2：字号 8–72、字重 400/500/600/700/800、字距 -2–10、行高 0.8–2.4、对齐三选一。
- [x] 选中 `front.info` 时显示三个折叠子分组，修改实时生效。
- [x] 选中 `front.graffiti` 且为文本模式时显示「涂鸦」排版；图片模式不显示。
- [x] 选中 `back.quote` 时显示独立排版；文案与正面台词同步，不单独编辑文案。
- [x] 使用系统字体栈，不加载 Web Font。

**Verification：**
- [x] `npx tsc -b` 通过
- [x] `npm run lint` 通过
- [x] 手工逐槽位调整字号/字距/行高并截图确认

**Dependencies：** Task 9、Task 10

**Files likely touched：**
- `apps/web/src/editor/components/TextStyleEditor.tsx`（新建）
- `apps/web/src/editor/components/InspectorPanel.tsx`

**Estimated scope：** M（2 个文件）

---

## Task 12：撤销/重做按钮、快捷键与滑杆手势合并

> **状态：已跳过（2026-12-02，按要求）。** v1 不接入撤销/重做 UI：顶栏按钮保持 `disabled` 占位，不注册快捷键；`history.ts`、`beginGesture/endGesture` 逻辑保留，滑杆仍按手势合并提交，便于后续接入。重置 toast 文案已去掉「可撤销」提示。

**Description：** 打通历史 UI：顶栏撤销/重做按钮禁用态、`Ctrl/Cmd+Z` 与 `Shift+Ctrl/Cmd+Z`；滑杆拖动使用 `beginGesture/endGesture` 只占一步；重置图层 toast 与撤销兜底。

**Acceptance criteria：**
- [ ] 撤销/重做按钮按 `canUndo/canRedo` 启用/禁用，点击行为正确。（跳过）
- [ ] 快捷键在 `/editor` 生效；刷新后历史清空。（跳过）
- [ ] 一次滑杆拖动只占一步，撤销一次回到拖动前。（跳过；拖动本身已验证可用）
- [ ] 文本/开关/星级/对齐/元素属性等每次普通修改占一步。（跳过）
- [ ] 项目名、选中项、缩放、正反面、折叠状态不进入历史。（代码走查确认，未做 UI 验证）
- [ ] 历史达到 50 步后继续编辑，最早记录被丢弃且不报错。（跳过）

**Verification：**
- [x] `npx tsc -b` 通过
- [x] `npm run lint` 通过
- [ ] 手工：连续 60 次修改后撤销 50 次；拖动滑杆一次后撤销一次（跳过）

**Dependencies：** Task 4、Task 7、Task 10、Task 11

**Files likely touched：**
- `apps/web/src/editor/components/EditorTopbar.tsx`
- `apps/web/src/editor/EditorPage.tsx`
- `apps/web/src/editor/components/InspectorPanel.tsx`
- `apps/web/src/editor/components/controls.tsx`

**Estimated scope：** M（4 个文件）

---

## Task 13：视觉微调与验收

**Description：** 用浏览器截图校准默认图层位置、缩放与文本排版；逐条走完规格 §10 验收清单；完成类型检查与 lint，不执行 build。

**Acceptance criteria：**
- [x] 默认数据下正面/卡背视觉完整：立绘不越界、外发光可越界、放射线被裁切、徽章组竖向两枚。
- [x] 五档缩放与翻面在中栏始终居中，无布局抖动。
- [x] 文本排版默认值在 324×530 下不溢出、不重叠。
- [x] `docs/refact_plan.md` 第 10 节所有验收项通过（撤销/重做 2 项随 Task 12 跳过）。
- [x] `/`、`/studio`、`/templates`、`/manage` 回归正常。
- [x] 未执行任何 build 命令。

**Verification：**
- [x] `npx tsc -b` 通过
- [x] `npm run lint` 通过
- [x] `npm run dev` 截图对照参考图并人工勾选 §10
- [x] `git status` 确认无构建产物新增（`apps/web/dist` 为 11-29 旧产物且已被忽略）

**Dependencies：** Task 1–11（Task 12 跳过）

**Files likely touched：**
- `apps/web/src/editor/defaults.ts`
- `apps/web/src/editor/components/CardFront.tsx`
- `apps/web/src/editor/components/CardBack.tsx`
- `apps/web/src/editor/components/EditorTopbar.tsx`（或相关布局文件）

**Estimated scope：** M（≤4 个文件）

---

## Checkpoint A：入口与依赖（Tasks 1–2）

- [x] `/editor` 可访问，无 Navbar/Footer
- [x] Navbar 与 Manage 入口跳转正确
- [x] 4 个新依赖安装成功，无 peer 错误
- [x] `npx tsc -b`、`npm run lint` 通过
- [x] 人工确认后进入 Phase 2

## Checkpoint B：默认卡牌可见（Tasks 3–7）

- [x] `/editor` 渲染阿贝多默认卡牌
- [x] 五档缩放生效且保持居中
- [x] 悬停倾斜、点击翻面、顶栏同步
- [x] 浏览器控制台无错误
- [x] `npx tsc -b`、`npm run lint` 通过

## Checkpoint C：编辑闭环（Tasks 8–11）

- [x] 卡片信息/图层选中互斥
- [x] 正反面切换时左栏与选中态联动
- [x] 图层属性与文本排版修改实时反映
- [x] 重置图层恢复默认
- [x] 未选中时右栏空状态正常

## Checkpoint D：完成（Tasks 12–13）

- [ ] 撤销/重做与快捷键、手势合并全部通过（Task 12 已跳过，待后续接入）
- [x] 规格 §10 验收清单全部勾选（撤销/重做 2 项除外）
- [x] `npx tsc -b`、`npm run lint` 通过
- [x] 未执行 build，工作区无构建产物
