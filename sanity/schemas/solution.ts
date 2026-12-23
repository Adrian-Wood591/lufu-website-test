import { defineType, defineField } from "sanity";

export const mushroomVariety = defineType({
  name: "mushroomVariety",
  title: "食用菌品种 (Mushroom Varieties)",
  type: "document",
  fields: [
    defineField({
      name: "slug",
      title: "URL 路径标识 (如 shiitake)",
      type: "slug",
      options: { source: "name.en" },
      validation: (R) => R.required(),
    }),
    defineField({ name: "order", title: "排序权重", type: "number", initialValue: 10 }),
    defineField({ name: "name", title: "品种名称 (5 语种)", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "latinName", title: "拉丁学名（五语言共享）", type: "string" }),
    defineField({ name: "summary", title: "品种特点简介 (5 语种)", type: "localizedText" }),
    defineField({ name: "coverImage", title: "品种配图", type: "mediaImage" }),
  ],
  preview: {
    select: { title: "name.en", subtitle: "latinName", media: "coverImage" },
  },
});

export const solution = defineType({
  name: "solution",
  title: "菌种解决方案 (Variety Solutions)",
  type: "document",
  groups: [
    { name: "shared", title: "共享配置与关联", default: true },
    { name: "content", title: "五语言内容" },
    { name: "seo", title: "SEO 设置" },
  ],
  fields: [
    defineField({
      name: "slug",
      title: "固定 URL 路径标识 (如 shiitake)",
      type: "slug",
      group: "shared",
      options: { source: "name.en" },
      validation: (R) => R.required(),
    }),
    defineField({ name: "order", title: "排序权重", type: "number", group: "shared", initialValue: 10 }),
    defineField({ name: "isWide", title: "首页宽卡片展示", type: "boolean", group: "shared", initialValue: false }),
    defineField({
      name: "variety",
      title: "关联食用菌品种",
      type: "reference",
      to: [{ type: "mushroomVariety" }],
      group: "shared",
    }),
    defineField({ name: "latinName", title: "拉丁学名（兼容字段）", type: "string", group: "shared" }),
    defineField({ name: "coverImage", title: "方案配图", type: "mediaImage", group: "shared" }),
    defineField({
      name: "recommendedProducts",
      title: "推荐配置设备",
      type: "array",
      group: "shared",
      of: [{ type: "reference", to: [{ type: "product" }] }],
    }),
    defineField({
      name: "relatedCases",
      title: "关联客户案例",
      type: "array",
      group: "shared",
      of: [{ type: "reference", to: [{ type: "projectCase" }] }],
    }),
    defineField({
      name: "relatedResources",
      title: "关联技术资料",
      type: "array",
      group: "shared",
      of: [{ type: "reference", to: [{ type: "resourceItem" }] }],
    }),

    // 五语言内容
    defineField({ name: "name", title: "方案名称 (5 语种)", type: "localizedString", group: "content", validation: (R) => R.required() }),
    defineField({ name: "summary", title: "方案简介 (5 语种)", type: "localizedText", group: "content" }),
    defineField({ name: "cultivationMethod", title: "主要栽培方式 (5 语种)", type: "localizedString", group: "content" }),
    defineField({
      name: "processSteps",
      title: "典型工艺步骤列表 (5 语种)",
      type: "array",
      group: "content",
      of: [{ type: "localizedString" }],
    }),

    // SEO
    defineField({ name: "seoTitle", title: "SEO 标题 (5 语种)", type: "localizedString", group: "seo" }),
    defineField({ name: "seoDescription", title: "SEO 描述 (5 语种)", type: "localizedText", group: "seo" }),
    defineField({ name: "seo", title: "高级 SEO", type: "seoFields", group: "seo" }),
  ],
  preview: {
    select: { title: "name.en", subtitle: "slug.current", media: "coverImage" },
  },
});

export const turnkeySolution = defineType({
  name: "turnkeySolution",
  title: "整厂交钥匙方案 (Turnkey Solutions)",
  type: "document",
  groups: [
    { name: "shared", title: "方案配置与关联", default: true },
    { name: "content", title: "五语言内容" },
    { name: "seo", title: "SEO 设置" },
  ],
  fields: [
    defineField({
      name: "slug",
      title: "方案标识 (Slug)",
      type: "slug",
      group: "shared",
      options: { source: "title.en" },
      validation: (R) => R.required(),
    }),
    defineField({ name: "order", title: "排序权重", type: "number", group: "shared", initialValue: 10 }),
    defineField({
      name: "systemType",
      title: "生产系统类型",
      type: "string",
      group: "shared",
      options: {
        list: [
          { title: "袋栽系统 (Bag Cultivation)", value: "bag" },
          { title: "瓶栽工厂化系统 (Bottle Cultivation)", value: "bottle" },
          { title: "菇架/床架系统 (Shelf Cultivation)", value: "shelf" },
          { title: "定制整厂方案 (Custom Turnkey)", value: "custom" },
        ],
      },
      initialValue: "bag",
    }),
    defineField({ name: "numLabel", title: "编号标签 (如 01)", type: "string", group: "shared" }),
    defineField({ name: "coverImage", title: "整厂示意图 / 实拍图", type: "mediaImage", group: "shared" }),
    defineField({
      name: "supportedVarieties",
      title: "适用菌种",
      type: "array",
      group: "shared",
      of: [{ type: "reference", to: [{ type: "mushroomVariety" }] }],
    }),
    defineField({
      name: "includedProducts",
      title: "包含核心设备",
      type: "array",
      group: "shared",
      of: [{ type: "reference", to: [{ type: "product" }] }],
    }),

    // 五语言内容
    defineField({ name: "title", title: "方案名称 (5 语种)", type: "localizedString", group: "content", validation: (R) => R.required() }),
    defineField({ name: "summary", title: "方案说明 (5 语种)", type: "localizedText", group: "content" }),
    defineField({
      name: "processFlow",
      title: "核心工艺流程步骤 (5 语种)",
      type: "array",
      group: "content",
      of: [{ type: "localizedString" }],
    }),
    defineField({
      name: "scopeIncluded",
      title: "包含服务范围要点 (5 语种)",
      type: "array",
      group: "content",
      of: [{ type: "localizedString" }],
    }),
    defineField({ name: "scopeNote", title: "边界备注说明 (5 语种)", type: "localizedText", group: "content" }),
    defineField({ name: "seo", title: "SEO 设置", type: "seoFields", group: "seo" }),
  ],
  preview: {
    select: { title: "title.en", subtitle: "systemType", media: "coverImage" },
  },
});
