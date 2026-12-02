# 实现计划：纯前端卡牌编辑器（/editor）

Source spec: `docs/refact_plan.md`

## 概述

在现有 React 19 + Vite 8 工程内新增全屏 `/editor`，实现数据驱动的卡牌编辑器：31 个可显隐/调参图层（正面 17 + 卡背 14）、卡片信息表单、文本排版、撤销/重做。v1 纯内存，不做存储、导入导出、上传与 PNG 导出；不改动现有页面样式与 `GenshinSSRCard`。

## 架构决策

- **功能目录隔离**：新建 `apps/web/src/editor/`（页面、状态、注册表、子组件），路由从 `App.tsx` 直接挂载；现有 `pages/` 不变。样式沿用仓库现有约定——组件内 `<style>` 块 + `index.css` 设计令牌，不新增全局 CSS 文件，避免改动现有页面。
- **状态模型**：扁平 `EditorDoc = { projectName, card, overrides }`；UI 状态（面、缩放、选中项、折叠）独立存放。撤销历史只保存 `{ card, overrides }`，上限 50 步，`projectName` 不进历史。
- **手势合并**：滑杆拖动通过 `beginGesture()` / `endGesture()` 只入栈一步；普通输入/开关/星级等每次修改一步。
- **图层注册表为唯一来源**：`layerRegistry.ts` 同时驱动左栏列表、分组、字段白名单、控件类型、范围与默认值；渲染器按 `LayerId` 读取 override，不硬编码字段。
- **渲染组件**：新建数据驱动 `CardRenderer`（内部 `CardFront` / `CardBack`），`324 × 530`，卡面统一 `overflow: hidden`，外发光层放在裁切容器之外；悬停倾斜与点击翻面沿用 `GenshinSSRCard` 的 ref + CSS 变量方案，避免鼠标移动触发 React 重渲染。`GenshinSSRCard` 保持给 Studio 使用。
- **覆盖层语义**：`x/y/scale/rotation/opacity` 通过内联 transform/opacity 施加；`intensity` 映射为 `--layer-intensity` 变量，供镭射/高光/发光层的固有透明度或亮度使用；`blur` 仅 `front.bgImage`。
- **缩放**：中栏舞台对卡片容器做 `transform: scale(zoom)`，100% 对应卡牌 `324px` 宽；缩放不改变布局尺寸，保持居中。
- **依赖最小化**：仅安装 `@radix-ui/react-collapsible`、`@radix-ui/react-slider`、`@radix-ui/react-toggle-group` 与 `sonner`；不引入 Tailwind/shadcn。
- **默认数据**：复用 `apps/web/public/assets/genshin/` 现有 8 个素材；`front.pet` 因无素材默认隐藏（保留图层行）；7 种元素共用 `geo-element.png` 占位。
- **校验方式**：`apps/web` 下 `npx tsc -b`（类型检查）+ `npm run lint`（oxlint）；不执行 build。手工冒烟用 `npm run dev` + 浏览器截图。

## 任务清单

任务详情（验收标准、验证步骤、依赖、涉及文件）见 `tasks/todo.md`。

### Phase 1：入口与依赖

- [x] Task 1：新增 `/editor` 顶层路由与入口跳转（含占位页面）
- [x] Task 2：安装 Radix 原语与 sonner

### Checkpoint A：入口可用（Tasks 1–2）

- [x] `/editor` 可访问，无 Navbar/Footer；Navbar 与 Manage 入口正确
- [x] 类型检查与 lint 通过

### Phase 2：数据层与卡牌渲染

- [x] Task 3：类型、图层注册表与默认示例数据
- [x] Task 4：编辑器状态与撤销/重做历史
- [x] Task 5：数据驱动卡牌——正面 17 层
- [x] Task 6：数据驱动卡牌——卡背 14 层
- [x] Task 7：编辑器三栏外壳、顶栏与深色画布

### Checkpoint B：默认卡牌可见（Tasks 3–7）

- [x] `/editor` 渲染阿贝多默认卡牌，缩放与翻面生效
- [x] 类型检查与 lint 通过，浏览器无控制台错误

### Phase 3：编辑面板

- [x] Task 8：左栏卡片信息 + 图层分组/显隐/选中
- [x] Task 9：右栏卡片信息表单与基础控件
- [x] Task 10：右栏图层属性、重置、特殊图层表单
- [x] Task 11：五处文本排版编辑器

### Checkpoint C：编辑闭环（Tasks 8–11）

- [x] 选中互斥、正反面同步、属性修改实时反映到卡牌
- [x] 重置图层可回到默认，文本排版生效

### Phase 4：历史与收尾

- [ ] Task 12：撤销/重做按钮、快捷键与滑杆手势合并（**已跳过**：按要求 v1 不接入撤销/重做 UI；`history.ts` 与手势合并逻辑保留，按钮保持禁用占位）
- [x] Task 13：视觉微调与验收

### Checkpoint D：完成（Tasks 12–13）

- [x] `docs/refact_plan.md` 第 10 节验收清单通过（撤销/重做相关 2 项按 Task 12 跳过）
- [x] 类型检查与 lint 通过；未执行 build

## 风险与应对

| 风险 | 影响 | 应对 |
| :--- | :--- | :--- |
| 现有 `GenshinSSRCard` 的 14 层与目标 31 层不是一一对应，需重建部分 CSS 视觉 | 高 | 以现有卡牌 CSS 为基底拆分复用；Task 13 逐层截图比对，允许先近似再微调 |
| 滑杆连续 `onValueChange` 造成历史栈爆炸 | 中 | 统一走 `beginGesture/endGesture`，滑杆只提交一次；Task 12 专项验证 |
| Radix 最新版与 React 19 的 peer 依赖告警 | 中 | 安装后 `npm ls` 检查；必要时锁定兼容版本，不用 `--force` |
| 倾斜动画每帧写 CSS 变量与 React 状态冲突 | 中 | 沿用 ref + rAF 方案，鼠标移动不触发 React 渲染；StrictMode 下正确清理 |
| 涂鸦纵向文本与字距/对齐组合在浏览器表现不一致 | 低 | 默认 `writing-mode: vertical-rl`，Task 13 浏览器实测后调整 |
| `tsconfig.app.json` 未显式开启 `strict`（与规格措辞不一致） | 低 | 视为既有工程配置，不在本次改动；任务验收以 `tsc -b` 实际结果为准 |

## 并行化建议

- Task 1 与 Task 2 无依赖，可并行。
- Task 5 与 Task 4 在 Task 3 完成后可并行。
- Task 8 与 Task 9 在 Task 7 完成后可并行；两者分别新建组件文件，样式写在各自组件内，避免冲突。
- Task 10、11 都会修改 `InspectorPanel.tsx`，必须串行。

## 开放问题

- 无阻塞性问题。以下为已按规格默认处理、可在验收时调整的细节：
  - `front.pet` 默认隐藏（无素材），图层行仍展示。
  - 涂鸦默认纵向排版，不新增横排开关（排版字段仅字号/字色/字重/字距/行高/对齐）。
  - 元素徽章 7 种元素共用岩元素占位图，只切换文字与背景色。
