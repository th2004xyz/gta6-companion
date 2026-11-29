// 地图配置与类型定义

// Marker 三态标注：确认 / 推测 / 泄漏
export type MarkerStatus = "confirmed" | "speculated" | "leaked";

// Marker 类型：地标 / 活动 / 资产 / 商店 / 载具刷新点 / 兴趣点
export type MarkerType =
  | "landmark"
  | "activity"
  | "asset"
  | "shop"
  | "vehicle"
  | "poi";

// 发售后扩展：更细的地点分类（用于地图筛选）
export type MarkerCategory =
  | "region"
  | "town"
  | "landmark"
  | "nature"
  | "activity"
  | "shop"
  | "transport"
  | "approx"
  | "poi";

// 来源分级：官方 / 媒体报道 / 社区补充
export type SourceTier = "official" | "reported" | "community";

// 坐标精度：官方精确标注 / 近似定位
export type MarkerPrecision = "exact" | "approx";

export interface MapMarker {
  id: string;
  name: string;
  name_en: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  type: MarkerType;
  status: MarkerStatus;
  confidence: number; // 0-1
  description: string;
  description_en: string;
  sources: { label: string; url: string }[];
  // 以下为发售后新增字段，旧数据缺失时按可选处理
  category?: MarkerCategory;
  sourceTier?: SourceTier;
  region?: string | null;
  precision?: MarkerPrecision;
  isCollectible?: boolean;
  // 游戏内 Leonida 地图（2619x3655 像素）上的精确位置，用于高清瓦片底图对齐
  imageX?: number;
  imageY?: number;
}

// 高清游戏地图参数（与 Rockstar 官方 Leonida 地图 / Planet GTA6 瓦片一致）
export const GAME_MAP = {
  width: 2619,
  height: 3655,
  nativeZoom: 4,
} as const;

// 街道级地图参数（gtadb.org / GTA VI Mapping Community，CC BY 4.0）
// 两套坐标系的桥梁：imageX/imageY(Planet GTA6 2619x3655) -> gtadb world pixel。
// 由 45 个同名地标线性拟合得到（R²≈0.99）。
export const STREET_MAP = {
  // 线性变换: worldX = SX_A * imageX + SX_B; worldY = SY_A * imageY + SY_B
  sxA: 5.3186,
  sxB: -10651,
  syA: -5.4301,
  syB: 10808.8,
  // gtadb CRS.Simple 仿射变换参数（来自 leonida.gtadb.org/maps/maps.js）
  // 仅用于初始化地图 CRS，绝不用于 marker 坐标换算（见 worldPixelToLatLng）
  transformA: 0.03125, // 1/32
  transformB: 512,
  transformC: -0.03125,
  transformD: 512,
  tileSize: 256,
  minNativeZoom: 0,
  maxNativeZoom: 6,
  maxZoom: 8,
  // tileSet ranges [[x0,y0],[x1,y1]]，用于限制瓦片请求范围
  ranges: {
    0: [[0, 0], [2, 3]],
    1: [[1, 1], [5, 6]],
    2: [[2, 2], [10, 12]],
    3: [[4, 4], [20, 25]],
    4: [[8, 8], [41, 51]],
    5: [[17, 17], [83, 103]],
    6: [[34, 34], [167, 206]],
  } as Record<number, [[number, number], [number, number]]>,
} as const;

/**
 * Planet GTA6 像素坐标 (imageX,imageY) -> gtadb world pixel。
 */
export function imageToWorldPixel(imageX: number, imageY: number) {
  return {
    x: STREET_MAP.sxA * imageX + STREET_MAP.sxB,
    y: STREET_MAP.syA * imageY + STREET_MAP.syB,
  };
}

/**
 * 拟合得到的 worldX/worldY 已经是 gtadb CRS.Simple 下的
 * untransformed projected point（Projection.LonLat 下即 latlng）。
 * Leaflet 内部会用 CRS transformation 再把 latlng 映射到瓦片像素，
 * 因此这里绝不能再做一次 forward transform —— 否则整张地图的点会被
 * 压缩到中心约 4x4 瓦片范围内（历史 bug：所有标注挤成一团）。
 *
 * STREET_MAP.transformA/B/C/D 只用于初始化地图 CRS，不用于点位换算。
 */
export function worldPixelToLatLng(worldX: number, worldY: number): [number, number] {
  return [worldY, worldX]; // [lat, lng]
}

/**
 * 一步到位：marker 的 imageX/imageY -> 街道地图 latlng。
 */
export function markerToStreetLatLng(imageX: number, imageY: number): [number, number] {
  const wp = imageToWorldPixel(imageX, imageY);
  return worldPixelToLatLng(wp.x, wp.y);
}

// 新分类的图标与双语标签
export const CATEGORY_ICONS: Record<MarkerCategory, string> = {
  region: "🗺️",
  town: "🏙️",
  landmark: "📍",
  nature: "🌴",
  activity: "🎯",
  shop: "🏪",
  transport: "🚆",
  approx: "❓",
  poi: "⭐",
};

export const CATEGORY_LABELS: Record<
  MarkerCategory,
  { zh: string; en: string }
> = {
  region: { zh: "区域", en: "Regions" },
  town: { zh: "城镇街区", en: "Towns" },
  landmark: { zh: "地标", en: "Landmarks" },
  nature: { zh: "自然水域", en: "Nature" },
  activity: { zh: "活动", en: "Activities" },
  shop: { zh: "商店", en: "Shops" },
  transport: { zh: "交通", en: "Transport" },
  approx: { zh: "补充点位", en: "More places" },
  poi: { zh: "兴趣点", en: "POI" },
};

// 地图初始视图配置（以罪恶城为中心）
export const MAP_INITIAL_VIEW = {
  center: [25.79, -80.2] as [number, number], // [lat, lng]
  zoom: 9,
  minZoom: 6,
  maxZoom: 16,
} as const;

// 三态视觉配置：颜色与图标
export const STATUS_STYLES: Record<
  MarkerStatus,
  { color: string; bgClass: string; textClass: string; ringClass: string }
> = {
  confirmed: {
    color: "#10b981", // emerald
    bgClass: "bg-emerald-500",
    textClass: "text-emerald-700 dark:text-emerald-400",
    ringClass: "ring-emerald-500/30",
  },
  speculated: {
    color: "#f59e0b", // amber
    bgClass: "bg-amber-500",
    textClass: "text-amber-700 dark:text-amber-400",
    ringClass: "ring-amber-500/30",
  },
  leaked: {
    color: "#f43f5e", // rose
    bgClass: "bg-rose-500",
    textClass: "text-rose-700 dark:text-rose-400",
    ringClass: "ring-rose-500/30",
  },
};

// Marker 类型图标配置
export const TYPE_ICONS: Record<MarkerType, string> = {
  landmark: "📍",
  activity: "🎯",
  asset: "🏠",
  shop: "🏪",
  vehicle: "🚗",
  poi: "⭐",
};
