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
