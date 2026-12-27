# 柴火基地车官网 | Chaihuo MCV Site

移动 AI 实验室「普罗米修斯号」官方网站。2026 年首航历时 207 天、行驶 32,712 公里，走过 28 省 69 城，开展 108 场工作坊。

中英双语，包含旅途日记索引、交互路线地图、车载技术解构和实时视角。

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Astro 7 + React 19 (Islands) |
| Language | TypeScript |
| Styling | Tailwind CSS 4 + shadcn/ui (Radix) |
| Animation | Motion + GSAP |

## Getting Started

```bash
pnpm install
pnpm dev
```

> 仅支持 pnpm，不要使用 npm 或 yarn。

## Checks

```bash
pnpm check
pnpm smoke
pnpm audit:ui
pnpm visual
pnpm build
```

- `pnpm check` runs project content validation plus Astro type diagnostics.
- `pnpm smoke` runs browser route smoke tests against a production preview.
- `pnpm audit:ui` runs a lightweight UI/accessibility semantics audit.
- `pnpm visual` captures desktop/mobile screenshots and checks visual substance, overflow, and runtime errors.
- `pnpm build` runs `pnpm check` before creating the production build.
- `pnpm build:astro` runs the raw Astro build when you need to isolate build behavior.
- `pnpm harness` runs `pnpm check` and the full Playwright harness.

## Pages

中文为默认语言（无前缀），英文路由在 `/en/` 下。

| 中文路由 | 英文路由 | 页面 | 说明 |
|----------|----------|------|------|
| `/` | `/en/` | 首页 | Hero 轮播（主按钮「探索完整路线」，次主按钮「阅读沿途车长日记」）、收官状态条、中国路线预览、同行者时间轴、移动 AI 实验室卡片 |
| `/journals` | `/en/journals` | 旅途日记 | 178 篇语雀同步日记索引（直连语雀，无站内详情页），页头提供完整日记 PDF 下载 |
| `/route` | `/en/route` | 行程路线 | 交互中国地图、城市面板、关联日记 |
| `/deconstruct` | `/en/deconstruct` | 解构基地车 | 车载技术模块、共创方向、改装手记（单载具期间隐藏载具切换与 `01 · 基地车` 胶囊徽标） |
| `/guide` | `/en/guide` | 上车指南 | 参与指南、FAQ、团队介绍 |
| `/about` | `/en/about` | 关于柴火 | 柴火历程时间轴（GSAP 滚动驱动） |
| `/live` | `/en/live` | 实时视角 | 车载摄像头抓拍、「路上的影像」与「路上的瞬间」精选轮播（公开、在导航中、可索引） |
| `/expeditions/[id]` | `/en/expeditions/[id]` | 航次归档 | 航次永久归档页（路由已存在并写入 sitemap/`llms.txt`；单项目期间隐藏页面入口） |

## Architecture

Astro 页面 + React Islands 模式：每个 `.astro` 页面在 frontmatter 中获取数据并处理 i18n，然后将数据传入 `*Content.tsx` React 组件渲染。

```
src/
├── pages/           # Astro 路由（zh 默认 + en/ 镜像）
├── app/components/  # React Islands + shadcn/ui（局部规则见目录 AGENTS.md）
├── features/        # 复杂功能模块（路线地图等；局部规则见目录 AGENTS.md）
├── content/         # Markdown 集合（站点、人物、改装手记）
├── data/            # JSON 结构化数据（团队、FAQ、航次与载具注册表、外部同步数据等）
├── i18n/            # 翻译字典（按页面拆分）
├── assets/          # 图片
└── styles/          # Tailwind CSS 主题与全局样式
```

工程约束、数据权威与同步运维文档见 [AGENTS.md](./AGENTS.md) 和 `docs/`。

## License

MIT
