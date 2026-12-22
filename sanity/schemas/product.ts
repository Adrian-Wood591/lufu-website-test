import { defineType, defineField } from "sanity";

export const product = defineType({
  name: "product",
  title: "产品设备 (Products)",
  type: "document",
  fields: [
    defineField({ name: "code", title: "设备编号 (如 EQ-01)", type: "string", validation: (R) => R.required() }),
    defineField({ name: "slug", title: "URL 路径标识 (Slug)", type: "slug", options: { source: "name.en" }, validation: (R) => R.required() }),
    defineField({ name: "order", title: "排序权重", type: "number", initialValue: 10 }),
    defineField({ name: "stage", title: "所属工序标签", type: "localizedString" }),
    defineField({ name: "model", title: "设备型号 (待确认可填 To be confirmed)", type: "string" }),
    defineField({ name: "name", title: "设备名称", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "summary", title: "一句话简介", type: "localizedText" }),
    defineField({ name: "mainImage", title: "设备主图 (上传后自动压缩为 WebP)", type: "image", options: { hotspot: true } }),
    defineField({ name: "application", title: "适用工序", type: "localizedString" }),
    defineField({ name: "input", title: "原料输入", type: "localizedString" }),
    defineField({ name: "output", title: "产出成品", type: "localizedString" }),
    defineField({ name: "capacity", title: "参考产能", type: "string", initialValue: "To be confirmed" }),
    defineField({ name: "power", title: "参考功率", type: "string", initialValue: "To be confirmed" }),
    defineField({ name: "dimensions", title: "外形尺寸", type: "string", initialValue: "To be confirmed" }),
    defineField({ name: "seoTitle", title: "SEO 标题", type: "localizedString" }),
    defineField({ name: "seoDescription", title: "SEO 描述", type: "localizedText" }),
  ],
});
