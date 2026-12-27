# Route map guide

本目录是路线功能的领域模块：stop schema/loader、地图投影、MapLibre 主地图、SVG 首页预览、时间与海拔统计、路线 UI。改动前阅读 `docs/DESIGN.md`；涉及站点、当前位置、访问状态、日记关联或省份时阅读 `docs/deployment-yuque-sync.md`。

## 数据流

`src/content/stops/*.md` → `stops-schema.ts` / `stops-body-parser.mjs` → `stops-loader.ts` → `.astro` 页面 → `RouteContent`、MapLibre 和 `RoutePreview`。

- `id` 是跨文件稳定键；`order` 决定路线顺序。
- 当前城市取最后一个 `visited: true` 且非 `routeOnly` 的 stop。
- `event.date` 驱动时间轴位置。
- `routeOnly: true` 标记途经点（仅参与绘线）。
- `stops-loader.ts` 在装配层清理占位文本。

## 修改流程

1. 先判断改动属于 schema、装配、领域计算还是视图；共享规则沉淀在领域层，让 MapLibre、SVG 和首页共用同一份计算。
2. 数据字段变化同步 schema、`Stop`/`RouteCity` 类型、loader、zh/en 内容与所有消费者。
3. 地图配色或路线语义变化同步 `map-style.ts` 与 `RoutePreview.tsx`；MapLibre expression 色值以 `map-style.ts` 为事实来源并与 SVG 保持一致。
4. 桌面与移动端分别设置并验证 padding、fit bounds 与标签密度。
5. 运行 `pnpm check`、`pnpm smoke`、`pnpm visual`；涉及交互控件或语义时加跑 `pnpm audit:ui`。

完成标准：两套地图对同一 stop 顺序、访问状态和当前位置得出一致结果，zh/en 内容完整，桌面与移动端取景正常，route harness 通过。

## 领域约定

- 移动车辆位置时新增或更新 stop 并标记 `visited: true`。
- `PROVINCE_VISITED` 是地图填色镜像，更新路线时按 `update-route-stop` 流程与 stop 同步。
- `CITY_KEYWORDS` 登记别名与 fold-in；站点主名称来自 stop frontmatter。
- 日记场景分类维护在日记数据及 override 文件中。
