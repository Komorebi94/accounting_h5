# 记分助手 H5 技术文档

**版本**：v2.0  
**目标平台**：Web（H5），兼容移动端与 PC  
**技术栈**：React 18 + TypeScript + Vite  
**部署**：GitHub Pages（静态站点）

---

## 1. 核心设计思想

本产品按 **「玩法（PlayMode）」** 组织，而不是「全局一份数据 + 按玩法过滤」。

| 原则 | 说明 |
|------|------|
| **玩法即工作区** | 每种记分玩法拥有独立的历史记录、独立设置、独立统计视图 |
| **数据物理隔离** | 各玩法使用不同的 `localStorage` 键（或独立命名空间），互不混读 |
| **规则即插件** | 算法、记账 UI、设置项、统计展示均由 `PlayMode` 插件声明 |
| **首页仅做入口** | 首页只负责选择与概览；进入玩法后才出现记账 / 统计 / 设置 Tab |

```mermaid
flowchart TB
    Home[首页]
    subgraph WS1["玩法 A 工作区"]
        R1[记账]
        S1[统计 A 专属数据]
        C1[设置 A 专属配置]
    end
    subgraph WS2["玩法 B 工作区"]
        R2[记账]
        S2[统计 B 专属数据]
        C2[设置 B 专属配置]
    end
    Home --> WS1
    Home --> WS2
```

---

## 2. 文档目的与产品边界

用 **React + TypeScript** 实现纯前端记分助手，通过 **GitHub Pages** 发布。无后端、无账号；所有数据存于浏览器。

| 层级 | 范围 |
|------|------|
| 应用级 | 首页、最近玩法、全量导出/清空、关于 |
| 玩法级 | 记账、本玩法统计、本玩法设置 |
| 局级 | 当前未结算的人员与输赢状态（仅内存，默认不持久化） |

---

## 3. 信息架构与路由

### 3.1 路由表

```
/                                    → 首页（玩法列表）
/game/:modeId                        → 重定向 /game/:modeId/records
/game/:modeId/records               → 记账
/game/:modeId/statistics            → 统计（只读本玩法数据）
/game/:modeId/settings              → 设置（只读写本玩法配置）
```

- 非法 `modeId` → 重定向 `/`  
- 玩法内：**记账 | 统计 | 设置** 三 Tab（移动端底栏 / PC 侧栏）  
- **不再有「全局我的页」承载玩法配置**；应用级操作放在首页底部或首页菜单  

### 3.2 页面职责

| 页面 | 数据范围 | 职责 |
|------|----------|------|
| 首页 | `app_meta` + 各玩法摘要 | 选玩法、继续上次、全应用导出/清空 |
| 记账 | 当前 `modeId` 局内状态 + 本玩法 `settings` | 人员、结算、锁定 |
| 统计 | 当前 `modeId` 的 `records` only | 汇总、明细、清空**本玩法**历史 |
| 设置 | 当前 `modeId` 的 `settings` only | 本玩法规则参数、记账页显示项等 |

### 3.3 用户流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant H as 首页
    participant G as 玩法工作区
    participant LS as localStorage

    U->>H: 选择「庄家零和」
    H->>G: /game/banker_zero_sum/records
    G->>LS: 读取 banker_zero_sum 的 settings
    U->>G: 记账并结算
    G->>LS: append 至 banker_zero_sum 的 records
    U->>G: 打开统计 Tab
    G->>LS: 只读 banker_zero_sum 的 records
    U->>G: 打开设置 Tab
    G->>LS: 更新 banker_zero_sum 的 settings
```

---

## 4. 技术选型

| 类别 | 选型 | 理由 |
|------|------|------|
| 框架 | React 18 | 组件化 + 玩法级 Settings 面板 |
| 语言 | TypeScript 5.x | 各玩法 `Settings` 泛型约束 |
| 构建 | Vite 5 | 静态部署、GH Pages `base` 简单 |
| 路由 | React Router 6 | 嵌套路由表达玩法工作区 |
| 状态 | Zustand | `usePlaySessionStore`（局内）+ 玩法 Context |
| 存储 | `localStorage` 分玩法键 | 天然隔离，无需运行时 filter |
| 样式 | CSS Modules + CSS 变量 | 响应式 PC / 移动 |

### 4.1 浏览器支持

| 环境 | 最低要求 |
|------|----------|
| 移动端 | iOS Safari 14+、Android Chrome 90+、主流国产浏览器最新两个大版本 |
| PC | Chrome 90+、Edge 90+、Firefox 90+、Safari 14+ |

---

## 5. 系统架构

### 5.1 分层

```
┌──────────────────────────────────────────────────────────┐
│  Pages: Home | Records | Statistics | Settings (per mode) │
├──────────────────────────────────────────────────────────┤
│  play-modes/*/  (UI 片段: SettingsPanel, StatExtras)    │
├──────────────────────────────────────────────────────────┤
│  Features: PersonList, SettleToolbar, RoundTable, …       │
├──────────────────────────────────────────────────────────┤
│  PlayModeProvider (modeId from URL)                        │
├──────────────────────────────────────────────────────────┤
│  Services: playModeRegistry, playDataService, appMeta      │
├──────────────────────────────────────────────────────────┤
│  Domain: play-modes/*/engine.ts + aggregate.ts             │
├──────────────────────────────────────────────────────────┤
│  Storage: adapter + keyBuilder(modeId)                     │
└──────────────────────────────────────────────────────────┘
```

### 5.2 PlayMode 插件（核心抽象）

每种玩法实现一个 **`PlayModePlugin`**，统一注册到 `playModeRegistry`。

```typescript
// src/play-modes/types.ts
export type ModeId = 'banker_zero_sum' | 'free_for_all'

/** 各玩法自定义设置，联合类型随玩法扩展 */
export type ModeSettings =
  | BankerZeroSumSettings
  | FreeForAllSettings

export interface PlayModeMeta {
  id: ModeId
  label: string
  description: string
  theme?: { accent: string }
}

export interface PlayModeContext<TSettings extends ModeSettings> {
  modeId: ModeId
  settings: TSettings
}

export interface PlayModePlugin<TSettings extends ModeSettings> {
  meta: PlayModeMeta

  /** 默认设置，首次进入或清空后使用 */
  defaultSettings: TSettings

  /** 记账页：需要哪些操作（庄、赢 double 等） */
  recordsUi: {
    needBanker: boolean
    results: Array<'win' | 'win_double' | 'lose'>
    showPicker: boolean
  }

  validate(people: Person[], ctx: PlayModeContext<TSettings>): SettleError | null
  buildRound(people: Person[], ctx: PlayModeContext<TSettings>): Round

  /**
   * 可选：玩法专属统计（如庄家坐庄次数）
   * 返回区块数据，由 StatisticsPage 挂载到通用汇总下方
   */
  extraStats?(records: Round[]): unknown

  /** 设置页 React 组件，只渲染本玩法表单项 */
  SettingsPanel: React.ComponentType<{
    settings: TSettings
    onChange: (next: TSettings) => void
  }>
}
```

**新增玩法 checklist**：

1. `ModeId` 增加枚举  
2. 新建 `src/play-modes/<id>/`：`settings.ts`、`engine.ts`、`SettingsPanel.tsx`  
3. `registry.ts` 注册  
4. 首页卡片自动出现；存储键自动按 `modeId` 生成  
5. 补充 `engine.test.ts`  

### 5.3 玩法 Context（避免 prop drilling）

```typescript
// src/contexts/PlayModeContext.tsx
// 在 GameLayout 内根据 URL modeId 注入：
// - plugin
// - settings（来自 playDataService.loadSettings(modeId)）
// - updateSettings(partial)
// - records / appendRound / clearRecords
```

子页面（记账 / 统计 / 设置）只消费 Context，不直接拼 storage key。

---

## 6. 数据模型

### 6.1 通用类型（`src/types/game.ts`）

```typescript
export interface Person {
  id: string
  name: string
  number: number
  isBanker: boolean
  result: '' | 'win' | 'win_double' | 'lose'
}

export interface RoundPerson {
  id: string
  name: string
  isBanker: boolean
  number: number
  result: 'win' | 'lose' | 'win_double' | ''
  delta: number
}

/** 一局历史；modeId 冗余存储便于全量导出校验 */
export interface Round {
  id: number
  createdAt: number
  modeId: ModeId
  people: RoundPerson[]
}

export interface PersonStat {
  name: string
  total: number
  rounds: number
  winCount: number
  loseCount: number
}
```

### 6.2 各玩法设置类型（示例）

```typescript
// src/play-modes/banker-zero-sum/settings.ts
export interface BankerZeroSumSettings {
  vibrateOnSettle: boolean
  showPicker: boolean
  defaultNumber: number
  allowNegative: boolean
  maxBet: number // 0 = 不限制
}

export const DEFAULT_BANKER_ZERO_SUM_SETTINGS: BankerZeroSumSettings = {
  vibrateOnSettle: true,
  showPicker: true,
  defaultNumber: 0,
  allowNegative: false,
  maxBet: 0,
}

// src/play-modes/free-for-all/settings.ts
export interface FreeForAllSettings {
  vibrateOnSettle: boolean
  defaultNumber: number
  maxBet: number
}
```

不同玩法可有**完全不同**的字段；设置页只挂载该玩法的 `SettingsPanel`。

### 6.3 应用级元数据

```typescript
// src/types/app.ts
export interface AppMeta {
  version: 1
  lastModeId?: ModeId
}
```

---

## 7. 存储设计（按玩法隔离）

### 7.1 键命名规范

```typescript
// src/storage/keys.ts
const PREFIX = 'accounting_h5'

export const storageKeys = {
  appMeta: `${PREFIX}:app_meta`,
  modeRecords: (modeId: ModeId) => `${PREFIX}:mode:${modeId}:records`,
  modeSettings: (modeId: ModeId) => `${PREFIX}:mode:${modeId}:settings`,
} as const
```

| 键 | 内容 | 读写方 |
|----|------|--------|
| `accounting_h5:app_meta` | `AppMeta` | 首页、应用管理 |
| `accounting_h5:mode:{modeId}:records` | `Round[]` | 该玩法记账 / 统计 |
| `accounting_h5:mode:{modeId}:settings` | 玩法专属 `TSettings` | 该玩法设置 / 记账 |

**禁止**使用全局 `accounting_records` / `accounting_settings` 再在内存里 `filter`——统计与设置页只访问本玩法键。

### 7.2 PlayDataService

```typescript
// src/services/playDataService.ts
export const playDataService = {
  getRecords(modeId: ModeId): Round[] {
    return getJson(storageKeys.modeRecords(modeId), [])
  },
  appendRound(modeId: ModeId, round: Round): void {
    const list = this.getRecords(modeId)
    setJson(storageKeys.modeRecords(modeId), [...list, round])
  },
  clearRecords(modeId: ModeId): void {
    localStorage.removeItem(storageKeys.modeRecords(modeId))
  },

  getSettings<T extends ModeSettings>(modeId: ModeId, defaults: T): T {
    return getJson(storageKeys.modeSettings(modeId), defaults)
  },
  saveSettings(modeId: ModeId, settings: ModeSettings): void {
    setJson(storageKeys.modeSettings(modeId), settings)
  },
  clearSettings(modeId: ModeId, defaults: ModeSettings): void {
    setJson(storageKeys.modeSettings(modeId), defaults)
  },
}
```

### 7.3 全量导出 / 清空（仅首页）

```typescript
// src/services/appDataService.ts
export interface AppExportBundle {
  meta: AppMeta
  modes: Record<ModeId, { records: Round[]; settings: ModeSettings }>
}

export function exportAll(): AppExportBundle { /* 遍历 registry 所有 modeId */ }
export function importAll(bundle: AppExportBundle): void { /* 按 mode 写回 */ }
export function clearAllModes(): void { /* 删除所有 mode:* 键 + 重置 meta */ }
```

### 7.4 JSON 适配器

```typescript
export function getJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw == null) return fallback
    return (JSON.parse(raw) as T) ?? fallback
  } catch {
    return fallback
  }
}

export function setJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}
```

---

## 8. 领域逻辑

### 8.1 结算（玩法内 `engine.ts`）

以庄家零和为例（`src/play-modes/banker-zero-sum/engine.ts`）：

```typescript
export function validateBankerZeroSum(
  people: Person[],
  settings: BankerZeroSumSettings
): SettleError | null {
  if (!people.length) return 'NO_PEOPLE'
  const banker = people.find((p) => p.isBanker)
  if (!banker) return 'NO_BANKER'
  const others = people.filter((p) => !p.isBanker)
  if (!others.length) return 'NO_NON_BANKER'
  if (others.some((p) => !p.result)) return 'UNMARKED_RESULT'
  return null
}

export function buildBankerZeroSumRound(
  people: Person[],
  modeId: ModeId
): Round {
  // delta 计算：赢 +n、赢 double +2n、输 -n；庄家 = -Σ闲家
  // ...
  return { id: Date.now(), createdAt: Date.now(), modeId, people: roundPeople }
}
```

记账页结算：

```typescript
const plugin = usePlayMode()
const err = plugin.validate(people, { modeId, settings })
if (err) return toast(SETTLE_ERROR_MESSAGES[err])
const round = plugin.buildRound(people, { modeId, settings })
playDataService.appendRound(modeId, round)
if (settings.vibrateOnSettle) vibrateShort()
```

### 8.2 统计（通用 + 可选扩展）

**通用聚合**（`src/domain/aggregate.ts`）——输入已是单玩法 `records`，无需 filter：

```typescript
export function aggregateByPerson(records: Round[]): PersonStat[] {
  const map = new Map<string, PersonStat>()
  for (const round of records) {
    for (const p of round.people) {
      if (!p.name) continue
      const stat = map.get(p.name) ?? {
        name: p.name,
        total: 0,
        winCount: 0,
        loseCount: 0,
        rounds: 0,
      }
      const delta = Number(p.delta) || 0
      stat.total += delta
      stat.rounds += 1
      if (delta > 0) stat.winCount++
      else if (delta < 0) stat.loseCount++
      map.set(p.name, stat)
    }
  }
  return [...map.values()].sort((a, b) => b.total - a.total)
}
```

**StatisticsPage 结构**：

1. `records = playDataService.getRecords(modeId)`  
2. `stats = aggregateByPerson(records)` → 通用卡片  
3. `RoundDetailTable(records)` → 通用明细（最新在前）  
4. `{plugin.extraStats?.(records)}` → 玩法专属区块（可选）  
5. 「清空本玩法历史」→ `clearRecords(modeId)`  

### 8.3 内置玩法（v1）

| modeId | 名称 | 设置项（独立） | 记账特点 |
|--------|------|----------------|----------|
| `banker_zero_sum` | 庄家零和 | 震动、随机点名、默认点数、负点数、上限 | 庄家 + 赢/赢 double/输 |
| `free_for_all` | 自由对战 | 震动、默认点数、上限 | 无庄 + 赢/输 |

---

## 9. 项目结构

```
accounting_h5/
├── .github/workflows/deploy.yml
├── docs/TECHNICAL.md
├── public/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── types/
│   │   ├── game.ts
│   │   └── app.ts
│   ├── storage/
│   │   ├── adapter.ts
│   │   └── keys.ts
│   ├── services/
│   │   ├── playDataService.ts
│   │   ├── appDataService.ts
│   │   └── playModeRegistry.ts
│   ├── domain/
│   │   └── aggregate.ts
│   ├── play-modes/
│   │   ├── types.ts
│   │   ├── registry.ts
│   │   ├── banker-zero-sum/
│   │   │   ├── index.ts          # 导出 plugin
│   │   │   ├── settings.ts
│   │   │   ├── engine.ts
│   │   │   ├── SettingsPanel.tsx
│   │   │   └── engine.test.ts
│   │   └── free-for-all/
│   │       └── …
│   ├── contexts/
│   │   └── PlayModeContext.tsx
│   ├── stores/
│   │   └── usePlaySessionStore.ts   # people, locked, pickedName
│   ├── layouts/
│   │   ├── GameLayout.tsx
│   │   ├── MobileTabLayout.tsx
│   │   └── DesktopLayout.tsx
│   ├── pages/
│   │   ├── HomePage/
│   │   ├── RecordsPage/
│   │   ├── StatisticsPage/
│   │   └── SettingsPage/            # 挂载 plugin.SettingsPanel
│   ├── components/
│   │   ├── ModeCard/
│   │   ├── PersonCard/
│   │   ├── RoundDetailTable/
│   │   ├── AppManageDrawer/         # 全量导出/清空
│   │   └── ui/
│   └── styles/
├── vite.config.ts
└── package.json
```

---

## 10. 页面实现要点

### 10.1 首页 `HomePage`

| 功能 | 实现 |
|------|------|
| 玩法卡片 | `registry.list()` → `ModeCard`，展示 `meta.label`、`meta.description` |
| 摘要信息 | 可选：`getRecords(id).length` 作为「已记 N 局」 |
| 继续上次 | `app_meta.lastModeId` 置顶快捷入口 |
| 进入玩法 | `navigate(/game/${id}/records)`，更新 `lastModeId` |
| 应用管理 | 导出全部玩法 JSON、导入、清空所有玩法数据 |

### 10.2 `GameLayout`

- 校验 `modeId`，挂载 `PlayModeProvider`  
- 顶栏：玩法名 + 返回首页（`confirm` 未保存局内状态）  
- Tab：**记账 / 统计 / 设置**  

### 10.3 记账页 `RecordsPage`

- 从 Context 读 `settings`、`plugin.recordsUi`  
- 点数增减遵守本玩法 `settings`（`maxBet`、`allowNegative` 等）  
- 结算写入 **本玩法** `records` 键 only  
- 局内 `people` 存 `usePlaySessionStore`，离开玩法路由时清空  

### 10.4 统计页 `StatisticsPage`

- **仅** `playDataService.getRecords(modeId)`  
- 不与其它玩法记录合并展示  
- 清空只调 `clearRecords(modeId)`  

### 10.5 设置页 `SettingsPage`

- 标题：「{玩法名} 设置」  
- 渲染 `<plugin.SettingsPanel settings={settings} onChange={save} />`  
- 每次 `onChange` 调用 `playDataService.saveSettings(modeId, next)`  
- 可提供「恢复默认设置」（`defaultSettings`）  

---

## 11. 响应式与 UI

### 11.1 断点

| 断点 | 布局 |
|------|------|
| `< 768px` | 玩法内底部三 Tab；记账页双层 fixed 底栏 |
| `≥ 768px` | 左侧三 Tab + 内容区 `max-width: 720px` |

### 11.2 设计变量

```css
:root {
  --color-primary: #07c160;
  --color-win: #4cd964;
  --color-lose: #ff3b30;
  --tab-bar-height: 56px;
  --safe-bottom: env(safe-area-inset-bottom, 0px);
}
```

---

## 12. 工程与部署

### 12.1 初始化

```bash
npm create vite@latest . -- --template react-ts
npm install react-router-dom zustand
npm install -D vitest jsdom
```

### 12.2 `vite.config.ts`

```typescript
const repoName = 'accounting_h5'
export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_ACTIONS ? `/${repoName}/` : '/',
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
})
```

### 12.3 路由部署

首版推荐 **HashRouter**，避免 GitHub Pages 刷新 404：

`https://<user>.github.io/accounting_h5/#/game/banker_zero_sum/statistics`

### 12.4 GitHub Actions

`push main` → `npm ci` → `GITHUB_ACTIONS=true npm run build` → `deploy-pages`（见仓库 `.github/workflows/deploy.yml` 模板，与 v1 相同）。

---

## 13. 测试策略

| 对象 | 内容 |
|------|------|
| `engine.ts` | 各玩法 validate / buildRound、零和约束 |
| `playDataService` | 键隔离：mode A 写入不影响 mode B |
| `aggregate.ts` | 汇总排序与 win/lose 计数 |
| 手工 | 两玩法各结算一局 → 统计/设置互不影响 |

```typescript
it('storage isolation', () => {
  playDataService.appendRound('banker_zero_sum', roundA)
  expect(playDataService.getRecords('free_for_all')).toHaveLength(0)
})
```

---

## 14. 实施里程碑

| 阶段 | 交付 |
|------|------|
| M0 | Vite + 首页 + `GameLayout` 三 Tab 路由 + 分玩法 storage |
| M1 | `PlayModePlugin` + `banker_zero_sum` 全套（记账/统计/设置） |
| M2 | `free_for_all` 玩法 + 设置页组件化 |
| M3 | 首页摘要、全量导出/导入、GH Pages |
| M4 | 单测、响应式抛光 |

**约 3.5～4 人日**。

---

## 15. 与旧版文档（v1.1）差异摘要

| 旧思路 | v2 思路 |
|--------|---------|
| 全局 `accounting_records` + 按 `ruleId` 过滤 | 每玩法独立 `mode:{id}:records` |
| 全局 `accounting_settings` + `needBanker` 开关 | 每玩法独立 `settings` 类型与设置页 |
| 「我的」页混合全局与玩法配置 | 设置 Tab 在玩法内；首页只做应用管理 |
| `ScoringRule` | `PlayModePlugin`（含 `SettingsPanel`） |

---

## 16. 参考命令

```bash
npm run dev
GITHUB_ACTIONS=true npm run build && npm run preview
npm run test
```

---

**维护说明**：新增玩法 → 更新 `ModeId`、`registry`、storage 键自动生成无需改 service；若调整路由或存储前缀 → 同步第 3、7 节。
