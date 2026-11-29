import { setRequestLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import type { Metadata } from "next";
import {
  getAllEntries,
  type GuideFrontmatter,
} from "@/lib/content";
import { StatusBadge } from "@/components/content/status-badge";

type Category = NonNullable<GuideFrontmatter["category"]>;

const CATEGORIES: Category[] = [
  "map",
  "beginner",
  "money",
  "collectibles",
  "systems",
  "completion",
];

export function generateStaticParams() {
  return [{ locale: "zh" }, { locale: "en" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.guides" });
  return {
    title: t("title"),
    description: t("subtitle"),
  };
}

export default async function GuidesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("pages.guides");
  const tCommon = await getTranslations("common");
  const tStatus = await getTranslations({ locale, namespace: "common.status" });

  const entries = getAllEntries<GuideFrontmatter>("guides").sort((a, b) =>
    b.frontmatter.date.localeCompare(a.frontmatter.date),
  );

  const grouped = CATEGORIES.map((category) => ({
    category,
    items: entries.filter((e) => e.frontmatter.category === category),
  })).filter((g) => g.items.length > 0);

  return (
    <main className="flex-1">
      <div className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t("title")}
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {t("subtitle")}
          </p>
          <nav className="mt-5 flex flex-wrap gap-2">
            {grouped.map((g) => (
              <a
                key={g.category}
                href={`#${g.category}`}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300 transition hover:border-cyan-400/50 hover:text-cyan-300"
              >
                {t(`categories.${g.category}`)} · {g.items.length}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-5xl space-y-12 px-4 py-10 sm:px-6">
        {grouped.map((group) => (
          <section key={group.category} id={group.category}>
            <h2 className="mb-4 text-xl font-semibold tracking-tight text-zinc-100">
              {t(`categories.${group.category}`)}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {group.items.map((entry) => {
                const fm = entry.frontmatter;
                const title = locale === "zh" ? fm.title : fm.title_en;
                const summary =
                  locale === "zh" ? fm.summary : fm.summary_en || fm.summary;
                return (
                  <Link
                    key={entry.slug}
                    href={`/${locale}/guides/${entry.slug}`}
                    className="group rounded-2xl border border-white/10 bg-[#14141c] p-5 transition hover:border-cyan-400/40 hover:shadow-[0_0_24px_rgba(34,211,238,0.12)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold leading-snug text-zinc-100 group-hover:text-cyan-300">
                        {title}
                      </h3>
                      <StatusBadge
                        status={fm.status}
                        labels={{
                          confirmed: tStatus("confirmed"),
                          speculated: tStatus("speculated"),
                          leaked: tStatus("leaked"),
                        }}
                      />
                    </div>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-400">
                      {summary}
                    </p>
                    <div className="mt-4 flex items-center gap-3 text-xs text-zinc-500">
                      <time dateTime={fm.date}>{fm.date}</time>
                      {fm.difficulty && (
                        <span>
                          · {t(`difficulty.${fm.difficulty}` as "difficulty.beginner")}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}

        {grouped.length === 0 && (
          <p className="text-center text-sm text-zinc-500">{t("empty")}</p>
        )}

        <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-6 text-center">
          <p className="text-sm text-zinc-300">
            {locale === "zh"
              ? "找不到地点？直接打开收录 "
              : "Looking for a location? Open the "}
            <Link
              href={`/${locale}/map`}
              className="font-medium text-cyan-300 hover:underline"
            >
              {locale === "zh" ? "官方标注互动地图" : "interactive map"}
            </Link>
            {locale === "zh" ? " 按类别筛选。" : " with official markers."}
          </p>
        </div>
      </div>
    </main>
  );
}
