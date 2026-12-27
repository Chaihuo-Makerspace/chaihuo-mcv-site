# Content guide

本目录存放人工维护的 Astro Content Collections。集合 schema 位于 `src/content.config.ts`，stop / people 的领域 schema 位于 `src/features/route-map/`。

## 通用流程

1. 复制同集合中结构完整的近期条目或 `_template.md`，保持稳定 `id` 与 frontmatter 类型。
2. 以中文正文为主；带 `.en.md` 同伴的集合同步维护英文文件，结构标题对齐 parser 预期。
3. 图片放入现有 `public/` / `assets/` 体系，使用根路径 URL 并填写说明文字。
4. 更新跨文件引用后运行 `pnpm check`；影响公开页面时加跑 `pnpm smoke`。

完成标准：schema 与引用校验通过，中英文结构对应，公开页面内容真实且图片正常加载。

## stops/

- 修改前阅读 `docs/deployment-yuque-sync.md`，并按 `update-route-stop` skill 执行。
- `id` 作为被引用键保持稳定，`order` 唯一并决定行驶顺序。
- zh 文件承载 frontmatter；`.en.md` 英文正文同伴与 zh 文件名前缀一致。
- 官方已抵达站点设为 `visited: true`，未来计划设为 `false`，途经点设为 `routeOnly: true`。
- 当前位置由最后一个已访问且非途经 stop 推导。
- 真实到达事件填写 ISO 日期并参与时间轴计算；未确认的信息保留未到达或直接省略。
- 日记场景分类统一在语雀日记数据及 override 文件中维护。

## notes/、people/

- 旅途日记在语雀维护，同步产物与 override 规则见 `src/data/AGENTS.md`。
- `people/met` 的中英文正文由 stop loader 组装；修改字段时同步 `people-schema.ts`。
