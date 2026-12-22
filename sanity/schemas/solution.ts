import { defineType, defineField } from "sanity";

export const solution = defineType({
  name: "solution",
  title: "菌种方案 (Variety Solutions)",
  type: "document",
  fields: [
    defineField({ name: "slug", title: "URL 路径标识 (如 shiitake)", type: "slug", options: { source: "name.en" }, validation: (R) => R.required() }),
    defineField({ name: "order", title: "排序权重", type: "number", initialValue: 10 }),
    defineField({ name: "name", title: "菌种名称", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "latinName", title: "拉丁学名", type: "string" }),
    defineField({ name: "summary", title: "方案简介", type: "localizedText" }),
    defineField({ name: "cultivationMethod", title: "主要栽培方式", type: "localizedString" }),
    defineField({ name: "processSteps", title: "典型工艺步骤", type: "array", of: [{ type: "localizedString" }] }),
    defineField({ name: "seoTitle", title: "SEO 标题", type: "localizedString" }),
    defineField({ name: "seoDescription", title: "SEO 描述", type: "localizedText" }),
  ],
});
