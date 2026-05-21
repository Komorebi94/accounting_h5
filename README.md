# 记局助手 H5

基于 **React + TypeScript** 的纯前端记局 Web 应用，用于朋友间娱乐记账与统计。无后端、无账号，数据保存在浏览器本地；支持手机与 PC，可部署至 GitHub Pages。

**在线访问**：https://komorebi94.github.io/accounting_h5/

## 功能概览

| 模块 | 说明 |
|------|------|
| 首页 | 选择玩法、继续上次、数据管理（导出/导入/清空）、免责声明 |
| 记账 | 添加人员、设庄、点数加减/手输、赢/输标记、锁定、结算、重置、随机点名 |
| 统计 | 人员汇总排行、历史明细表、清空本玩法记录 |
| 设置 | 各玩法独立配置（震动、默认点数、上限等） |

首次打开需同意免责声明；不同意无法使用。

## 内置玩法

| 玩法 | `modeId` | 说明 |
|------|----------|------|
| 庄家零和 | `banker_zero_sum` | 指定庄家，闲家赢 / 赢×2 / 输，庄家点数自动找平 |
| 自由对战 | `free_for_all` | 无庄家，每人标记赢 / 输，一局零和 |

每种玩法拥有**独立的**历史记录与设置（`localStorage` 分键存储，互不混读）。

## 技术栈

- React 18 + TypeScript 5
- Vite 5
- React Router 6（Hash 路由，适配 GitHub Pages）
- Zustand（局内会话状态）
- CSS Modules + CSS 变量
- Vitest + ESLint + Prettier（4 空格缩进）

## 本地开发

```bash
npm install
npm run dev
```

开发服务器监听 `0.0.0.0`，局域网内可用本机 IP 访问（便于手机联调）。

常用命令：

```bash
npm run build          # 类型检查 + 生产构建
npm run preview        # 预览构建结果
npm run test           # 单元测试
npm run lint           # ESLint
npm run format         # Prettier 格式化
npm run format:check   # 格式校验（CI 可用）
```

## 路由示例

```
#/                                    首页
#/game/banker_zero_sum/records        庄家零和 · 记账
#/game/banker_zero_sum/statistics     统计
#/game/banker_zero_sum/settings       设置
#/game/free_for_all/records           自由对战 · 记账
```

## 数据与备份

- 存储键前缀：`accounting_h5`
- 首页 **数据管理** 支持：
  - 复制全部玩法数据到剪贴板
  - 导出 JSON 文件
  - 从 JSON 导入
  - 清空所有玩法数据

清除浏览器数据或换设备会导致记录丢失，请定期导出备份。

## 部署（GitHub Pages）

仓库已配置 [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml)：推送到 `main` 分支后自动构建并发布。

1. 仓库 **Settings → Pages** 中确认 Source 为 GitHub Actions
2. 构建使用 `base: /accounting_h5/`（与仓库名一致）

本地模拟生产构建：

```bash
GITHUB_ACTIONS=true npm run build
npm run preview
```

## 项目结构（简要）

```
src/
├── play-modes/       # 玩法插件（engine、设置面板、注册）
├── pages/            # 首页、记账、统计、设置
├── contexts/         # PlayMode、全局反馈（Toast / 弹窗）
├── services/         # 存储与玩法注册
├── layouts/          # 玩法工作区布局（底栏 Tab）
└── components/       # 人员卡片、明细表等
```

扩展新玩法见 [docs/TECHNICAL.md](./docs/TECHNICAL.md)。

## 文档

- [技术文档 v2](./docs/TECHNICAL.md) — 架构、存储键、PlayMode 插件、测试与里程碑

## 许可说明

仅供个人或朋友间娱乐记账辅助，请遵守当地法律法规，理性娱乐。
