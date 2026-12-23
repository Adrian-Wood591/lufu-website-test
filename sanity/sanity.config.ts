import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schemas";

export default defineConfig({
  name: "lufu-cms",
  title: "LUFU 官网内容管理后台 (CMS)",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || "s91vrqab",
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [structureTool()],
  schema: {
    types: schemaTypes,
  },
});
