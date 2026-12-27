# Data guide

编辑前先确认文件的权威来源。本目录分为同步生成物与仓库内人工源。

## 同步生成物

| 文件 | 权威来源 | 同步入口 |
|---|---|---|
| `live-videos.json` | 飞书 Base「基地车路上视频」 | `scripts/sync-live-videos.mjs` |
| `yuque-journals.json` | 公开语雀知识库 + 人工 overrides | `scripts/sync-yuque-journals.mjs` |

修正内容时编辑外部源、override 或同步映射，再运行同步脚本重写生成物。

- 用户明确指定某篇日记城市时，按 `docs/deployment-yuque-sync.md` 写入 `journal-city-overrides.json` pin 并同步即时展示值。
- 日记场景 pin 写入 `journal-category-overrides.json`，取值使用 `science | industry | maker | education`。

## 人工数据

`team.json`、`boardings.json`、`vessels.json`、`expeditions.json`、`faq.json`、`partners.json`、`heroes.json`、`press.json`、timeline/config 和 override 文件在仓库内维护。`equipment.json` 当前为空数组 `[]`。

`yuque-journals.json` 驱动 `/journals`、`journalsIndexJsonLd` 和 `llms.txt` 语雀索引。

- 修改 `id` 前搜索所有消费者与校验；稳定 `id` 与显示名解耦。
- 面向访客的字段同步维护 `_en`，并让 `src/content.config.ts` 或本地类型覆盖新字段。
- 团队成员、头像、交接使用 `update-team-member` skill；媒体报道使用 `add-press-entry` skill。
- schema 变更同步生产者、同步脚本（如有）、装配层、类型、组件和校验。

完成标准：`pnpm check` 通过，数据来源一致，新增引用可解析，中英文消费者字段完整。
