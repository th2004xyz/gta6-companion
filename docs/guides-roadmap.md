# GTA6 攻略站上线规划（v1.0）

> 日期：2026-11-29 ｜ 状态：P0/P1/P2 共 14 篇双语攻略全部完成并上线 ✅ ｜ 适用：SPEC v1.0 第 5 节 P3「发售后 Wiki 化转型」的执行细化

---

## 0. 一句话结论

发售已 10 天，**新闻红利期正在退潮，攻略需求正在上升**。路线是：先把「地图攻略 + 可用互动地图」上线抢 `GTA 6 map` 这个顶级词，再用新手/赚钱/100% 完成度攻略铺长尾，最后把所有攻略沉淀成常青 Wiki。

**核心判断**：我们不做「第二个 GTABase」（它已收录 6511 个地点 / 115 类）。我们做「**双语 + 可信度标签 + 地图闭环**」——这是英文大站给不了中文玩家的空档。

---

## 1. 为什么是现在

| 信号 | 数据 | 含义 |
|---|---|---|
| 存量玩家已成形 | Alinea 估算首周 5300 万份、约 700 万玩家游玩超 50 小时（标注为推测） | 有大量玩家已经从「看新闻」转到「卡关找攻略」 |
| SEO 时间窗 | 新页面通常需 4–8 周才排上名 | 现在上线，正好吃圣诞–新年假期流量高峰 |
| 竞品已铺开 | GTABase 6511 点/115 类；PlanetGTA6 932 点（148 个官方点）；18183 收录 1075 点 | 大而全赛道已拥挤，必须错位竞争 |
| 变现门槛 | SPEC L1：月会话 10K+ 才开 AdSense | 攻略是达到门槛的主力内容类型 |

---

## 2. 现状盘点：手里有什么

| 资产 | 现状 | 差距 |
|---|---|---|
| 新闻 | 94 篇（本次补 4 篇后） | 11-18 ~ 11-29 空白本次已补 |
| 互动地图 | `src/data/map-markers.json` 仅 **11 个标记**，版本 0.1.0 / 2026-06-25 | 数据文件自己的 disclaimer 就写着「发售后快速校正并铺满已确认数据」——欠账已到期 |
| 档案库 | 角色 10 / 载具 24 / 活动 20 | 发售后的实机数据可继续补，但优先级低于攻略 |
| 攻略 | **完全没有** `guides/` collection | 从零起步 |

> 结论：地图是全站最明确的欠账，也是 SPEC 认定的「最强护城河」。**攻略上线应该以地图为先导。**

---

## 3. 内容架构

### 3.1 栏目结构

```
src/content/guides/                  # 新建 collection（双语 Markdown，复用 splitLocaleContent）
├── gta-6-map-guide-leonida-regions.md
├── gta-6-interactive-map-guide.md
├── gta-6-getting-started-10-tips.md
├── gta-6-money-guide-early-game.md
├── gta-6-hidden-packages-guide.md
├── gta-6-100-percent-checklist.md
├── gta-6-wanted-system-explained.md
├── gta-6-properties-garages-guide.md
├── gta-6-waink-scans-guide.md
├── gta-6-collectible-cards-guide.md
├── gta-6-vehicles-personal-guide.md
└── gta-6-stunt-jumps-guide.md

src/app/[locale]/guides/
├── page.tsx                         # 攻略 Hub（卡片墙 + 分类筛选）
└── [slug]/page.tsx                  # 攻略详情（HowTo / ItemList JSON-LD）

src/components/guides/               # 新建
├── GuideChecklist.tsx               # 可勾选清单（localStorage）
├── GuideToc.tsx                     # 目录锚点
└── GuideMapLink.tsx                 # 攻略 → 地图深链
```

### 3.2 首批选题（双语 = 24 个页面）

**P0 — 首周上线，地图先导**

| # | slug | 中文标题 / 英文标题 | 目标关键词 | 核心数据 | 可信度 |
|---|---|---|---|---|---|
| 1 | `gta-6-map-guide-leonida-regions` | Leonida 地图全解：六大区域与官方标注点 / Leonida Map Explained | `GTA 6 map`、`Leonida map` | 官方 148 个地点、6 大区域 | confirmed |
| 2 | `gta-6-interactive-map-guide` | 互动地图使用指南：如何追踪收集品 / Interactive Map & Progress Tracking | `GTA 6 interactive map` | 本站点位 + 勾选进度 | confirmed |
| 3 | `gta-6-getting-started-10-tips` | 新手开荒最重要的 10 件事 / 10 Things to Do First | `GTA 6 beginner guide`、`GTA 6 tips` | 存档/银行/面罩/双主角训练 | reported |
| 4 | `gta-6-money-guide-early-game` | 开局赚钱：寻宝、销赃与金库 / How to Make Money Fast | `GTA 6 money guide` | Kenton 寻宝 $50K–200K/套、车辆销赃 $5K–50K | reported |
| 5 | `gta-6-hidden-packages-guide` | 隐藏包裹全收集 / Hidden Packages Locations | `GTA 6 hidden packages` | 147 个（GTABase 口径，需核对） | reported |

**P1 — 第 2–3 周**

| # | slug | 目标关键词 | 核心数据 |
|---|---|---|---|
| 6 | `gta-6-100-percent-checklist` | `GTA 6 100% completion` | 40 类清单；特技 300/397、WAiNK 100/108、车型 200/277、动物 100/255 |
| 7 | `gta-6-wanted-system-explained` | `GTA 6 wanted system` | 认知系统：面罩/换装/换车/切断视线 |
| 8 | `gta-6-properties-garages-guide` | `GTA 6 properties` | 安全屋随剧情解锁、车库 8 处可购 |
| 9 | `gta-6-waink-scans-guide` | `GTA 6 WAiNK scans` | 100/108 计入 100% |
| 10 | `gta-6-collectible-cards-guide` | `GTA 6 collectible cards` | 15/18 套计入 100%；金卡可卖 $500–1000+ |

**P2 — 第 4 周起** ✅ 已完成（2026-11-29）

`gta-6-vehicles-personal-guide`（个人载具与后备箱）、`gta-6-stunt-jumps-guide`（300/397）、`gta-6-mission-list-walkthrough`（任务全流程）、`gta-6-trophies-guide`（白金「Vice Got a Price!」，金奖杯「A Long Road」）。

> 说明：白金为「Vice Got a Price!」，100% 完成度对应金奖杯「A Long Road」——与 100% 清单攻略口径一致。

> 数据口径注意：不同站点统计数字不一致（GTABase 6511 点、PlanetGTA6 932 点、18183 1075 点）。**每篇必须写明数据来源与统计日期**，绝不混用口径。

---

## 4. 地图数据方案（核心工程）

### 4.1 现状问题

`src/lib/map.ts` 的 `MapMarker` 只有 6 类 `type`、3 态 `status`；`map-markers.json` 只有 11 个点，坐标是**真实佛州经纬度的近似值**（不是游戏内坐标系）。这意味着 scale up 到几百点必须先扩结构。

### 4.2 数据结构扩展（建议）

```ts
export type MarkerCategory =
  | "region" | "town" | "landmark" | "shop" | "activity"
  | "safehouse" | "garage" | "robbery" | "collectible"
  | "weapon" | "vehicle" | "transport" | "easteregg";

export interface MapMarker {
  id: string;
  name: string; name_en: string;
  coordinates: { lat: number; lng: number };
  category: MarkerCategory;              // 新增：筛选维度
  type: MarkerType;                      // 保留，兼容现有组件
  status: "confirmed" | "speculated" | "leaked";
  sourceTier: "official" | "reported" | "community";  // 新增：与竞品同样的可信度分层
  confidence: number;
  region: "Vice City" | "Leonida Keys" | "Grassrivers"
        | "Port Gellhorn" | "Ambrosia" | "Mount Kalaga"; // 新增
  isCollectible: boolean;                // 新增：是否计入 100%
  description: string; description_en: string;
  sources: { label: string; url: string }[];
}
```

### 4.3 数据分级策略（关键决策：不追 6511）

| 层级 | 内容 | 首批目标 | 标注 |
|---|---|---|---|
| L1 | 官方地图上精确标注的地点 | 148 个，交叉核对后录入 | `official` / confirmed |
| L2 | 核心功能区：安全屋、银行、枪店、喷漆店、收集品 | 约 50–80 个 | `reported` / confirmed |
| L3 | 社区补充、彩蛋、区域级地点 | 后续开放提交 | `community` / speculated |

**首批目标：200±50 个点，覆盖 6 大区域。** 宁可少而准，不要多而错——可信度标签是我们的招牌。

### 4.4 交互增强

- 按 `category` / `region` / `sourceTier` 三维筛选
- 勾选「已找到」→ `localStorage` 持久化，支持「隐藏已找到」（无需登录）
- 单个地点深链 `/zh/map?focus=<id>`，方便攻略内链与社媒分享
- 攻略页地点名点击后跳到地图并自动聚焦（见 `GuideMapLink`）
- 移动端双指缩放不劫持页面滚动（`map-view.tsx` 已处理，保持）

### 4.5 合规红线

- 不整库抓取竞品数据；每个点位人工核对并记录来源
- 图片优先用 Rockstar 官方媒体库，保留署名，遵守其媒体素材规则
- 页面固定声明：GTA / Rockstar 商标归各自权利人所有，本站为非官方粉丝站

---

## 5. 技术实现清单

1. `src/lib/content.ts:23` 的 `collections` 数组加入 `"guides"`；`NewsFrontmatter` 旁新增 `GuideFrontmatter`（`category`、`difficulty`、`faqs`、`last_updated`）
2. 新建 `src/app/[locale]/guides/page.tsx` 与 `[slug]/page.tsx`，复用 `MarkdownContent`、`StatusBadge`、`FaqJsonLd`、`DetailBreadcrumb`
3. 新建 `src/components/guides/` 三个组件（Checklist / Toc / MapLink）
4. `sitemap.ts` 纳入 guides 条目；详情页加 `HowToJsonLd` / `ItemListJsonLd`；保持 hreflang 双语互指
5. 内链规则：每篇攻略 ≥ 2 条内链（至少 1 条指向地图）；地图标记描述挂「相关攻略」反向链接
6. 地图数据结构扩展后，跑 `npm run build` 验证 11 个旧点位兼容

---

## 6. 执行路线图

| 阶段 | 范围 | 交付物 | 验收标准 |
|---|---|---|---|
| **0 · 准备**（0.5 天） | 老板拍板第 9 节事项；建 guides collection 骨架 | 目录 + 类型定义 | `npm run build` 通过 |
| **1 · 地图先导**（第 1 周） | P0 五篇双语 + 地图扩至 200 点 + 进度追踪 | 10 个攻略页 + 升级的地图页 | 地图筛选/勾选可用；页面数 ≥ 155 |
| **2 · 攻略铺开**（第 2–3 周） | P1 五篇双语 + 100% 清单组件 | 10 个攻略页 | 攻略 Hub 可分类浏览；sitemap 收录 |
| **3 · 沉淀与变现**（第 4 周+） | P2 四篇 + 社区提交入口 + AdSense 准备 | 完整 Wiki 骨架 | 月会话接近 L1 门槛 |

---

## 7. 上线流程（与新闻一致）

```
本地编辑 Markdown
  → node scripts/validate-frontmatter.js
  → npm run build
  → 老板确认后运行 publish-news.bat（脚本内含 git push origin main）
  → Vercel 自动部署（1–2 分钟）
  → 线上验证：sitemap / 页面 / OG / hreflang
```

> **注意**：`publish-news.ps1` 内置 `git push`，属于对外动作。按项目工作流规则，推送前必须先向老板确认。

---

## 8. 变现衔接

- 攻略页是 AdSense / Ezoic 的最佳载体（停留时长高）；达到月会话 10K 后开启
- 预购/版本对比页已有 affiliate 位（`src/data/purchase-links.json`），攻略页可复用 `PurchaseLinks` 组件
- 长期：攻略赞助位、周边联盟——对应 SPEC 的 L2

---

## 9. 风险与对策

| 风险 | 对策 |
|---|---|
| 数据不准导致信任受损 | 三态标签 + 来源链接 + 统计日期；宁少勿多 |
| 与竞品同质化 | 双语 + 官方底图 + 地图↔攻略闭环 |
| 版权 | 不整库抓取；图片用官方媒体库并署名；固定免责声明 |
| 工作量失控 | 严格按 P0→P1→P2 推进，首批只做 5 篇 |

---

## 10. 需要老板拍板的事项

1. **本次 4 篇新闻是否立即推送上线？**（脚本含 git push，需你点头）
2. 攻略首批做**中英双语**还是先做英文？（建议双语，这是现有差异化）
3. 地图首批 **200±50 个点**的目标是否认可？（不追 GTABase 的 6511）
4. 是否使用 Rockstar 官方媒体库图片并保留署名？
5. 阶段 1 的 5 篇 P0 选题顺序是否同意？

---

## 变更记录

| 版本 | 日期 | 变更 |
|---|---|---|
| v1.0 | 2026-11-29 | 首版：确立地图先导、"双语+可信度+地图闭环"差异化、P0-P2 选题与数据结构方案 |
| v1.1 | 2026-11-29 | P0/P1/P2 共 14 篇双语攻略全部写完；补回 P0 的 100% 清单内链；校验脚本纳入 guides；全部内链与目标文件一一核对通过 |
