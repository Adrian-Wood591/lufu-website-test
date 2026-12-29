import { defineType, defineField } from "sanity";
import { adminLabelField, formatAdminTitle } from "./adminZh";

export const equipmentDemo = defineType({
  name: "equipmentDemo",
  title: "设备演示与视频 (Equipment Demonstrations)",
  type: "document",
  groups: [
    { name: "media", title: "视频与关联", default: true },
    { name: "content", title: "五语言说明" },
  ],
  fields: [
    adminLabelField("media"),
    defineField({
      name: "slug",
      title: "唯一标识 (Slug)",
      type: "slug",
      group: "media",
      options: { source: "title.en" },
      validation: (R) => R.required(),
    }),
    defineField({ name: "order", title: "排序权重", type: "number", group: "media", initialValue: 10 }),
    defineField({
      name: "videoUrl",
      title: "演示视频链接（YouTube / Vimeo / 公开 MP4 链接）",
      type: "url",
      group: "media",
    }),
    defineField({ name: "duration", title: "视频时长（如 02:15）", type: "string", group: "media" }),
    defineField({ name: "thumbnail", title: "演示封面图", type: "mediaImage", group: "media" }),
    defineField({
      name: "processStage",
      title: "所属工艺阶段",
      type: "reference",
      to: [{ type: "processStage" }],
      group: "media",
    }),
    defineField({
      name: "relatedProducts",
      title: "演示对应设备",
      type: "array",
      group: "media",
      of: [{ type: "reference", to: [{ type: "product" }] }],
    }),
    defineField({
      name: "relatedSolutions",
      title: "适用菌种方案",
      type: "array",
      group: "media",
      of: [{ type: "reference", to: [{ type: "solution" }] }],
    }),
    defineField({ name: "title", title: "演示标题 (5 语种)", type: "localizedString", group: "content", validation: (R) => R.required() }),
    defineField({ name: "summary", title: "工况与演示说明 (5 语种)", type: "localizedText", group: "content" }),
    defineField({
      name: "highlights",
      title: "关键看点列表 (5 语种)",
      type: "array",
      group: "content",
      of: [{ type: "localizedString" }],
    }),
  ],
  preview: {
    select: { zh: "adminLabelZh", title: "title.en", duration: "duration", media: "thumbnail" },
    prepare({ zh, title, duration, media }) {
      return {
        title: formatAdminTitle(zh, title, "未命名设备演示"),
        subtitle: duration ? `时长 ${duration}` : "Equipment Demo",
        media,
      };
    },
  },
});
