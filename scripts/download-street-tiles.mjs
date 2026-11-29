/**
 * 下载 gtadb.org 街道级 Leonida 地图瓦片到本地。
 *
 * 数据源：GTA VI Mapping Community 绘制（Yanis v18），via gtadb.org，CC BY 4.0
 * 瓦片 URL: https://maps.gtadb.org/tiles/6/day/{z}/{z},{y},{x}.jpg
 * 需带 Referer: https://leonida.gtadb.org/  （否则 403 防盗链）
 * 输出: public/map-tiles-street/{z}/{y}/{x}.jpg
 *
 * day tileSet ranges: [[x0,y0],[x1,y1]]（来自 leonida.gtadb.org/maps/maps.js）
 */
import fs from "node:fs";
import path from "node:path";

const HOST = "https://maps.gtadb.org";
const REFERER = "https://leonida.gtadb.org/";
const OUT_ROOT = path.join(process.cwd(), "public", "map-tiles-street");
const CONCURRENCY = 12;
const RETRIES = 3;

const RANGES = {
  0: [[0, 0], [2, 3]],
  1: [[1, 1], [5, 6]],
  2: [[2, 2], [10, 12]],
  3: [[4, 4], [20, 25]],
  4: [[8, 8], [41, 51]],
  5: [[17, 17], [83, 103]],
  6: [[34, 34], [167, 206]],
};

const headers = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
  Referer: REFERER,
};

// 构造任务列表
const jobs = [];
for (const [zStr, [[x0, y0], [x1, y1]]] of Object.entries(RANGES)) {
  const z = Number(zStr);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const url = `${HOST}/tiles/6/day/${z}/${z},${y},${x}.jpg`;
      const out = path.join(OUT_ROOT, String(z), String(y), `${x}.jpg`);
      jobs.push({ z, x, y, url, out });
    }
  }
}
fs.mkdirSync(OUT_ROOT, { recursive: true });

console.log(`total tiles: ${jobs.length}`);
let done = 0, skipped = 0, failed = 0, bytes = 0;

async function download(job) {
  if (fs.existsSync(job.out) && fs.statSync(job.out).size > 0) {
    skipped++;
    return;
  }
  let lastErr;
  for (let attempt = 0; attempt < RETRIES; attempt++) {
    try {
      const r = await fetch(job.url, { headers });
      if (r.status === 404) { failed++; return; } // 地图外空白瓦片
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length === 0) throw new Error("empty");
      fs.mkdirSync(path.dirname(job.out), { recursive: true });
      fs.writeFileSync(job.out, buf);
      bytes += buf.length;
      return;
    } catch (e) {
      lastErr = e;
      await new Promise((res) => setTimeout(res, 150 * (attempt + 1)));
    }
  }
  failed++;
  if (failed <= 20) console.warn(`FAIL z${job.z} y${job.y} x${job.x}: ${lastErr?.message}`);
}

// 并发池
let idx = 0;
async function worker() {
  while (idx < jobs.length) {
    const job = jobs[idx++];
    await download(job);
    done++;
    if (done % 1000 === 0) {
      console.log(`progress ${done}/${jobs.length} (${(bytes / 1024 / 1024).toFixed(1)}MB, failed ${failed})`);
    }
  }
}

const t0 = Date.now();
await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
console.log(`\ndone in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
console.log(`total: ${done} processed, ${skipped} skipped (cached), ${failed} failed (404/blank)`);
console.log(`downloaded bytes: ${(bytes / 1024 / 1024).toFixed(1)}MB`);
console.log(`output: ${OUT_ROOT}`);
