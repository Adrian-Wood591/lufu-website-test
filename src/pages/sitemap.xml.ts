import type { APIRoute } from "astro";
import { ACTIVE_LANGS, localePath } from "../lib/i18n";
import { getArticles, getProducts, getProjectCases, getSolutions } from "../lib/sanity";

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
  const [products, solutions, cases, articles] = await Promise.all([
    getProducts("en"),
    getSolutions("en"),
    getProjectCases("en"),
    getArticles("en"),
  ]);

  const routes = [
    "/",
    "/products/",
    ...products.map((p) => `/products/${p.slug}/`),
    "/solutions/",
    ...solutions.map((s) => `/solutions/${s.slug}/`),
    "/turnkey-projects/",
    "/projects/",
    ...cases.map((c) => `/projects/${c.slug}/`),
    "/about/",
    "/resources/",
    ...articles.map((a) => `/resources/${a.slug}/`),
    "/contact/",
    "/privacy-policy/",
    "/cookie-policy/",
    "/terms-of-use/",
  ];

  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ];

  for (const r of routes) {
    for (const l of ACTIVE_LANGS) {
      lines.push("  <url>");
      lines.push(`    <loc>${origin}${localePath(l.code, r)}</loc>`);
      for (const alt of ACTIVE_LANGS) {
        lines.push(`    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${origin}${localePath(alt.code, r)}"/>`);
      }
      lines.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}${localePath("en", r)}"/>`);
      lines.push("  </url>");
    }
  }
  lines.push("</urlset>");

  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
