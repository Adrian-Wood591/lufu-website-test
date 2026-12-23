import { defineType, defineField } from "sanity";

export const product = defineType({
  name: "product",
  title: "产品设备 (Products)",
  type: "document",
  groups: [
    { name: "shared", title: "共享参数（五语同步）", default: true },
    { name: "content", title: "五语言内容" },
    { name: "media", title: "图片媒体" },
    { name: "seo", title: "SEO 设置" },
  ],
  fields: [
    // === 五语言共享字段 ===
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
      name: "model",
      title: "设备型号标签（五语言共享，待确认可填 To be confirmed）",
      type: "string",
      group: "shared",
    }),
    defineField({
      name: "capacity",
      title: "参考产能（五语言共享，如 1,200 bags/h）",
      type: "string",
      group: "shared",
      initialValue: "To be confirmed",
    }),
    defineField({
      name: "power",
      title: "参考功率（五语言共享，如 3.0 kW / 380V）",
      type: "string",
      group: "shared",
      initialValue: "To be confirmed",
    }),
    defineField({
      name: "dimensions",
      title: "外形尺寸（五语言共享，如 1800 × 900 × 1500 mm）",
      type: "string",
      group: "shared",
      initialValue: "To be confirmed",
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

    // === 图片媒体 ===
    defineField({
      name: "mainImage",
      title: "设备主图（上传后自动压缩为 WebP 并替换占位示意图）",
      type: "image",
      group: "media",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "图片 SEO 描述 (Alt，5 语种)",
          type: "localizedString",
        }),
      ],
    }),

    // === SEO 独立翻译字段 ===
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
