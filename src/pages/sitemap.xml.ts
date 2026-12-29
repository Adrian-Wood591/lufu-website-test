import type { APIRoute } from "astro";
import { ACTIVE_LANGS, localePath, type LangCode } from "../lib/i18n";
import { getArticles, getProducts, getProjectCases, getSolutions } from "../lib/sanity";

function fmtDate(iso?: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}

export const GET: APIRoute = async ({ site }) => {
  const rawOrigin = (site?.toString() || process.env.SITE_URL || "").trim().replace(/\/$/, "");
  const hasValidOrigin = Boolean(rawOrigin && /^https?:\/\//i.test(rawOrigin) && !/example\.com/i.test(rawOrigin));
  const isTestNoindex = !hasValidOrigin || /\.workers\.dev$/i.test(new URL(rawOrigin).hostname) || process.env.PUBLIC_NOINDEX === "true";

  if (!hasValidOrigin || isTestNoindex) {
    return new Response(
      '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n',
      { headers: { "Content-Type": "application/xml; charset=utf-8" } }
    );
  }
  const origin = rawOrigin;

  const [products, solutions, cases, ...articlesByLang] = await Promise.all([
    getProducts("en"),
    getSolutions("en"),
    getProjectCases("en"),
    ...ACTIVE_LANGS.map((l) => getArticles(l.code)),
  ]);

  const sharedRoutes: { path: string; lastmod?: string | null }[] = [
    { path: "/" },
    { path: "/products/" },
    ...products.filter((p) => !p.noindex).map((p) => ({ path: `/products/${p.slug}/`, lastmod: fmtDate(p.updatedAt) })),
    { path: "/solutions/" },
    ...solutions.filter((s) => !s.noindex).map((s) => ({ path: `/solutions/${s.slug}/`, lastmod: fmtDate(s.updatedAt) })),
    { path: "/turnkey-projects/" },
    { path: "/projects/" },
    ...cases.filter((c) => !c.noindex).map((c) => ({ path: `/projects/${c.slug}/`, lastmod: fmtDate(c.updatedAt) })),
    { path: "/about/" },
    { path: "/resources/" },
    { path: "/faqs/" },
    { path: "/contact/" },
    { path: "/privacy-policy/" },
    { path: "/cookie-policy/" },
    { path: "/terms-of-use/" },
  ];

  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ];

  // 1. All 5-language shared-slug routes
  for (const r of sharedRoutes) {
    for (const l of ACTIVE_LANGS) {
      lines.push("  <url>");
      lines.push(`    <loc>${origin}${localePath(l.code, r.path)}</loc>`);
      if (r.lastmod) lines.push(`    <lastmod>${r.lastmod}</lastmod>`);
      for (const alt of ACTIVE_LANGS) {
        lines.push(`    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${origin}${localePath(alt.code, r.path)}"/>`);
      }
      lines.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}${localePath("en", r.path)}"/>`);
      lines.push("  </url>");
    }
  }

  // 2. Document-level multilingual articles (true bidirectional hreflang via translationGroupId)
  const articleGroups = new Map<string, Partial<Record<LangCode, { path: string; lastmod: string | null }>>>();
  ACTIVE_LANGS.forEach((l, idx) => {
    const list = articlesByLang[idx] || [];
    for (const art of list) {
      if (art.noindex) continue;
      const gid = art.translationGroupId || art.slug;
      if (!articleGroups.has(gid)) articleGroups.set(gid, {});
      articleGroups.get(gid)![l.code] = {
        path: localePath(l.code, `/resources/${art.slug}/`),
        lastmod: fmtDate(art.updatedAt || art.publishedAt),
      };
    }
  });

  for (const group of articleGroups.values()) {
    const entries = Object.entries(group) as [LangCode, { path: string; lastmod: string | null }][];
    if (entries.length === 0) continue;
    const xDefaultPath = group.en?.path || entries[0][1].path;
    for (const [, cur] of entries) {
      lines.push("  <url>");
      lines.push(`    <loc>${origin}${cur.path}</loc>`);
      if (cur.lastmod) lines.push(`    <lastmod>${cur.lastmod}</lastmod>`);
      for (const [altLang, altEntry] of entries) {
        lines.push(`    <xhtml:link rel="alternate" hreflang="${altLang}" href="${origin}${altEntry.path}"/>`);
      }
      lines.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}${xDefaultPath}"/>`);
      lines.push("  </url>");
    }
  }

  lines.push("</urlset>");

  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
