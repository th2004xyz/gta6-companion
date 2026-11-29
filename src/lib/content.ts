import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

// 内容集合工具：加载 Markdown 文件并解析 frontmatter
// 内容目录结构：src/content/<collection>/<slug>.md
// 每个 collection 有对应的 frontmatter schema

export const CONTENT_DIR = path.join(process.cwd(), "src", "content");

// js-yaml 会将未加引号的 ISO 日期（如 2026-06-25）解析为 Date 对象，
// 但 frontmatter schema 中 last_updated / date 声明为 string，需还原为字符串
function coerceDates(data: Record<string, unknown>) {
  for (const key of Object.keys(data)) {
    if (data[key] instanceof Date) {
      data[key] = (data[key] as Date).toISOString().slice(0, 10);
    }
  }
  return data;
}

// 已定义的内容集合
export const collections = [
  "characters",
  "vehicles",
  "activities",
  "news",
  "guides",
] as const;
export type Collection = (typeof collections)[number];

// 双语字符串：用于 frontmatter 中需要中英双译的字段
export interface LocalizedText {
  zh: string;
  en: string;
}

// 通用 frontmatter 字段
interface BaseFrontmatter {
  slug: string;
  title: string;
  title_en: string;
  last_updated: string;
  status: "confirmed" | "speculated" | "leaked";
  summary: string;
  summary_en?: string;
  sources?: { label: LocalizedText; url: string }[];
}

// 角色集合 frontmatter
export interface CharacterFrontmatter extends BaseFrontmatter {
  type: "protagonist" | "supporting";
  abilities: LocalizedText[];
  background?: string;
}

// 载具集合 frontmatter
export interface VehicleFrontmatter extends BaseFrontmatter {
  category: "car" | "motorcycle" | "boat" | "aircraft" | "special";
  brand?: string;
  features?: LocalizedText[];
}

// 活动集合 frontmatter
export interface ActivityFrontmatter extends BaseFrontmatter {
  category: "sports" | "water" | "nightlife" | "gambling" | "criminal" | "social";
  details?: string;
}

// 新闻集合 frontmatter
export interface NewsFrontmatter extends BaseFrontmatter {
  date: string;
  author?: string;
  // 话题标签（受控键值，双语文案见 news-filter 标签表）
  tags?: string[];
  // 常见问题（用于 FAQ 可见区块 + FAQPage 结构化数据）
  faqs?: { question: LocalizedText; answer: LocalizedText }[];
  // 显示预购渠道链接区块（用于预购/版本对比等变现页）
  purchaseLinks?: boolean;
}

// 攻略集合 frontmatter（发售后 Wiki 攻略页）
export interface GuideFrontmatter extends BaseFrontmatter {
  date: string;
  // 攻略栏目：地图 / 新手 / 赚钱 / 收集 / 系统 / 100% 完成度
  category:
    | "map"
    | "beginner"
    | "money"
    | "collectibles"
    | "systems"
    | "completion";
  difficulty?: "beginner" | "intermediate" | "advanced";
  author?: string;
  tags?: string[];
  faqs?: { question: LocalizedText; answer: LocalizedText }[];
}

export type Frontmatter =
  | CharacterFrontmatter
  | VehicleFrontmatter
  | ActivityFrontmatter
  | NewsFrontmatter
  | GuideFrontmatter;

interface ContentEntry<T extends Frontmatter> {
  slug: string;
  frontmatter: T;
  content: string;
}

// 读取单个 collection 的所有条目
export function getAllEntries<T extends Frontmatter>(
  collection: Collection,
): ContentEntry<T>[] {
  const dir = path.join(CONTENT_DIR, collection);
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((filename) => {
      const slug = filename.replace(/\.md$/, "");
      const raw = fs.readFileSync(path.join(dir, filename), "utf8");
      const { data, content } = matter(raw);
      return {
        slug,
        frontmatter: { slug, ...coerceDates(data) } as T,
        content,
      };
    });
}

// 读取单个条目
export function getEntry<T extends Frontmatter>(
  collection: Collection,
  slug: string,
): ContentEntry<T> | null {
  const filePath = path.join(CONTENT_DIR, collection, `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  return {
    slug,
    frontmatter: { slug, ...coerceDates(data) } as T,
    content,
  };
}

// 按 locale 切分 markdown 正文
// 约定：文件正文中可用独立成行的 `---` 作为中英分隔符，
// 分隔符之前为中文章节，之后为英文章节（通常以 `## Overview` 开头）。
// 若无分隔符，则所有 locale 返回全文（向后兼容纯中文文件）。
// 兼容 LF (\n) 与 CRLF (\r\n) 换行符，并容忍 `---` 行的尾随空格。
const LOCALE_SEPARATOR = /\r?\n---[ \t]*\r?\n/;

export function splitLocaleContent(
  content: string,
  locale: "zh" | "en",
): string {
  const parts = content.split(LOCALE_SEPARATOR);
  if (parts.length < 2) {
    // 无分隔符：返回全文（兼容现有纯中文文件）
    return content.trim();
  }
  // parts[0] = 中文段，parts[1] = 英文段
  const zhContent = parts[0].trim();
  const enContent = parts.slice(1).join("\n---\n").trim();
  return locale === "zh" ? zhContent : enContent;
}
