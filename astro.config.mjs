import { defineConfig } from "astro/config";

const rawSiteUrl = (process.env.SITE_URL || "").trim().replace(/\/$/, "");
const isValidSiteUrl = Boolean(rawSiteUrl && /^https?:\/\//i.test(rawSiteUrl) && !/example\.com/i.test(rawSiteUrl));

export default defineConfig({
  ...(isValidSiteUrl ? { site: rawSiteUrl } : {}),
  output: "static",
  trailingSlash: "always",
  build: {
    format: "directory",
  },
});
