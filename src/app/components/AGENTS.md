# React components guide

本目录存放页面级 React Islands 和共享交互组件。数据读取与本地化在 `src/pages/*.astro` 完成。

## 修改流程

1. 先定位组件的装配页面与 zh/en 两个调用点；调整 props 接口时同步所有调用方。
2. 文案从 `t` 字典读取，链接通过 `localePath()` 构造。可选内容为空时隐藏对应区块。
3. 动效复用 `motion.tsx`；交互元素优先语义 HTML，补齐可访问名称、键盘行为和 reduced-motion 支持。
4. 样式使用 `theme.css` 令牌与 `.page-rail`，新 UI 对照 `docs/DESIGN.md` 与 `/elements`。
5. 改动后运行 `pnpm check`；涉及交互或布局时加跑 `pnpm audit:ui` 和 `pnpm visual`，涉及路由行为时加跑 `pnpm smoke`。

完成标准：两端 props 一致，中英文文案对等，空态与加载态清晰，桌面与移动端排版正常，键盘与 reduced-motion 可用。

## 约定

- `ui/` 是上游 shadcn/Radix 基础组件，业务样式与行为放在页面组件或 feature 中。
- 图标使用 Lucide React；可点击元素加 `cursor-pointer transition-colors duration-200` 与清晰的 focus 状态。
- 全页最多保留一个无限循环动画，用来标识当前位置等实时状态。
- Astro 图片 import 传入 React 时提取 `.src`。
- `HomeContent.tsx` 中 `react-slick` 的嵌套 `default` 处理沿用现有 Vite/CJS 兼容写法。
- 当前站点状态、城市数与路线进度从 stop 数据动态计算。
- `RoleTimeline` 的省份带与人员任期共享真实日期轴：横坐标取自 `boardedAt.date`，头像碰撞通过纵向错开处理。
- 首页 Hero 次主按钮指向 `/journals`（「阅读沿途车长日记」）；完整日记 PDF 下载入口放在 `/journals` 页头和航次归档页。
- `expeditions.length > 1` 时渲染 `FleetArchiveBar` 与归档入口；`vessels.length > 1` 时 `/deconstruct` 显示载具切换器与 `01 · 基地车` 徽标。

复杂地图 UI 归属 `src/features/route-map/`，同时阅读该目录的 `AGENTS.md`。
