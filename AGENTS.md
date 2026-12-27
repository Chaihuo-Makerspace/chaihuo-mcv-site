# AGENTS.md

柴火基地车官网（普罗米修斯号）是 Astro 7 SSR + React 19 Islands 的中英双语站点。中文路由无前缀，英文路由位于 `/en/`。包管理器使用 `pnpm`。

## 开始工作

1. 先运行 `git status --short --branch` 确认工作区状态，然后阅读目标文件所在目录中最近的 `AGENTS.md`。
2. 顺着数据流定位改动点：数据源 / Content Collection → `.astro` 装配与本地化 → React Island。先核对权威源，再改展示层。
3. UI 改动先读 `docs/DESIGN.md`；路线、当前位置、站点、日记城市或场景分类改动先读 `docs/deployment-yuque-sync.md`。
4. 按最小完整范围改动，同时覆盖中文与英文、schema 与消费者、桌面与移动端。
5. 按 `docs/ai-iteration.md` 选择并运行验证命令，汇报实际跑过的检查与仍存在的限制。

完成标准：目标行为生效，权威源一致，中英入口同步，相关检查通过，工作区仅包含本次改动。

## 代码地图与局部规则

| 范围 | 职责 | 入口文档 |
|---|---|---|
| `src/pages/` | Astro 路由、数据装配、SEO、zh/en 镜像 | `docs/agent-pages.md` |
| `src/app/components/` | 页面 React Islands、共享交互组件 | `src/app/components/AGENTS.md` |
| `src/features/route-map/` | 路线地图、站点装配、投影、时间轴 | `src/features/route-map/AGENTS.md` |
| `src/content/` | 站点、遇见的人与改装手记 Markdown | `src/content/AGENTS.md` |
| `src/data/` | JSON 数据、同步生成物与人工源 | `src/data/AGENTS.md` |
| `scripts/` | 校验、同步、图片派生脚本 | `scripts/AGENTS.md` |
| `tests/harness/` | Playwright smoke、语义和视觉检查 | `tests/harness/AGENTS.md` |

关键入口：

- `src/content.config.ts`：Astro Content Collections schema，从 `astro/zod` 导入 `z`，从 `astro/loaders` 导入 loader。
- `src/i18n/`：页面与共享翻译字典；`src/i18n/index.ts` 提供 `Locale`、`localize()`、`localePath()`。
- `src/styles/theme.css`：设计令牌与 Tailwind v4 配置的单一事实来源。
- `src/app/components/ui/`：上游 shadcn/Radix 基础组件；业务样式和行为写在调用方。
- `docs/CHANGELOG.md`：已完成的重要功能记录。

## 核心约定

### 数据权威

- `src/data/live-videos.json`（飞书 Base）和 `src/data/yuque-journals.json`（语雀）由同步脚本生成。修正内容时修改外部源、override 或同步映射，再跑同步脚本。
- 旅途日记来自 `src/data/yuque-journals.json` 并直连语雀，页头提供完整日记 PDF 下载。日记索引 SEO 使用 `src/lib/seo.ts` 的 `journalsIndexJsonLd`（`CollectionPage + ItemList + BreadcrumbList`），`src/pages/llms.txt.ts` 输出语雀索引。
- 人工数据（`team.json`、`boardings.json`、`vessels.json`、`expeditions.json`、`faq.json`、override 文件、`src/content/stops/`）直接在仓库维护。
- 多项目和多载具入口由数据长度控制：`expeditions.length > 1` 时渲染 `FleetArchiveBar` 与归档入口（`/expeditions/[id]` 路由保持预渲染并写入 sitemap/`llms.txt`）；`vessels.length > 1` 时 `/deconstruct` 显示载具切换器与 `01 · 基地车` 徽标。
- 新增字段走完整链路：权威源 / schema → 装配或同步 → 类型 / 组件 → zh/en → 校验。

### 路线位置与日记归属

- 首页“位于”和地图黄点由 `order` 最大、`visited: true` 且非 `routeOnly` 的官方 stop 推导。移动车辆位置时更新对应 stop。
- `visited: true` 表示官方已抵达；`routeOnly: true` 表示途经点（仅参与绘线）。
- 已匹配的语雀日记城市保持 sticky。用户明确指定日记归属时，按 `docs/deployment-yuque-sync.md` 同步更新 `journal-city-overrides.json` 与即时展示值。
- 日记 `category` 使用 `src/lib/scenes.mjs` 的 `science | industry | maker | education`，人工 pin 写入 `journal-category-overrides.json`。
- 城市锁解析、overlay 与校验逻辑仅在任务明确要求变更锁机制时调整。

### 国际化与页面结构

- 面向访客的新文案写入对应 `src/i18n/*.ts` 的 zh/en 字典；JSON 双语字段使用 `_en`，在 `.astro` 装配层通过 `localize()` 选择。
- 中文公共页面位于 `src/pages/`，英文镜像位于 `src/pages/en/`。增删公共路由时同步两边并更新导航、alternate URL、sitemap 与 smoke 覆盖。
- `.astro` 负责数据读取、本地化和精简 props；React Island 负责交互并消费传入 props。

### UI 与实现

- 颜色使用 `theme.css` 定义的 `brand`、`surface-*`、`neutral-*` 令牌；品牌黄用作小面积强调。
- 页面内容列使用 `.page-rail`（全幅地图和后台等例外见 `docs/DESIGN.md`）。
- 图标使用 Lucide React；交互元素具备可访问名称、`cursor-pointer` 和 `transition-colors duration-200`。
- 动效复用 `src/app/components/motion.tsx` 并适配 `prefers-reduced-motion`；全页最多保留一个循环状态动画。
- 空字段直接隐藏整块区块，公共 UI 只展示已确认的真实内容。

## 常见实现细节

- `react-slick` 是 CJS 包，沿用 `HomeContent.tsx` 现有的嵌套 `default` 兼容写法。
- Astro 图片 import 传入 React 时可能是 `{ src, width, height }`，传给 DOM 前提取 `.src`。
- Astro 7 的 JSX HTML 压缩会移除内联元素间的源码空白，需要空格时写显式 `{' '}`。
- Docker 固定 `pnpm@11.5.0`，变更 workspace / lockfile 时使用同版本生成与验证。
- 生产环境通过 Tengine/CDN + Jenkins 发布，排查线上版本同步见 `docs/deployment-yuque-sync.md`。

## 常用命令

```bash
pnpm dev          # 派生图片后启动开发服务器
pnpm check        # Biome + 内容引用校验 + Astro/TypeScript
pnpm smoke        # 核心 zh/en 路由
pnpm audit:ui     # 语义和可访问性
pnpm visual       # 桌面/移动布局、溢出、运行时错误、截图
pnpm harness      # check + 完整 Playwright harness
pnpm build        # check + 图片派生 + Node standalone build
```

Playwright 默认构建并在 `127.0.0.1:4322` 启动 preview。交付前运行 `pnpm build`；单独排查构建阶段时用 `pnpm build:astro`。

## 按需文档

- 设计、令牌、版心、动效或新 UI：`docs/DESIGN.md`，对照页 `/elements`、`/en/elements`。
- Astro 路由、页面装配、SEO 或 zh/en 镜像：`docs/agent-pages.md`。
- 验证选择与失败排查：`docs/ai-iteration.md`。
- stop、当前位置、日记城市/分类、Yuque 同步或 Jenkins：`docs/deployment-yuque-sync.md`。
- `/live`、capture 服务或后台：`docs/live-capture.md`。
- public 大图、WebP 或图片生成脚本：`docs/image-derivatives.md`。
- 路线页历史设计背景：`docs/route-redesign.md`（现行行为以代码、schema 与 `docs/DESIGN.md` 为准）。
