import { defineType, defineField } from "sanity";
import { adminLabelField, formatAdminTitle } from "./adminZh";

export const cultivationSystem = defineType({
  name: "cultivationSystem",
  title: "栽培系统体系 (Cultivation Systems)",
  type: "document",
  fields: [
    adminLabelField(),
    defineField({
      name: "code",
      title: "系统编码 (如 SYS-BAG / SYS-BOTTLE / SYS-SHELF)",
      type: "string",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "systemKey",
      title: "系统标识键",
      type: "string",
      options: {
        list: [
          { title: "袋栽系统 (bag)", value: "bag" },
          { title: "瓶栽工厂化系统 (bottle)", value: "bottle" },
          { title: "菇架/床架系统 (shelf)", value: "shelf" },
          { title: "通用 / 混合系统 (general)", value: "general" },
        ],
      },
      validation: (R) => R.required(),
    }),
    defineField({
      name: "slug",
      title: "唯一标识 (Slug)",
      type: "slug",
      options: { source: "name.en" },
      validation: (R) =>
        R.required().custom((val) => {
          const cur = val?.current;
          if (!cur) return "请填写 Slug";
          return /^[a-z0-9-]+$/.test(cur) ? true : "仅允许小写字母、数字和连字符 (-)";
        }),
    }),
    defineField({ name: "order", title: "排序权重", type: "number", initialValue: 10 }),
    defineField({ name: "name", title: "系统名称 (5 语种)", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "summary", title: "系统特点与适用说明 (5 语种)", type: "localizedText" }),
    defineField({
      name: "defaultStages",
      title: "标准默认工艺阶段顺序",
      type: "array",
      of: [{ type: "reference", to: [{ type: "processStage" }] }],
    }),
  ],
  preview: {
    select: { zh: "adminLabelZh", code: "code", en: "name.en", key: "systemKey" },
    prepare({ zh, code, en, key }) {
      return {
        title: `${code ? `${code} · ` : ""}${formatAdminTitle(zh, en, "未命名栽培系统")}`,
        subtitle: key ? `系统键: ${key}` : "Cultivation System",
      };
    },
  },
});
