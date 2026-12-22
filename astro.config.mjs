import { defineConfig } from "astro/config";

const SITE_URL = process.env.SITE_URL || "https://www.example.com";

export default defineConfig({
  site: SITE_URL,
  output: "static",
  trailingSlash: "always",
  build: {
    format: "directory",
  },
});
