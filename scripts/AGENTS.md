# Scripts guide

本目录包含内容校验、外部同步和图片派生脚本，运行于本地、GitHub Actions 或构建前流程。脚本保持无交互、确定性，并在失败时输出清晰信息。

## 修改流程

1. 先查清调用方：`package.json`、`.github/workflows/`、Docker/build 或文档。
2. 保持输入权威与输出边界，每个同步脚本只更新它声明的生成物与资源目录。
3. 把可测试的解析和决策逻辑放进 `scripts/lib/`，网络请求与文件写入留在入口脚本。
4. 用 fixture 或现有脚本路径验证纯逻辑；有凭据时再跑完整同步入口验证 CI 行为。
5. 同步更新相关 workflow、schema、消费者与 runbook，并运行 `pnpm check`。

完成标准：无凭据时给出清晰错误或安全停驻，有凭据时重复运行结果一致，校验能够拦截半完成数据。

## 同步与校验入口

- `sync-live-videos.mjs`：从飞书 Base 生成 `src/data/live-videos.json`。修改飞书 Base 内容或结构使用 `lark-cli --as user`。
- `sync-yuque-journals.mjs`：生成 `src/data/yuque-journals.json`。已匹配城市保持 sticky，override 优先；`city: "yuque"` 条目允许重新推断。
- `CITY_KEYWORDS`：登记别名与 fold-in；站点主名称以 `src/content/stops/` 为准。
- 城市锁实现：`resolveSyncedCity`、`parseCityOverrides`、sync overlay 和 `validateJournalCityOverrides`，仅在任务明确要求变更锁机制时修改。
- `validate-site.mjs`：跨文件约束的执行规范；新增数据关系时补充能定位到具体文件与 `id` 的校验。

图片派生规则见 `docs/image-derivatives.md`，派生图由构建前脚本生成，页面装配保留原图 fallback。
