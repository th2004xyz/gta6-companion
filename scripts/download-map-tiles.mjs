// 下载 GTA6 Leonida 高清游戏地图瓦片到本地（源：Planet GTA6，图源 Rockstar 官方媒体库）
// 坐标方案与官方互动地图一致：CRS.Simple，原生 zoom 4 对应 2619x3655 像素。
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "public", "map-tiles");
const BASE = "https://www.planetgta6.com/map/tuiles";
const IMG_W = 2619;
const IMG_H = 3655;
const NATIVE = 4;

function tilesToDownload() {
  const out = [];
  for (let z = 0; z <= NATIVE; z++) {
    const n = 2 ** z;
    // 原生 zoom 下地图覆盖范围（瓦片 256px）
    const maxX = z === NATIVE ? Math.ceil(IMG_W / 256) : n;
    const maxY = z === NATIVE ? Math.ceil(IMG_H / 256) : n;
    for (let x = 0; x < Math.min(n, maxX); x++) {
      for (let y = 0; y < Math.min(n, maxY); y++) {
        out.push([z, x, y]);
      }
    }
  }
  return out;
}

async function downloadOne([z, x, y]) {
  const file = path.join(OUT, String(z), `${x}`, `${y}.webp`);
  if (fs.existsSync(file) && fs.statSync(file).size > 0) return "skip";
  const url = `${BASE}/${z}/${x}/${y}.webp`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      Referer: "https://www.planetgta6.com/en/map/",
    },
  });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
  return buf.length;
}

const tiles = tilesToDownload();
console.log(`待下载 ${tiles.length} 张瓦片 → ${OUT}`);

const CONCURRENCY = 8;
let cursor = 0;
let ok = 0;
let failed = 0;
let bytes = 0;
async function worker() {
  while (cursor < tiles.length) {
    const tile = tiles[cursor++];
    try {
      const r = await downloadOne(tile);
      ok++;
      if (typeof r === "number") bytes += r;
    } catch (e) {
      failed++;
      console.log("FAIL", tile.join("/"), e.message);
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
console.log(`完成：成功 ${ok}，失败 ${failed}，下载 ${(bytes / 1024 / 1024).toFixed(2)} MB`);
