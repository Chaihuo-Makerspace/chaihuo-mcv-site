# Playwright harness guide

本目录验证公开站点的路由、语义和视觉完整性，聚焦用户可观察契约。

## 测试职责

- `smoke.spec.ts`：核心 zh/en 路由、航次归档路由、404、旧文档重定向和 `/live/admin` 鉴权可访问性。
- `ui-audit.spec.ts`：语言、landmark、可见 h1、图片 alt、交互名称和链接命名。
- `visual.spec.ts`：桌面与移动端内容完整性、横向溢出、运行时错误和截图产物。

## 修改流程

1. 围绕用户可观察契约编写断言：路由可访问、关键内容可见、控件可操作、布局整洁。
2. 定位器优先使用语义角色、可访问名称、路径或专用 data attribute。
3. 公共路由变化同步 zh/en case；详情与归档路由 case（`detailRoutes` 中的 `/expeditions/[id]`）与真实注册表保持一致。
4. 先跑目标 spec，再按改动范围跑 `pnpm harness`。失败时查看 Playwright report 与截图定位根因。

完成标准：测试在生产 preview 上稳定覆盖目标契约，对常规文案和样式微调保持健壮，并在真实回归时明确失败。

默认配置会自动构建站点并在 `127.0.0.1:4322` 启动 preview；调试已有服务器时设置 `TEST_BASE_URL`。
