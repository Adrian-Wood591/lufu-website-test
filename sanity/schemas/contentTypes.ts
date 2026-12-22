import { defineType, defineField } from "sanity";

export const projectCase = defineType({
  name: "projectCase",
  title: "项目案例与应用 (Projects & Cases)",
  type: "document",
  fields: [
    defineField({ name: "slug", title: "URL 路径标识", type: "slug", options: { source: "title.en" } }),
    defineField({ name: "title", title: "项目标题", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "country", title: "国家 / 地区", type: "string" }),
    defineField({ name: "variety", title: "食用菌品种", type: "localizedString" }),
    defineField({ name: "capacity", title: "项目规模 / 产能", type: "string" }),
    defineField({ name: "coverImage", title: "项目实拍图", type: "image", options: { hotspot: true } }),
    defineField({ name: "summary", title: "项目说明", type: "localizedText" }),
    defineField({ name: "isPlaceholder", title: "是否为示例/待补充", type: "boolean", initialValue: false }),
  ],
});

export const article = defineType({
  name: "article",
  title: "行业知识文章 (Articles & Guides)",
  type: "document",
  fields: [
    defineField({ name: "slug", title: "URL 路径标识", type: "slug", options: { source: "title.en" }, validation: (R) => R.required() }),
    defineField({ name: "category", title: "文章分类", type: "localizedString" }),
    defineField({ name: "title", title: "文章标题", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "summary", title: "文章摘要", type: "localizedText" }),
    defineField({ name: "publishedAt", title: "发布日期", type: "datetime" }),
    defineField({ name: "statusBadge", title: "状态标签 (如模板/已发布)", type: "localizedString" }),
    defineField({ name: "outline", title: "章节要点 / 正文段落", type: "array", of: [{ type: "localizedText" }] }),
    defineField({ name: "seoTitle", title: "SEO 标题", type: "localizedString" }),
    defineField({ name: "seoDescription", title: "SEO 描述", type: "localizedText" }),
  ],
});

export const faq = defineType({
  name: "faq",
  title: "常见问题 (FAQ)",
  type: "document",
  fields: [
    defineField({ name: "order", title: "排序", type: "number", initialValue: 10 }),
    defineField({ name: "question", title: "问题", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "answer", title: "回答", type: "localizedText", validation: (R) => R.required() }),
  ],
});
