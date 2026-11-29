import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import {
  getAllEntries,
  type GuideFrontmatter,
  type NewsFrontmatter,
} from "@/lib/content";

// 站点地图：核心页面 + 新闻/攻略内容页（双语 + hreflang 互指）
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://gta6.sohou.xyz";
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [];

  const addLocalized = (
    path: string,
    lastModified: Date,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
    priority: number,
  ) => {
    const languages: Record<string, string> = {};
    for (const locale of routing.locales) {
      languages[locale] = `${baseUrl}/${locale}${path}`;
    }
    for (const locale of routing.locales) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified,
        changeFrequency,
        priority,
        alternates: { languages },
      });
    }
  };

  // 核心页面
  const coreRoutes = [
    "",
    "/map",
    "/guides",
    "/characters",
    "/vehicles",
    "/activities",
    "/news",
    "/subscribe",
    "/about",
    "/privacy",
    "/terms",
  ];
  for (const route of coreRoutes) {
    addLocalized(
      route,
      now,
      route === "/news" || route === "/map" ? "daily" : "weekly",
      route === "" ? 1 : route === "/map" ? 0.9 : route === "/guides" ? 0.85 : 0.7,
    );
  }

  // 新闻内容页
  for (const entry of getAllEntries<NewsFrontmatter>("news")) {
    addLocalized(
      `/news/${entry.slug}`,
      new Date(entry.frontmatter.last_updated || entry.frontmatter.date),
      "monthly",
      0.6,
    );
  }

  // 攻略内容页
  for (const entry of getAllEntries<GuideFrontmatter>("guides")) {
    addLocalized(
      `/guides/${entry.slug}`,
      new Date(entry.frontmatter.last_updated || entry.frontmatter.date),
      "monthly",
      0.8,
    );
  }

  return entries;
}
