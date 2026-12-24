import type { APIRoute } from "astro";
import { ACTIVE_LANGS, localePath } from "../lib/i18n";
import { getArticles, getProducts, getSiteSettings, getSolutions } from "../lib/sanity";

export const GET: APIRoute = async ({ site }) => {
  const rawOrigin = (site?.toString() || process.env.SITE_URL || "").trim().replace(/\/$/, "");
  const hasValidOrigin = Boolean(rawOrigin && /^https?:\/\//i.test(rawOrigin) && !/example\.com/i.test(rawOrigin));
  const base = hasValidOrigin ? rawOrigin : "";

  const [settings, products, solutions, articles] = await Promise.all([
    getSiteSettings("en"),
    getProducts("en"),
    getSolutions("en"),
    getArticles("en"),
  ]);

  const lines: string[] = [
    `# ${settings.brandName} — Commercial Mushroom Cultivation Machinery & Turnkey Solutions`,
    "",
    `> ${settings.companyIntro}`,
    "",
    "## Supported Languages",
    ...ACTIVE_LANGS.map((l) => `- ${l.label} (${l.code}): ${base}${localePath(l.code, "/")}`),
    "",
    "## Core Mushroom Farming Equipment",
    ...products
      .filter((p) => !p.noindex)
      .map((p) => {
        const specs = [
          p.capacity && !/to be confirmed/i.test(p.capacity) ? `Capacity: ${p.capacity}` : "",
          p.power && !/to be confirmed/i.test(p.power) ? `Power: ${p.power}` : "",
          p.dimensions && !/to be confirmed/i.test(p.dimensions) ? `Dimensions: ${p.dimensions}` : "",
        ]
          .filter(Boolean)
          .join(" | ");
        return `- [${p.name} (${p.code})](${base}/products/${p.slug}/): ${p.summary}${specs ? ` (${specs})` : ""}`;
      }),
    "",
    "## Solutions by Mushroom Variety",
    ...solutions
      .filter((s) => !s.noindex)
      .map((s) => `- [${s.name}${s.latin ? ` / ${s.latin}` : ""}](${base}/solutions/${s.slug}/): ${s.summary}`),
    "",
    "## Turnkey Production & Knowledge Center",
    `- [Turnkey Mushroom Farm Projects](${base}/turnkey-projects/)`,
    `- [Customer Projects & Applications](${base}/projects/)`,
    ...articles
      .filter((a) => !a.noindex)
      .map((a) => `- [${a.title}](${base}/resources/${a.slug}/): ${a.summary}`),
    "",
    "## Contact & Inquiries",
    `- [Request a Technical Proposal / Quote](${base}/contact/)`,
  ];

  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
