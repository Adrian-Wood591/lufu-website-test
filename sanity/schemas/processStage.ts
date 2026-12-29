import { defineType, defineField } from "sanity";
import { adminLabelField, formatAdminTitle } from "./adminZh";

export const CULTIVATION_SYSTEM_OPTIONS = [
  { title: "袋栽系统 (Bag Cultivation)", value: "bag" },
  { title: "瓶栽工厂化系统 (Bottle Cultivation)", value: "bottle" },
  { title: "菇架/床架系统 (Shelf Cultivation)", value: "shelf" },
  { title: "通用工序 (General / All Systems)", value: "general" },
];

export const processStage = defineType({
  name: "processStage",
  title: "标准工艺阶段 (Process Stages)",
  type: "document",
  fields: [
    adminLabelField(),
    defineField({
      name: "code",
      title: "阶段编码 (如 ST-01)",
      type: "string",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "slug",
      title: "唯一标识 (Slug，如 substrate-mixing)",
      type: "slug",
      options: { source: "name.en" },
      validation: (R) =>
        R.required().custom((val) => {
          const cur = val?.current;
          if (!cur) return "请填写 Slug";
          return /^[a-z0-9-]+$/.test(cur) ? true : "仅允许小写英文字母、数字和连字符 (-)";
        }),
    }),
    defineField({
      name: "order",
      title: "标准工艺先后顺序（数字越小越靠前）",
      type: "number",
      initialValue: 10,
    }),
    defineField({
      name: "applicableSystems",
      title: "适用栽培系统",
      type: "array",
      of: [{ type: "string" }],
      options: { list: CULTIVATION_SYSTEM_OPTIONS },
      initialValue: ["general"],
    }),
    defineField({
      name: "cultivationSystemRefs",
      title: "关联栽培系统文档（可多选）",
      type: "array",
      of: [{ type: "reference", to: [{ type: "cultivationSystem" }] }],
    }),
    defineField({
      name: "name",
      title: "工艺阶段名称 (5 语种)",
      type: "localizedString",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "shortLabel",
      title: "顶部流程图简短标签（可选，留空自动使用阶段名称，5 语种）",
      type: "localizedString",
    }),
    defineField({
      name: "description",
      title: "阶段默认说明（可选，5 语种）",
      type: "localizedText",
    }),
  ],
  preview: {
    select: {
      zh: "adminLabelZh",
      code: "code",
      en: "name.en",
      systems: "applicableSystems",
    },
    prepare({ zh, code, en, systems }) {
      const sys = Array.isArray(systems) ? systems.join(", ") : "";
      return {
        title: `${code ? `${code} · ` : ""}${formatAdminTitle(zh, en, "未命名阶段")}`,
        subtitle: sys ? `适用系统: ${sys}` : "Process Stage",
      };
    },
  },
});
