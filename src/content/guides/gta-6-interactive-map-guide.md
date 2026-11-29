---
title: "互动地图使用指南：筛选、标记进度与深链分享"
title_en: "Interactive Map Guide: Filters, Progress Tracking and Deep Links"
status: confirmed
last_updated: 2026-11-29
date: 2026-11-29
tags: [gameplay]
author: GTA6 Companion Editorial
category: map
difficulty: beginner
summary: "本站互动地图以 Rockstar 官方底图为基准，收录 200+ 个点位。这篇说明如何按类型、区域和来源分级筛选，如何用勾选功能追踪收集进度（保存在本机浏览器），以及如何通过深链分享单个地点。"
summary_en: "Our interactive map uses Rockstar's official base map and carries 200+ markers. This guide explains how to filter by type, region and source tier, track collectibles with local progress saving, and share individual locations via deep links."
sources:
  - label:
      zh: 本站地图数据文件
      en: This site's map data file
    url: https://github.com/th2004xyz/gta6-companion/blob/main/src/data/map-markers.json
  - label:
      zh: Planet GTA6（官方底图考据）
      en: Planet GTA6 (official base map research)
    url: https://www.planetgta6.com/en/map/
  - label:
      zh: Rockstar Games 官方站 Leonida 专区
      en: Rockstar Games official Leonida section
    url: https://www.rockstargames.com/VI
faqs:
  - question:
      zh: "勾选进度会同步到手机和电脑吗？"
      en: "Does my progress sync between phone and desktop?"
    answer:
      zh: "目前不会。进度保存在当前浏览器的 localStorage 中，无需登录，但换设备或换浏览器会丢失。跨设备同步属于后续计划。同一个浏览器里关闭再打开，进度会保留。"
      en: "Not yet. Progress is stored in the current browser's localStorage — no login required, but switching devices or browsers loses it. Cross-device sync is planned. Within the same browser, progress persists after closing and reopening."
  - question:
      zh: "地图上的坐标是游戏内坐标吗？"
      en: "Are the map coordinates in-game coordinates?"
    answer:
      zh: "不是。游戏没有公开经纬度坐标系，我们的点位是按 Rockstar 官方地图的相对位置，近似映射到一张佛州南部风格的底图上。相对位置可靠，绝对经纬度仅供定位参考，不代表游戏里的真实数值。"
      en: "No. The game does not expose a latitude/longitude system. Our markers are an approximate mapping of Rockstar's official map onto a South-Florida-style base map. Relative positions are reliable; absolute coordinates are for reference only and do not represent in-game values."
---

## 中文正文

打开[互动地图](/zh/map)，你会看到一张以 Vice City 为中心、覆盖整个 Leonida 的暗色地图。下面是把它用顺手的完整说明。

**第一步：看懂可信度标签**

每个点位都有两层标注：

- **状态（三态）**：`已确认`（官方或实机证实）、`推测`（社区考据）、`泄漏`（未正式公布的信息）
- **来源分级**：`official`（官方地图精确标注）、`reported`（可信媒体报道）、`community`（社区补充）

**不要把不同级别的点当成同等可靠。** 官方点是锚点，社区点只是线索。本站所有点位都附来源链接，点开标记就能看到。

**第二步：按类别筛选**

右上角的过滤面板支持按类型开关：地标、活动、资产、商店、载具、兴趣点。关掉 distraction 类别（例如商店）能让你在找收集品时清晰很多。

> 小技巧：找隐藏包裹时，先关掉「餐饮」「商店」这类密集分类，再逐区推进。

**第三步：标记「已找到」**

点击任意标记，在弹窗中勾选后，该点会从地图上隐藏（可切换「显示已找到」恢复）。进度保存在**当前浏览器的 localStorage**——不上传、不需要账号，换设备不会同步。

这是清「隐藏包裹」「收藏卡」这类长清单最省力的办法：每捡一个就勾掉，不必反复核对同一处。

**第四步：深链分享**

每个地点都有独立链接，形如 `/zh/map?focus=<点位ID>`。把它发到群里或贴在攻略里，对方打开地图会自动定位到该点。本站攻略里的地点名也都接了这个入口。

**移动端操作**

- 单指拖动平移，双指缩放
- 双指缩放不会劫持页面滚动（已针对移动端优化）
- 过滤面板在手机上浮于右上角，点按即可开关

**数据声明**

本项目为非官方粉丝站。GTA 与 Grand Theft Auto 为 Rockstar Games 商标。地图坐标是按官方底图相对位置做的近似映射，不代表游戏内真实经纬度。发现错点？欢迎到 GitHub 仓库提交 Issue 并附来源。

相关阅读：[Leonida 地图全解](/zh/guides/gta-6-map-guide-leonida-regions) · [隐藏包裹全收集](/zh/guides/gta-6-hidden-packages-guide) · [官方 Leonida 地图发布](/zh/news/2026-11-19-official-leonida-map-poster-released)

---

## Overview

Open the [interactive map](/en/map) and you will see a dark map centred on Vice City and covering all of Leonida. Here is how to get the most out of it.

**Step 1: read the credibility labels**

Every marker carries two layers of information:

- **Status**: `confirmed` (official or verified in gameplay), `speculated` (community research), `leaked` (not officially announced)
- **Source tier**: `official` (exact on Rockstar's map), `reported` (credible press), `community` (community additions)

**Do not treat all markers as equally reliable.** Official points are anchors; community points are leads. Every marker includes a source link — open the popup to see it.

**Step 2: filter by category**

The panel in the top-right toggles types: landmark, activity, asset, shop, vehicle and POI. Turning off noisy categories such as shops makes collectible hunting much clearer.

> Tip: when hunting hidden packages, switch off dense categories like food and drink first, then work region by region.

**Step 3: mark items as found**

Open a marker and tick it off; the point hides from the map (toggle "show found" to restore). Progress is saved in the **current browser's localStorage** — nothing is uploaded, no account needed, and nothing syncs across devices.

This is the easiest way to work through long lists such as hidden packages or collectible cards: tick each pickup and never re-check the same spot.

**Step 4: share deep links**

Every location has its own URL like `/en/map?focus=<marker-id>`. Send it to a friend or paste it into a guide and the map will auto-focus that point. Place names in our guides all use this entry.

**On mobile**

- One finger to pan, two fingers to zoom
- Two-finger zoom does not hijack page scrolling
- The filter panel floats at the top-right and toggles with a tap

**Data statement**

This is an unofficial fan project. GTA and Grand Theft Auto are trademarks of Rockstar Games. Coordinates are an approximate mapping of the official base map and do not represent real in-game values. Found a wrong marker? Open an Issue on our GitHub repo with a source.

**Related**: [Leonida map explained](/en/guides/gta-6-map-guide-leonida-regions) · [Hidden packages locations](/en/guides/gta-6-hidden-packages-guide) · [Official Leonida map news](/en/news/2026-11-19-official-leonida-map-poster-released)

## Source

- GTA6 Companion, `src/data/map-markers.json`: marker schema, source tiers and coordinates
- Planet GTA6 (November 2026): official base map research, 148 exact markers
- Rockstar Games official site: Only in Leonida section
