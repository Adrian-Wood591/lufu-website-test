import { defineType, defineField } from "sanity";
import { CULTIVATION_SYSTEM_OPTIONS } from "./processStage";

export const productCategory = defineType({
  name: "productCategory",
  title: "产品分类 (Product Categories)",
  type: "document",
  fields: [
    defineField({
      name: "slug",
      title: "URL 路径标识 (Slug)",
      type: "slug",
      options: { source: "name.en" },
      validation: (R) => R.required(),
    }),
    defineField({ name: "order", title: "排序权重", type: "number", initialValue: 10 }),
    defineField({ name: "name", title: "分类名称 (5 语种)", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "description", title: "分类说明 (5 语种)", type: "localizedText" }),
    defineField({ name: "seo", title: "SEO 设置", type: "seoFields" }),
  ],
  preview: {
    select: { title: "name.en", subtitle: "slug.current" },
  },
});

export const product = defineType({
  name: "product",
  title: "产品设备 (Products)",
  type: "document",
  groups: [
    { name: "shared", title: "共享参数（五语同步）", default: true },
    { name: "specs", title: "结构化技术参数表" },
    { name: "content", title: "五语言内容" },
    { name: "relations", title: "关联引用" },
    { name: "media", title: "图片媒体" },
    { name: "seo", title: "SEO 设置" },
  ],
  fields: [
    // === 共享基础字段 ===
    defineField({
      name: "code",
      title: "设备编号 (如 EQ-01)",
      type: "string",
      group: "shared",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "slug",
      title: "固定 URL 路径标识 (Slug，上线后请勿随意修改)",
      type: "slug",
      group: "shared",
      options: { source: "name.en" },
      validation: (R) => R.required(),
    }),
    defineField({
      name: "order",
      title: "排序权重（数字越小越靠前）",
      type: "number",
      group: "shared",
      initialValue: 10,
    }),
    defineField({
      name: "category",
      title: "所属产品分类",
      type: "reference",
      to: [{ type: "productCategory" }],
      group: "shared",
    }),
    defineField({
      name: "cultivationSystems",
      title: "适用栽培系统（用于防止袋栽/瓶栽设备错配）",
      type: "array",
      group: "shared",
      of: [{ type: "string" }],
      options: { list: CULTIVATION_SYSTEM_OPTIONS },
      initialValue: ["bag"],
    }),
    defineField({
      name: "model",
      title: "设备型号标签（五语言共享，待确认可填 To be confirmed）",
      type: "string",
      group: "shared",
    }),
    defineField({
      name: "capacity",
      title: "参考产能摘要（卡片快速展示）",
      type: "string",
      group: "shared",
      initialValue: "To be confirmed",
    }),
    defineField({
      name: "power",
      title: "参考功率摘要（卡片快速展示）",
      type: "string",
      group: "shared",
      initialValue: "To be confirmed",
    }),
    defineField({
      name: "dimensions",
      title: "外形尺寸摘要（卡片快速展示）",
      type: "string",
      group: "shared",
      initialValue: "To be confirmed",
    }),

    // === 差异化结构化技术参数表 ===
    defineField({
      name: "specs",
      title: "详细结构化技术参数表（不同设备可自由增减差异化参数与单位）",
      type: "array",
      group: "specs",
      of: [{ type: "technicalSpec" }],
    }),

    // === 五语言独立翻译字段 ===
    defineField({
      name: "name",
      title: "设备名称（5 语种）",
      type: "localizedString",
      group: "content",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "stage",
      title: "所属工序标签（5 语种）",
      type: "localizedString",
      group: "content",
    }),
    defineField({
      name: "summary",
      title: "一句话简介（5 语种）",
      type: "localizedText",
      group: "content",
    }),
    defineField({
      name: "keyFunctions",
      title: "核心功能要点列表（每条支持 5 语种）",
      type: "array",
      group: "content",
      of: [{ type: "localizedString" }],
    }),
    defineField({
      name: "application",
      title: "适用工序（5 语种）",
      type: "localizedString",
      group: "content",
    }),
    defineField({
      name: "input",
      title: "原料输入（5 语种）",
      type: "localizedString",
      group: "content",
    }),
    defineField({
      name: "output",
      title: "产出成品（5 语种）",
      type: "localizedString",
      group: "content",
    }),

    // === 关联引用（Sanity References） ===
    defineField({
      name: "cultivationSystemRefs",
      title: "关联栽培系统文档（可多选，与系统体系联动）",
      type: "array",
      group: "relations",
      of: [{ type: "reference", to: [{ type: "cultivationSystem" }] }],
    }),
    defineField({
      name: "processStages",
      title: "适用标准工艺阶段（可多选，与解决方案整线联动）",
      type: "array",
      group: "relations",
      of: [{ type: "reference", to: [{ type: "processStage" }] }],
    }),
    defineField({
      name: "relatedVarieties",
      title: "适用食用菌品种",
      type: "array",
      group: "relations",
      of: [{ type: "reference", to: [{ type: "mushroomVariety" }] }],
    }),
    defineField({
      name: "relatedSolutions",
      title: "关联菌种解决方案",
      type: "array",
      group: "relations",
      of: [{ type: "reference", to: [{ type: "solution" }] }],
    }),
    defineField({
      name: "resources",
      title: "关联产品手册 / 技术资料 / 视频",
      type: "array",
      group: "relations",
      of: [{ type: "reference", to: [{ type: "resourceItem" }] }],
    }),

    // === 图片媒体 ===
    defineField({
      name: "mainImage",
      title: "设备主图（上传后自动压缩为 WebP 并替换占位示意图）",
      type: "mediaImage",
      group: "media",
    }),
    defineField({
      name: "gallery",
      title: "设备多角度实拍图集（可选）",
      type: "array",
      group: "media",
      of: [{ type: "mediaImage" }],
    }),

    // === SEO 独立翻译字段（兼容现有字段 + 统一 seoFields） ===
    defineField({
      name: "seoTitle",
      title: "SEO 标题（5 语种）",
      type: "localizedString",
      group: "seo",
    }),
    defineField({
      name: "seoDescription",
      title: "SEO 描述（5 语种）",
      type: "localizedText",
      group: "seo",
    }),
    defineField({
      name: "seo",
      title: "高级 SEO（OG 图 / noindex）",
      type: "seoFields",
      group: "seo",
    }),
    defineField({
      name: "editorial",
      title: "发布控制与翻译复核状态",
      type: "editorialControl",
      group: "shared",
    }),
  ],
  preview: {
    select: {
      title: "name.en",
      subtitle: "code",
      media: "mainImage",
    },
    prepare({ title, subtitle, media }) {
      return {
        title: title || "未命名设备",
        subtitle: subtitle || "Product",
        media,
      };
    },
  },
});
