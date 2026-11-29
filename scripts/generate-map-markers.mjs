// 生成 Leonida 互动地图数据：官方精确标注点 + 既有考据点
// 数据源：Planet GTA6 官方地图索引（data-x/data-y 像素坐标，原图 2619x3655, zoom 4）
// 坐标映射：把官方地图相对位置近似映射到佛州南部风格经纬度框（非游戏内真实坐标）
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "..", "src", "data", "map-markers.json");

const IMG_W = 2619;
const IMG_H = 3655;
const LAT_N = 26.25;
const LAT_S = 25.35;
const LNG_W = -81.7;
const LNG_E = -80.05;

function toLatLng(x, y) {
  const lat = LAT_N - (y / IMG_H) * (LAT_N - LAT_S);
  const lng = LNG_W + (x / IMG_W) * (LNG_E - LNG_W);
  return { lat: +lat.toFixed(4), lng: +lng.toFixed(4) };
}

// 反算：把旧经纬度换回游戏地图图片像素坐标（用于历史遗留标记）
function toPixel(lat, lng) {
  const x = ((lng - LNG_W) / (LNG_E - LNG_W)) * IMG_W;
  const y = ((LAT_N - lat) / (LAT_N - LAT_S)) * IMG_H;
  return { x: +x.toFixed(1), y: +y.toFixed(1) };
}

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// 148 个官方精确标注点（来自 Planet GTA6，data-precision="exacte"）
const SECTIONS = {
  region: `Vice City 1787,1905 vice-city G7｜Grassrivers 1170,2452 grassrivers I5｜Port Gellhorn 762,1279 port-gellhorn E3｜Ambrosia 1451,1277 ambrosia E5｜Mount Kalaga 1302,775 mount-kalaga C5`,
  town: `Bayside 1924,1719 vice-city G7｜Downtown 1875,1960 vice-city G7｜Little Cuba 1762,1954 vice-city G7｜Ocean Beach 2325,1914 vice-city G8｜Southside 1657,2402 vice-city I6｜Stockyard 1937,1633 vice-city F7｜Balsero 1550,1825 - G6｜Belville 1752,1427 - F7｜Big Pine 1010,2299 - I4｜Bluegrass 1480,2337 - I6｜Bonanza 1259,450 - B5｜Capri 714,1932 - G3｜Cellerica 1737,1472 - F6｜Crosstown 1865,1814 - G7｜Decor District 1945,1570 - F7｜Draper Island 597,1057 - D3｜East Lummox County 1695,587 - C6｜Emerald Springs 1195,1522 - F5｜FLAM 1922,1842 - G7｜Frogswater 1149,1225 - E4｜Gambit Bay 1482,2929 - K6｜Gellhorn 894,1624 - F4｜Grayson 972,744 - C4｜Hamlet 1472,2540 - I6｜Kelly County 1094,1422 - F4｜Key Lento 1502,3105 - K6｜La Perle 1814,1690 - G7｜Lake Leonida 1602,1110 - E6｜Leonard County 1847,1287 - E7｜Lummox County 1302,677 - C5｜Mariana County 1062,2707 - J4｜Millport 1755,789 - C7｜Moreau 1354,542 - C5｜North Kelly County 1300,982 - D5｜North Leonard County 1607,874 - D6｜Peacock Bay 1772,2363 - I7｜Peacock Estates 1759,2442 - I7｜Pelican Valley 1370,2719 - J5｜Rockridge 1739,1819 - G6｜Sabal Palms 1882,1145 - E7｜Salton 1650,1982 - H6｜South Kelly County 1012,1847 - G4｜South Leonard County 1610,1570 - F6｜South Vice-Dale 1640,2510 - I6｜South West Lummox County 992,827 - D4｜Southwind 825,3189 - L3｜Tequesta 1797,2193 - H7｜Tequesta Retreat 1950,2180 - H7｜Vice Beach 2297,1787 - G8｜Vice-Dale County 1930,2107 - H7｜Vinewood Beach 2123,1192 - E8｜Waning Sands 1982,1147 - E7｜Washington Beach 2334,1614 - F9｜Watson Bay 1117,2609 - J4｜West Vice-Dale County 1184,1964 - G5`,
  landmark: `Sahara Arena 1930,1887 vice-city G7｜Tisha-Wocka flea market 1455,1829 vice-city G6｜Allied Crystal sugar refinery 1447,1339 ambrosia E5｜Breakwater Quarry 1122,2147 - H4｜Chateau Cellerica 1677,1375 - E6｜Fleeca Field 1689,1777 - G6｜Hamlet Correctional Institution 1452,2489 - I5｜Leonida State Prison 1044,1675 - F4｜MacAlister Gold Mine 1227,555 - C5｜Sahara Network Data Center 1197,2290 - I5｜T.H. Power Station 1674,2639 - J6`,
  nature: `Abismo Key 1169,3335 L5｜Belpoint 397,2015 H2｜Bobcat Bight 684,2182 H3｜Bobcat Key 819,2372 I3｜Borrachero Sound 542,1482 F2｜Buckskin Swamp 1252,1725 G5｜Burial Creek 912,1719 G4｜Capri Sound 514,1852 G2｜Casanova Island 2134,1725 G8｜Catalan Bay 2225,2127 H8｜Catalan Island 2004,1757 G7｜Catalan Key 1952,2374 I7｜Corsair Key 1802,2742 J7｜Cottonmouth Lake 1335,2852 K5｜Courtland Park 1912,2319 I7｜Crude Islands 434,1585 F2｜Dalton Island 2334,2191 H9｜Draper Bay 612,1229 E3｜Featherstone Islands 974,509 B4｜Frampton Islands 1712,469 B6｜Gloriana Key 2144,2309 I8｜Goose Key 687,3159 L3｜Gullet Marsh 1275,2645 J5｜Hyde Island 1519,349 B6｜Lake Tallaloko 1672,692 C6｜Leonida Bay 962,2827 J4｜Little Hardin Island 2080,860 D8｜Manifest Canyon 999,1039 D4｜Maroon Key 1169,3212 L5｜Millport Basin 1985,777 C7｜Moreau River 1482,465 B6｜Nehrling River 974,2035 H4｜Okchiloha Bay 1132,402 B4｜Oldby Island 2253,1664 F8｜Partridge Bay 1677,354 B6｜Pelican River 1219,2582 J5｜Penmarch Isle 2148,1605 F8｜Peregrine Bay 1709,2734 J6｜Permit Keys 929,3149 L4｜Rialto Islands 2057,1700 G8｜Richard Barebone State Park 1914,925 D7｜Riquezas Keys 517,3095 K2｜Saint Attaway Islands 1389,412 B5｜Salton Memorial Island 2103,1817 G8｜San Malo Bay 837,729 C3｜Sandbars 305,1462 F2｜Shoeless Keys 1604,2819 J6｜Starfish Island 2105,1881 G8｜Three Toe Lake 1250,2042 H5｜Tola Bay 869,2312 I3｜Tortoise Lake 782,1904 G3｜Vespucci Island 2082,1775 G8｜Washington Island 2235,1570 F8｜Waxman Island 2070,1953 G8｜Wetman Bay 1177,2797 J5｜Wild Hog Point 589,1402 F3｜Zephyr Islands 607,885 D3`,
  activity: `Ambrosia Raceway Park 1421,1075 D5｜Ambrosia Rodeo Association 1390,1175 E5｜Boone Speedway 1445,2587 J5｜Gellhorn Raceway 749,1579 F3｜Leaf Links 2081,1512 F8｜Mount Hailes Country Club 1762,954 D7｜Paradise RV Park 1227,2515 I5｜Tallaloko Lakeside Resort 1604,612 C6｜Thrillbilly Mud Club 1254,1112 E5｜Vice City Oceanarium 1982,2264 I7`,
  shop: `Evergreen Mall of Waning Sands 1924,1232 E7｜Father Scrumpy's Red Apple Orchard 889,1022 D4｜Howe Dairy 1130,1353 E4｜Tucker's Citrus Farms 1242,1375 E5`,
  transport: `Interstate 404 1307,1905 vice-city G5｜VC Port 2167,2043 vice-city H8｜Vice City International Airport (VCI) 1493,2097 vice-city H6｜Henry J Edwards Airport 927,2432 I4｜Mile Zero Air Station 682,3249 L3｜Wild Hog Airfield 652,1352 E3`,
};

// 来源分级为官方，但坐标为近似的补充点
const APPROX = `7th Avenue Garage 1528,2132｜Atlantic Court Garage 2316,1879｜Bayside apartment 1846,1719｜247 (Bayside) 1924,1693｜247 (Downtown) 1847,1976｜Aqua Stadium 2144,2273｜Big Entrance 2343,2226｜1010 Mural #1 1752,1840｜Base Jump #10 1934,2165｜Meditation #1 1510,3039`;

const TYPE_BY_CATEGORY = {
  region: "landmark",
  town: "landmark",
  landmark: "landmark",
  nature: "poi",
  activity: "activity",
  shop: "shop",
  transport: "vehicle",
};

const DESC = {
  region: {
    zh: "Rockstar 官方地图标注的 Leonida 区域。",
    en: "A Leonida region marked on Rockstar's official map.",
  },
  town: {
    zh: "Rockstar 官方地图精确标注的城镇或街区。",
    en: "A town or district placed exactly on Rockstar's official map.",
  },
  landmark: {
    zh: "Rockstar 官方地图精确标注的地标建筑。",
    en: "A landmark placed exactly on Rockstar's official map.",
  },
  nature: {
    zh: "Rockstar 官方地图精确标注的自然地点（岛屿、水域或地貌）。",
    en: "A natural feature (island, water or terrain) placed exactly on Rockstar's official map.",
  },
  activity: {
    zh: "Rockstar 官方地图精确标注的活动场所。",
    en: "An activity venue placed exactly on Rockstar's official map.",
  },
  shop: {
    zh: "Rockstar 官方地图精确标注的商业场所。",
    en: "A business placed exactly on Rockstar's official map.",
  },
  transport: {
    zh: "Rockstar 官方地图精确标注的交通设施。",
    en: "A transport facility placed exactly on Rockstar's official map.",
  },
  approx: {
    zh: "官方来源的地点，具体位置为近似标注，等待进一步核实。",
    en: "Officially sourced location with an approximate position, pending verification.",
  },
};

const OFFICIAL_SOURCES = [
  {
    label: "Planet GTA6 · 官方地图精确标注点",
    url: "https://www.planetgta6.com/en/map/",
  },
  {
    label: "Rockstar Games · Leonida 官方地图",
    url: "https://www.rockstargames.com/VI",
  },
];

function parseExact(section, category) {
  return section.split("｜").map((raw) => {
    const m = raw.trim().match(/^(.*?)\s+(\d+),(\d+)(?:\s+(\S+))?\s+([A-Z]\d+)$/);
    if (!m) throw new Error(`无法解析: ${raw}`);
    const [, name, x, y, regionField, grid] = m;
    const region = !regionField || regionField === "-" ? null : regionField;
    return {
      name: name.trim(),
      x: Number(x),
      y: Number(y),
      region,
      grid,
      category,
      sourceTier: "official",
      precision: "exact",
    };
  });
}

function parseApprox(raw) {
  return raw.split("｜").map((entry) => {
    const m = entry.trim().match(/^(.*?)\s+(\d+),(\d+)$/);
    if (!m) throw new Error(`无法解析近似点: ${entry}`);
    return {
      name: m[1].trim(),
      x: Number(m[2]),
      y: Number(m[3]),
      region: null,
      grid: null,
      category: "approx",
      sourceTier: "official",
      precision: "approx",
    };
  });
}

// 既有考据点中与官方点重复的，用官方坐标替换（不新增重复点）
const REPLACE_BY_OFFICIAL_NAME = {
  "vc-downtown": "Downtown",
  "vc-beach": "Vice Beach",
  "everglades-grass-river": "Grassrivers",
  "mount-kalaga": "Mount Kalaga",
  "port-gellhorn": "Port Gellhorn",
  "airport-speculated": "Vice City International Airport (VCI)",
};

const officialPoints = Object.entries(SECTIONS).flatMap(([cat, raw]) =>
  parseExact(raw, cat),
);
const approxPoints = parseApprox(APPROX);
const allNew = [...officialPoints, ...approxPoints];

const byName = new Map(allNew.map((p) => [p.name, p]));
const usedOfficialNames = new Set(Object.values(REPLACE_BY_OFFICIAL_NAME));

// 读取既有数据，校正重复项坐标
const existing = JSON.parse(fs.readFileSync(OUT, "utf8"));

// 遗留点中 coordinate 为真实佛州经纬度、反算会越界的，用官方地图区域中心覆盖
const LEGACY_PIXEL_OVERRIDE = {
  "leonida-keys": { x: 1057, y: 3157 },
};

// 幂等保护：若数据已携带像素坐标，说明已生成过，去重后直接输出，避免重复追加
if (existing.markers.some((m) => m.imageX !== undefined)) {
  const seenId = new Set();
  const deduped = existing.markers
    .filter((m) => {
      if (seenId.has(m.id)) return false;
      seenId.add(m.id);
      return true;
    })
    .map((m) => {
      const ov = LEGACY_PIXEL_OVERRIDE[m.id];
      if (ov && (m.imageX !== ov.x || m.imageY !== ov.y)) {
        return {
          ...m,
          imageX: ov.x,
          imageY: ov.y,
          coordinates: toLatLng(ov.x, ov.y),
        };
      }
      return m;
    });
  const out = {
    ...existing,
    meta: {
      ...existing.meta,
      version: "1.1.0",
      counts: {
        total: deduped.length,
        official: deduped.filter((m) => m.sourceTier === "official").length,
        exact: deduped.filter((m) => m.precision === "exact").length,
      },
    },
    markers: deduped,
  };
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n", "utf8");
  console.log(`数据已生成过，幂等输出 ${deduped.length} 个标记 → ${OUT}`);
  process.exit(0);
}

const legacy = existing.markers.map((m) => {
  const officialName = REPLACE_BY_OFFICIAL_NAME[m.id];
  if (officialName && byName.has(officialName)) {
    const p = byName.get(officialName);
    return {
      ...m,
      coordinates: toLatLng(p.x, p.y),
      imageX: p.x,
      imageY: p.y,
      status: "confirmed",
      confidence: 0.95,
      sourceTier: "official",
      precision: "exact",
      category: p.category,
      region: p.region,
      sources: OFFICIAL_SOURCES,
    };
  }
  const pixel = toPixel(m.coordinates.lat, m.coordinates.lng);
  if (m.id === "pitt-youngins") {
    return { ...m, imageX: pixel.x, imageY: pixel.y, sourceTier: "official", precision: "approx", category: "town" };
  }
  return { ...m, imageX: pixel.x, imageY: pixel.y, sourceTier: m.status === "confirmed" ? "reported" : "community", precision: "approx" };
});

const seenIds = new Set(legacy.map((m) => m.id));
const generated = allNew
  .filter((p) => !usedOfficialNames.has(p.name))
  .map((p) => {
    let id = slugify(p.name);
    if (seenIds.has(id)) id = `${id}-2`;
    seenIds.add(id);
    const desc = DESC[p.category];
    return {
      id,
      name: p.name,
      name_en: p.name,
      coordinates: toLatLng(p.x, p.y),
      imageX: p.x,
      imageY: p.y,
      type: p.category === "approx" ? "poi" : TYPE_BY_CATEGORY[p.category],
      category: p.category,
      status: "confirmed",
      sourceTier: p.sourceTier,
      precision: p.precision,
      confidence: p.precision === "exact" ? 0.95 : 0.7,
      region: p.region,
      isCollectible: false,
      description: desc.zh,
      description_en: desc.en,
      sources: OFFICIAL_SOURCES,
    };
  });

const markers = [...legacy, ...generated];

const output = {
  meta: {
    version: "1.1.0",
    last_updated: "2026-11-29",
    coordinateSystem:
      "Each marker carries imageX/imageY pixel coordinates on Rockstar's 2619x3655 Leonida game map (CRS.Simple native zoom 4) for exact overlay alignment. Legacy lat/lng is an approximate South-Florida-style frame kept for backward compatibility; relative positions are reliable, absolute values are not in-game coordinates.",
    disclaimer:
      "本站为非官方粉丝站。点位来自 Rockstar 官方地图与公开考据，按来源分级（official/reported/community）并附来源链接。GTA 与 Grand Theft Auto 为 Rockstar Games 商标。",
    counts: {
      total: markers.length,
      official: markers.filter((m) => m.sourceTier === "official").length,
      exact: markers.filter((m) => m.precision === "exact").length,
    },
  },
  markers,
};

fs.writeFileSync(OUT, JSON.stringify(output, null, 2) + "\n", "utf8");
console.log(`已生成 ${markers.length} 个标记 → ${OUT}`);
console.log(`官方来源 ${output.meta.counts.official} 个，精确标注 ${output.meta.counts.exact} 个`);
