"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  type MapMarker,
  type MarkerStatus,
  type MarkerCategory,
  STATUS_STYLES,
  TYPE_ICONS,
  CATEGORY_ICONS,
  CATEGORY_LABELS,
  STREET_MAP,
  markerToStreetLatLng,
} from "@/lib/map";

interface MapViewProps {
  markers: MapMarker[];
  locale: string;
  labels: {
    legend: string;
    noMarkers: string;
    sources: string;
    status: { confirmed: string; speculated: string; leaked: string };
  };
}

const ALL_CATEGORIES: MarkerCategory[] = [
  "region",
  "town",
  "landmark",
  "nature",
  "activity",
  "shop",
  "transport",
  "approx",
  "poi",
];
const ALL_STATUSES: MarkerStatus[] = ["confirmed", "speculated", "leaked"];
const STORAGE_KEY = "gta6-companion-map-found";

export default function MapView({ markers, locale, labels }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const markerRefs = useRef<Map<string, L.Marker>>(new Map());
  const loadedRef = useRef(false);

  const [activeCategories, setActiveCategories] = useState<Set<MarkerCategory>>(
    new Set(ALL_CATEGORIES),
  );
  const [activeStatuses, setActiveStatuses] = useState<MarkerStatus[]>(
    ALL_STATUSES,
  );
  const [activeRegions, setActiveRegions] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<Set<string>>(new Set());
  const [hideFound, setHideFound] = useState(false);

  const regions = useMemo(
    () =>
      Array.from(
        new Set(markers.map((m) => m.region).filter((r): r is string => !!r)),
      ).sort(),
    [markers],
  );

  const isZh = locale === "zh";

  // 初始化地图
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // 街道级底图：gtadb.org / GTA VI Mapping Community 绘制的 Leonida 街道地图
    // （CC BY 4.0，本地托管瓦片，零 API key 依赖）。采用 CRS.Simple + 仿射变换，
    // 与 leonida.gtadb.org 原生坐标系一致，可放大到 z6 查看每条街道。
    const {
      transformA, transformB, transformC, transformD,
      tileSize, maxNativeZoom, maxZoom, ranges,
    } = STREET_MAP;
    const streetCrs = L.extend({}, L.CRS.Simple, {
      transformation: new L.Transformation(
        transformA, transformB, transformC, transformD,
      ),
    }) as L.CRS;

    const map = L.map(containerRef.current, {
      crs: streetCrs,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 90,
      minZoom: 0,
      maxZoom,
      zoomControl: true,
      attributionControl: true,
      dragging: true,
      touchZoom: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      keyboard: false,
    });

    // bounds：用最高原生 zoom 的瓦片范围反算整张街图边界
    const zr = ranges[maxNativeZoom];
    const nw = streetCrs.pointToLatLng(
      L.point(zr[0][0] * tileSize, zr[0][1] * tileSize),
      maxNativeZoom,
    );
    const se = streetCrs.pointToLatLng(
      L.point((zr[1][0] + 1) * tileSize, (zr[1][1] + 1) * tileSize),
      maxNativeZoom,
    );
    const mapBounds = L.latLngBounds(nw, se);
    map.setMaxBounds(mapBounds.pad(0.15));
    map.options.maxBoundsViscosity = 0.85;

    // 限制瓦片请求到 tileSet ranges 内（与 gtadb 官方组件一致，避免地图外 404 请求）
    const StreetTiles = (L.TileLayer as unknown as {
      extend: (props: object) => new (url: string, opts: L.TileLayerOptions) => L.TileLayer;
    }).extend({
      _isValidTile(coords: { z: number; x: number; y: number }) {
        const r = ranges[coords.z];
        return (
          !!r &&
          coords.x >= r[0][0] && coords.x <= r[1][0] &&
          coords.y >= r[0][1] && coords.y <= r[1][1]
        );
      },
    });
    new StreetTiles("/map-tiles-street/{z}/{y}/{x}.jpg", {
      tileSize,
      minNativeZoom: 0,
      maxNativeZoom,
      maxZoom,
      noWrap: true,
      keepBuffer: 4,
      attribution:
        '&copy; <a href="https://github.com/gtadb" target="_blank" rel="noopener noreferrer">GTA VI Mapping Community</a> via <a href="https://gtadb.org" target="_blank" rel="noopener noreferrer">gtadb.org</a> &middot; <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>',
    }).addTo(map);

    // 初始适配整张地图，宽屏稍微放大
    const fitZoom = map.getBoundsZoom(mapBounds, false, L.point(16, 16));
    map.setMinZoom(Math.min(fitZoom, 2));
    const wide = containerRef.current.clientWidth > containerRef.current.clientHeight * 1.1;
    const initialCenter = markerToStreetLatLng(1357, 1790);
    map.setView(initialCenter, Math.min(fitZoom + (wide ? 0.75 : 0.25), 5), {
      animate: false,
    });

    const markersLayer = L.layerGroup().addTo(map);
    layerRef.current = markersLayer;
    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => map.invalidateSize());
    resizeObserver.observe(containerRef.current);
    const timer = setTimeout(() => map.invalidateSize(), 100);

    return () => {
      clearTimeout(timer);
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // 读取本机进度
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setFound(new Set(JSON.parse(raw) as string[]));
    } catch {
      // localStorage 不可用时静默降级
    }
    loadedRef.current = true;
  }, []);

  // 保存本机进度
  useEffect(() => {
    if (!loadedRef.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(found)));
    } catch {
      // 忽略存储配额错误
    }
  }, [found]);

  // 深链：/map?focus=<id> 自动定位并打开弹窗
  useEffect(() => {
    if (!mapRef.current) return;
    const focusId = new URLSearchParams(window.location.search).get("focus");
    if (!focusId) return;
    const target = markers.find((m) => m.id === focusId);
    if (!target) return;
    const map = mapRef.current;
    const latlng =
      target.imageX !== undefined && target.imageY !== undefined
        ? L.latLng(...markerToStreetLatLng(target.imageX, target.imageY))
        : L.latLng(target.coordinates.lat, target.coordinates.lng);
    map.setView(latlng, STREET_MAP.maxNativeZoom - 1.5);
    const timer = setTimeout(
      () => markerRefs.current.get(focusId)?.openPopup(),
      300,
    );
    return () => clearTimeout(timer);
  }, [markers]);

  // 渲染 markers
  useEffect(() => {
    if (!mapRef.current || !layerRef.current) return;

    layerRef.current.clearLayers();
    markerRefs.current.clear();

    const q = query.trim().toLowerCase();

    markers.forEach((data) => {
      const category: MarkerCategory = data.category || "poi";
      if (!activeCategories.has(category)) return;
      if (!activeStatuses.includes(data.status)) return;
      if (activeRegions.size > 0 && !data.region) return;
      if (
        activeRegions.size > 0 &&
        data.region &&
        !activeRegions.has(data.region)
      )
        return;
      if (hideFound && found.has(data.id)) return;
      if (q && !`${data.name} ${data.name_en}`.toLowerCase().includes(q))
        return;

      const style = STATUS_STYLES[data.status];
      const iconHtml = `
        <div style="
          width: 28px;
          height: 28px;
          border-radius: 50% 50% 50% 0;
          background: ${style.color};
          border: 2px solid #fff;
          transform: rotate(-45deg);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(0,0,0,0.4);
        ">
          <span style="transform: rotate(45deg); font-size: 12px;">${CATEGORY_ICONS[category] || TYPE_ICONS[data.type]}</span>
        </div>
      `;

      const icon = L.divIcon({
        html: iconHtml,
        className: "gta6-map-marker",
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -28],
      });

      const name = isZh ? data.name : data.name_en;
      const desc = isZh ? data.description : data.description_en;
      const isFound = found.has(data.id);
      const sourcesHtml = (data.sources || [])
        .map(
          (s) =>
            `<a href="${s.url}" target="_blank" rel="noopener noreferrer" style="display:block;font-size:11px;color:#10b981;margin-top:2px;">${s.label}</a>`,
        )
        .join("");
      const tier = data.sourceTier
        ? `<span style="font-size:10px;color:#999;margin-left:6px;">${data.sourceTier}</span>`
        : "";
      const popupHtml = `
        <div style="padding:4px;max-width:240px;">
          <div style="font-weight:600;font-size:14px;margin-bottom:4px;">${isFound ? "✓ " : ""}${name}${tier}</div>
          <div style="display:inline-block;padding:2px 8px;border-radius:9999px;font-size:10px;font-weight:500;background:${style.color}22;color:${style.color};margin-bottom:6px;">${labels.status[data.status]}</div>
          <div style="font-size:12px;color:#666;margin-bottom:6px;">${desc}</div>
          <div style="font-size:10px;font-weight:600;color:#999;text-transform:uppercase;">${labels.sources}</div>
          ${sourcesHtml}
          <button data-found-id="${data.id}" style="margin-top:8px;width:100%;padding:5px 8px;border:1px solid rgba(34,211,238,.4);border-radius:6px;background:rgba(34,211,238,.08);color:#0e7490;font-size:11px;cursor:pointer;">
            ${isFound ? (isZh ? "取消已找到标记" : "Mark as not found") : isZh ? "✓ 标记为已找到" : "✓ Mark as found"}
          </button>
        </div>
      `;

      const map = mapRef.current!;
      const latlng =
        data.imageX !== undefined && data.imageY !== undefined
          ? L.latLng(...markerToStreetLatLng(data.imageX, data.imageY))
          : L.latLng(data.coordinates.lat, data.coordinates.lng);
      const marker = L.marker(latlng, { icon }).bindPopup(popupHtml, {
        maxWidth: 280,
      });

      markerRefs.current.set(data.id, marker);
      layerRef.current!.addLayer(marker);
    });
  }, [
    markers,
    activeCategories,
    activeStatuses,
    activeRegions,
    query,
    found,
    hideFound,
    locale,
    labels,
    isZh,
  ]);

  // 事件委托：处理 popup 里的「已找到」按钮
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const id = target.dataset?.foundId;
      if (!id) return;
      event.preventDefault();
      setFound((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    };
    el.addEventListener("click", onClick);
    return () => el.removeEventListener("click", onClick);
  }, []);

  const toggleCategory = (category: MarkerCategory) =>
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });

  const toggleStatus = (status: MarkerStatus) =>
    setActiveStatuses((prev) =>
      prev.includes(status)
        ? prev.filter((s) => s !== status)
        : [...prev, status],
    );

  const toggleRegion = (region: string) =>
    setActiveRegions((prev) => {
      const next = new Set(prev);
      if (next.has(region)) next.delete(region);
      else next.add(region);
      return next;
    });

  const statusOptions: { value: MarkerStatus; label: string; color: string }[] =
    [
      { value: "confirmed", label: labels.status.confirmed, color: "#10b981" },
      { value: "speculated", label: labels.status.speculated, color: "#f59e0b" },
      { value: "leaked", label: labels.status.leaked, color: "#f43f5e" },
    ];

  return (
    <div className="relative h-[calc(100vh-3.5rem-3.5rem)] w-full sm:h-[calc(100vh-3.5rem)]">
      <div ref={containerRef} className="h-full w-full" />

      {/* 过滤面板 */}
      <div className="absolute right-3 top-3 z-[1000] max-h-[calc(100%-1.5rem)] w-60 overflow-y-auto rounded-xl border border-zinc-200 bg-white/95 p-3 shadow-lg backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/95 sm:right-4 sm:top-4">
        {/* 搜索 */}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isZh ? "搜索地点…" : "Search places…"}
          className="mb-3 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-cyan-400/50"
        />

        {/* 进度 */}
        <div className="mb-3 rounded-lg border border-white/10 bg-white/5 p-2">
          <div className="flex items-center justify-between text-xs text-zinc-300">
            <span>{isZh ? "已找到" : "Found"}</span>
            <span className="font-mono text-cyan-300">
              {found.size} / {markers.length}
            </span>
          </div>
          <button
            onClick={() => setHideFound((v) => !v)}
            className={`mt-2 w-full rounded px-2 py-1 text-left text-xs transition ${
              hideFound
                ? "bg-cyan-500/15 text-cyan-300"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {hideFound
              ? isZh
                ? "☑ 隐藏已找到"
                : "☑ Hide found"
              : isZh
                ? "☐ 显示已找到"
                : "☐ Show found"}
          </button>
        </div>

        {/* 分类 */}
        <div className="mb-3">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            {isZh ? "类别" : "Category"}
          </div>
          <div className="grid grid-cols-2 gap-1">
            {ALL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className={`rounded px-2 py-1 text-left text-xs transition ${
                  activeCategories.has(cat)
                    ? "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400"
                    : "text-zinc-400 line-through dark:text-zinc-500"
                }`}
              >
                {isZh
                  ? CATEGORY_LABELS[cat].zh
                  : CATEGORY_LABELS[cat].en}
              </button>
            ))}
          </div>
        </div>

        {/* 区域 */}
        {regions.length > 0 && (
          <div className="mb-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              {isZh ? "区域" : "Region"}
            </div>
            <div className="flex flex-wrap gap-1">
              {regions.map((region) => (
                <button
                  key={region}
                  onClick={() => toggleRegion(region)}
                  className={`rounded-full border px-2 py-0.5 text-[10px] transition ${
                    activeRegions.has(region)
                      ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-300"
                      : "border-white/10 text-zinc-400"
                  }`}
                >
                  {region.replace(/-/g, " ")}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 状态/可信度 */}
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            {labels.legend}
          </div>
          <div className="space-y-1">
            {statusOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => toggleStatus(opt.value)}
                className={`flex w-full items-center gap-2 rounded px-2 py-1 text-left text-xs transition ${
                  activeStatuses.includes(opt.value)
                    ? "text-zinc-700 dark:text-zinc-200"
                    : "text-zinc-400 line-through dark:text-zinc-500"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: opt.color }}
                />
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 移动端提示 */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 z-[1000] -translate-x-1/2 rounded-full bg-zinc-900/80 px-3 py-1 text-xs text-white opacity-70 sm:hidden">
        {isZh ? "双指缩放 · 单指拖动" : "Pinch to zoom · Drag to pan"}
      </div>
    </div>
  );
}
