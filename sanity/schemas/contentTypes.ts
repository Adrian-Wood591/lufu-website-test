import { defineType, defineField } from "sanity";
import { CORE_LANG_FIELDS } from "./localized";
import { adminLabelField, formatAdminTitle } from "./adminZh";

export const projectCase = defineType({
  name: "projectCase",
  title: "客户项目与案例 (Projects & Cases)",
  type: "document",
  groups: [
    { name: "shared", title: "项目基础信息与关联", default: true },
    { name: "content", title: "五语言内容" },
    { name: "media", title: "现场图片" },
    { name: "seo", title: "SEO 设置" },
  ],
  fields: [
    adminLabelField("shared"),
    defineField({
      name: "slug",
      title: "固定 URL 路径标识 (Slug，用于自动生成 /projects/<slug>/)",
      type: "slug",
      group: "shared",
      options: { source: "title.en" },
      validation: (R) => R.required(),
    }),
    defineField({ name: "order", title: "排序权重", type: "number", group: "shared", initialValue: 10 }),
    defineField({
      name: "projectType",
      title: "项目分类（决定前台 Projects 筛选与导航分组）",
      description: "单机交付选「单机设备交付案例」，连线项目选「自动化生产线项目」，整厂项目选「工厂化交钥匙项目」。",
      type: "string",
      group: "shared",
      options: {
        list: [
          { title: "工厂化交钥匙项目 (Turnkey Projects)", value: "turnkey" },
          { title: "自动化生产线项目 (Production Line Projects)", value: "production-line" },
          { title: "单机设备交付案例 (Equipment Installations)", value: "equipment" },
        ],
        layout: "radio",
      },
      initialValue: "equipment",
      validation: (R) => R.required(),
    }),
    defineField({ name: "country", title: "国家 / 地区 (5 语种)", type: "localizedString", group: "shared" }),
    defineField({ name: "capacityScale", title: "项目规模 / 产能（共享，如 10,000 bags/day）", type: "string", group: "shared" }),
    defineField({ name: "year", title: "投产年份（如 2025）", type: "string", group: "shared" }),
    defineField({ name: "isPlaceholder", title: "是否为示例占位案例", type: "boolean", group: "shared", initialValue: false }),
    defineField({
      name: "varieties",
      title: "涉及食用菌品种",
      type: "array",
      group: "shared",
      of: [{ type: "reference", to: [{ type: "mushroomVariety" }] }],
    }),
    defineField({
      name: "solutions",
      title: "采用方案",
      type: "array",
      group: "shared",
      of: [{ type: "reference", to: [{ type: "solution" }] }],
    }),
    defineField({
      name: "productsUsed",
      title: "现场使用设备",
      type: "array",
      group: "shared",
      of: [{ type: "reference", to: [{ type: "product" }] }],
    }),

    // 五语言内容
    defineField({ name: "title", title: "项目标题 (5 语种)", type: "localizedString", group: "content", validation: (R) => R.required() }),
    defineField({ name: "summary", title: "项目背景与说明 (5 语种)", type: "localizedText", group: "content" }),
    defineField({
      name: "highlights",
      title: "交付亮点 / 客户收益要点 (5 语种)",
      type: "array",
      group: "content",
      of: [{ type: "localizedString" }],
    }),

    // 现场图片
    defineField({ name: "coverImage", title: "项目主图", type: "mediaImage", group: "media" }),
    defineField({
      name: "gallery",
      title: "现场实拍图集",
      type: "array",
      group: "media",
      of: [{ type: "mediaImage" }],
    }),

    // SEO
    defineField({ name: "seo", title: "SEO 设置", type: "seoFields", group: "seo" }),
    defineField({ name: "editorial", title: "发布控制与翻译复核状态", type: "editorialControl", group: "shared" }),
  ],
  preview: {
    select: {
      zh: "adminLabelZh",
      title: "title.en",
      type: "projectType",
      country: "country.en",
      capacity: "capacityScale",
      media: "coverImage",
    },
    prepare({ zh, title, type, country, capacity, media }) {
      const typeMap: Record<string, string> = {
        turnkey: "工厂化交钥匙",
        "production-line": "自动化产线",
        equipment: "单机交付",
      };
      return {
        title: formatAdminTitle(zh, title, "未命名案例"),
        subtitle: [type ? typeMap[type] || type : "", country, capacity].filter(Boolean).join(" · ") || "Project Case",
        media,
      };
    },
  },
});

export const articleCategory = defineType({
  name: "articleCategory",
  title: "文章分类 (Article Categories)",
  type: "document",
  fields: [
    adminLabelField(),
    defineField({
      name: "slug",
      title: "分类标识 (Slug)",
      type: "slug",
      options: { source: "name.en" },
      validation: (R) => R.required(),
    }),
    defineField({ name: "order", title: "排序权重", type: "number", initialValue: 10 }),
    defineField({ name: "name", title: "分类名称 (5 语种)", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "description", title: "分类说明 (5 语种)", type: "localizedText" }),
  ],
  preview: {
    select: { zh: "adminLabelZh", en: "name.en", slug: "slug.current" },
    prepare({ zh, en, slug }) {
      return {
        title: formatAdminTitle(zh, en, "未命名分类"),
        subtitle: slug || "",
      };
    },
  },
});

/**
 * Document-level multilingual Article:
 * Each language version is an independent document linked by translationGroupId,
 * enabling independent publishing schedules, clean long-form editing, and accurate hreflang mapping.
 */
export const article = defineType({
  name: "article",
  title: "行业文章 (Articles - 文档级多语言)",
  type: "document",
  groups: [
    { name: "meta", title: "语种与关联", default: true },
    { name: "content", title: "正文内容" },
    { name: "seo", title: "SEO 设置" },
  ],
  fields: [
    defineField({
      name: "language",
      title: "文章语种",
      type: "string",
      group: "meta",
      options: {
        list: CORE_LANG_FIELDS.map((l) => ({ title: l.title, value: l.name })),
      },
      initialValue: "en",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "translationGroupId",
      title: "多语种关联组 ID（同一篇文章的 5 个语种版本填相同值，用于自动生成 hreflang）",
      type: "string",
      group: "meta",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "slug",
      title: "URL 路径标识 (Slug)",
      type: "slug",
      group: "meta",
      options: {
        source: "title",
        isUnique: () => true, // Allow same slug across different language prefixes (/resources/<slug>/ & /th/resources/<slug>/)
      },
      validation: (R) => R.required(),
    }),
    defineField({
      name: "category",
      title: "文章分类",
      type: "reference",
      to: [{ type: "articleCategory" }],
      group: "meta",
    }),
    defineField({ name: "publishedAt", title: "发布日期", type: "datetime", group: "meta" }),
    defineField({ name: "statusBadge", title: "状态标签（如 行业指南 / 草稿大纲）", type: "string", group: "meta" }),
    defineField({
      name: "relatedProducts",
      title: "关联推荐设备",
      type: "array",
      group: "meta",
      of: [{ type: "reference", to: [{ type: "product" }] }],
    }),
    defineField({
      name: "relatedSolutions",
      title: "关联菌种方案",
      type: "array",
      group: "meta",
      of: [{ type: "reference", to: [{ type: "solution" }] }],
    }),

    // 正文内容（当前单语种）
    defineField({ name: "title", title: "文章标题", type: "string", group: "content", validation: (R) => R.required() }),
    defineField({ name: "summary", title: "文章摘要", type: "text", rows: 3, group: "content" }),
    defineField({ name: "coverImage", title: "文章封面图", type: "mediaImage", group: "content" }),
    defineField({
      name: "outline",
      title: "章节要点列表",
      type: "array",
      group: "content",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "body",
      title: "完整正文（富文本，可选）",
      type: "array",
      group: "content",
      of: [
        { type: "block" },
        { type: "mediaImage" },
      ],
    }),

    // SEO
    defineField({ name: "seoTitle", title: "SEO 标题", type: "string", group: "seo" }),
    defineField({ name: "seoDescription", title: "SEO 描述", type: "text", rows: 3, group: "seo" }),
    defineField({ name: "editorial", title: "发布控制与翻译复核状态", type: "editorialControl", group: "meta" }),
  ],
  preview: {
    select: {
      title: "title",
      lang: "language",
      slug: "slug.current",
      media: "coverImage",
    },
    prepare({ title, lang, slug, media }) {
      return {
        title: title || "未命名文章",
        subtitle: `[${String(lang || "en").toUpperCase()}] /resources/${slug || ""}/`,
        media,
      };
    },
  },
});

export const faq = defineType({
  name: "faq",
  title: "常见问题 (FAQ)",
  type: "document",
  fields: [
    adminLabelField(),
    defineField({
      name: "category",
      title: "问题分类（用于 /faqs/ 页面自动分组筛选）",
      type: "string",
      options: {
        list: [
          { title: "建厂规划与方案 (Farm Planning & Projects)", value: "planning" },
          { title: "设备选型与参数 (Equipment & Specifications)", value: "equipment" },
          { title: "发货、安装与培训 (Delivery, Installation & Training)", value: "delivery" },
          { title: "售后与质保支持 (After-Sales & Support)", value: "support" },
        ],
      },
      initialValue: "planning",
    }),
    defineField({ name: "order", title: "排序权重", type: "number", initialValue: 10 }),
    defineField({ name: "showOnHome", title: "在首页 FAQ 区展示（关闭后仅在 /faqs/ 页显示）", type: "boolean", initialValue: true }),
    defineField({ name: "question", title: "问题 (5 语种)", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "answer", title: "回答 (5 语种)", type: "localizedText", validation: (R) => R.required() }),
    defineField({
      name: "relatedProducts",
      title: "关联产品（可选）",
      type: "array",
      of: [{ type: "reference", to: [{ type: "product" }] }],
    }),
    defineField({
      name: "relatedSolutions",
      title: "关联方案（可选）",
      type: "array",
      of: [{ type: "reference", to: [{ type: "solution" }] }],
    }),
  ],
  preview: {
    select: { zh: "adminLabelZh", title: "question.en", order: "order" },
    prepare({ zh, title, order }) {
      return { title: formatAdminTitle(zh, title, "FAQ"), subtitle: `排序 #${order ?? 10}` };
    },
  },
});

export const resourceItem = defineType({
  name: "resourceItem",
  title: "技术资料与视频 (Resources)",
  type: "document",
  fields: [
    adminLabelField(),
    defineField({
      name: "slug",
      title: "资料标识 (Slug)",
      type: "slug",
      options: { source: "title.en" },
      validation: (R) => R.required(),
    }),
    defineField({
      name: "resourceType",
      title: "资料类型",
      type: "string",
      options: {
        list: [
          { title: "产品手册 (Brochure PDF)", value: "brochure" },
          { title: "技术参数单 (Technical Sheet)", value: "technical_sheet" },
          { title: "设备演示视频 (Video)", value: "video" },
        ],
      },
      initialValue: "brochure",
      validation: (R) => R.required(),
    }),
    defineField({ name: "title", title: "资料标题 (5 语种)", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "summary", title: "资料说明 (5 语种)", type: "localizedText" }),
    defineField({ name: "file", title: "上传 PDF / 文档文件（仅限公开资料）", type: "file" }),
    defineField({ name: "videoUrl", title: "视频链接（如 YouTube 公开链接）", type: "url" }),
    defineField({ name: "thumbnail", title: "资料封面图", type: "mediaImage" }),
    defineField({
      name: "relatedProducts",
      title: "关联设备",
      type: "array",
      of: [{ type: "reference", to: [{ type: "product" }] }],
    }),
    defineField({
      name: "relatedSolutions",
      title: "关联菌种方案",
      type: "array",
      of: [{ type: "reference", to: [{ type: "solution" }] }],
    }),
  ],
  preview: {
    select: { zh: "adminLabelZh", title: "title.en", type: "resourceType", media: "thumbnail" },
    prepare({ zh, title, type, media }) {
      return { title: formatAdminTitle(zh, title, "未命名资料"), subtitle: type || "resource", media };
    },
  },
});
