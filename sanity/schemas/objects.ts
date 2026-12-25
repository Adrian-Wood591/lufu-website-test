import { defineType, defineField } from "sanity";

export const mediaImage = defineType({
  name: "mediaImage",
  title: "图片素材 (含多语种 SEO Alt)",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "图片 SEO 描述 (Alt，5 语种)",
      type: "localizedString",
    }),
    defineField({
      name: "caption",
      title: "图注说明（可选，5 语种）",
      type: "localizedString",
    }),
  ],
});

export const seoFields = defineType({
  name: "seoFields",
  title: "SEO 设置",
  type: "object",
  fields: [
    defineField({
      name: "seoTitle",
      title: "SEO 标题 (5 语种，建议英文 ≤ 60 字符)",
      type: "localizedString",
      validation: (Rule) =>
        Rule.custom((val: Record<string, string> | undefined) => {
          if (val?.en && val.en.length > 65) {
            return `英文 SEO 标题当前 ${val.en.length} 字符，建议控制在 60 字符以内以获得最佳搜索展示`;
          }
          return true;
        }).warning(),
    }),
    defineField({
      name: "seoDescription",
      title: "SEO 描述 (5 语种，建议英文 ≤ 160 字符)",
      type: "localizedText",
      validation: (Rule) =>
        Rule.custom((val: Record<string, string> | undefined) => {
          if (val?.en && val.en.length > 165) {
            return `英文 SEO 描述当前 ${val.en.length} 字符，建议控制在 155–160 字符以内`;
          }
          return true;
        }).warning(),
    }),
    defineField({
      name: "ogImage",
      title: "社交分享封面图 (OpenGraph，可选)",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "noindex",
      title: "禁止搜索引擎收录 (noindex)",
      type: "boolean",
      initialValue: false,
    }),
  ],
});

export const technicalSpec = defineType({
  name: "technicalSpec",
  title: "结构化技术参数项",
  type: "object",
  fields: [
    defineField({
      name: "specKey",
      title: "参数编码 (如 bag_diameter / motor_power / voltage)",
      type: "string",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "group",
      title: "参数分组",
      type: "string",
      options: {
        list: [
          { title: "产能与效率 (Capacity)", value: "capacity" },
          { title: "电气与动力 (Electrical)", value: "electrical" },
          { title: "尺寸与重量 (Dimensions)", value: "dimensions" },
          { title: "适用规格 (Compatibility)", value: "compatibility" },
          { title: "材质与工艺 (Material)", value: "material" },
          { title: "其他参数 (Other)", value: "other" },
        ],
      },
      initialValue: "capacity",
    }),
    defineField({
      name: "label",
      title: "参数名称 (5 语种)",
      type: "localizedString",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "value",
      title: "参数数值 / 范围（五语言共享，未确认填 To be confirmed）",
      type: "string",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "unit",
      title: "单位（五语言共享，如 bags/h, kW, mm, V, kg）",
      type: "string",
    }),
    defineField({
      name: "highlight",
      title: "在产品摘要中重点展示",
      type: "boolean",
      initialValue: false,
    }),
  ],
  preview: {
    select: {
      title: "label.en",
      value: "value",
      unit: "unit",
      group: "group",
    },
    prepare({ title, value, unit, group }) {
      return {
        title: title || "未命名参数",
        subtitle: `${value || "-"}${unit ? " " + unit : ""} (${group || "spec"})`,
      };
    },
  },
});

export const navItem = defineType({
  name: "navItem",
  title: "导航菜单项",
  type: "object",
  fields: [
    defineField({ name: "key", title: "菜单标识 (如 products)", type: "string", validation: (R) => R.required() }),
    defineField({ name: "label", title: "显示文字 (5 语种)", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "path", title: "站内路径 (如 /products/)", type: "string", validation: (R) => R.required() }),
    defineField({ name: "visible", title: "是否显示", type: "boolean", initialValue: true }),
  ],
  preview: {
    select: { title: "label.en", subtitle: "path" },
  },
});

export const socialLink = defineType({
  name: "socialLink",
  title: "社交媒体链接",
  type: "object",
  fields: [
    defineField({
      name: "platform",
      title: "平台",
      type: "string",
      options: {
        list: ["Facebook", "YouTube", "Instagram", "LinkedIn", "TikTok", "WhatsApp", "X / Twitter", "WeChat"],
      },
      validation: (R) => R.required(),
    }),
    defineField({ name: "url", title: "主页链接", type: "url", validation: (R) => R.required() }),
  ],
});

const REVIEW_STATE_OPTIONS = [
  { title: "待翻译 / 待核对 (Pending)", value: "pending" },
  { title: "已初翻待复核 (In Review)", value: "in_review" },
  { title: "已确认可发布 (Approved)", value: "approved" },
];

export const editorialControl = defineType({
  name: "editorialControl",
  title: "发布状态与翻译复核记录",
  type: "object",
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: "publicationStatus",
      title: "内容发布状态",
      type: "string",
      options: {
        list: [
          { title: "草稿编辑中 (Draft)", value: "draft" },
          { title: "待技术/业务复核 (In Review)", value: "in_review" },
          { title: "已审核可上线 (Ready)", value: "ready" },
          { title: "已正式上线 (Published)", value: "published" },
        ],
      },
      initialValue: "published",
    }),
    defineField({
      name: "translationReview",
      title: "五语种翻译复核状态",
      type: "object",
      fields: [
        defineField({ name: "en", title: "English (EN)", type: "string", options: { list: REVIEW_STATE_OPTIONS }, initialValue: "approved" }),
        defineField({ name: "th", title: "ภาษาไทย (TH)", type: "string", options: { list: REVIEW_STATE_OPTIONS }, initialValue: "in_review" }),
        defineField({ name: "hi", title: "हिन्दी (HI)", type: "string", options: { list: REVIEW_STATE_OPTIONS }, initialValue: "in_review" }),
        defineField({ name: "vi", title: "Tiếng Việt (VI)", type: "string", options: { list: REVIEW_STATE_OPTIONS }, initialValue: "in_review" }),
        defineField({ name: "es", title: "Español (ES)", type: "string", options: { list: REVIEW_STATE_OPTIONS }, initialValue: "in_review" }),
      ],
    }),
    defineField({
      name: "reviewNotes",
      title: "内部核对备注（不会在官网前台展示）",
      type: "text",
      rows: 2,
    }),
  ],
});
