import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
  const rawOrigin = (site?.toString() || process.env.SITE_URL || "").trim().replace(/\/$/, "");
  const hasValidOrigin = Boolean(rawOrigin && /^https?:\/\//i.test(rawOrigin) && !/example\.com/i.test(rawOrigin));
  const isTestNoindex = !hasValidOrigin || /\.workers\.dev$/i.test(new URL(rawOrigin).hostname) || process.env.PUBLIC_NOINDEX === "true";

  const body = isTestNoindex
    ? "User-agent: *\nDisallow: /\n"
    : `User-agent: *\nAllow: /\n\nSitemap: ${rawOrigin}/sitemap.xml\n`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
