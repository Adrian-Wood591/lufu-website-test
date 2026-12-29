import { defineType, defineField } from "sanity";
import { adminLabelField, formatAdminTitle } from "./adminZh";

export const mushroomVariety = defineType({
  name: "mushroomVariety",
  title: "食用菌品种 (Mushroom Varieties)",
  type: "document",
  fields: [
    adminLabelField(),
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
    select: { zh: "adminLabelZh", en: "name.en", subtitle: "latinName", media: "coverImage" },
    prepare({ zh, en, subtitle, media }) {
      return {
        title: formatAdminTitle(zh, en, "未命名品种"),
        subtitle: subtitle || "Mushroom Variety",
        media,
      };
    },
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
    adminLabelField("shared"),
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
      name: "cultivationSystem",
      title: "主导栽培模式",
      type: "string",
      group: "shared",
      options: {
        list: [
          { title: "袋栽 (Bag Cultivation)", value: "bag" },
          { title: "瓶栽 (Bottle Cultivation)", value: "bottle" },
          { title: "袋栽 / 瓶栽皆可 (Bag / Bottle)", value: "bag_or_bottle" },
          { title: "菇架/床架 (Shelf Cultivation)", value: "shelf" },
          { title: "定制模式 (Custom)", value: "custom" },
        ],
      },
      initialValue: "bag",
    }),
    defineField({
      name: "cultivationSystemRef",
      title: "关联栽培系统文档（如 袋栽系统 / 瓶栽系统）",
      type: "reference",
      to: [{ type: "cultivationSystem" }],
      group: "shared",
    }),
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
      name: "stageLineup",
      title: "标准整线工艺与设备配置（V2.0 推荐：引用标准工艺阶段，顶部流程图与下方设备区自动同步）",
      description: "按生产先后顺序添加工艺阶段，并选择该阶段推荐设备；若该阶段设备暂按产线定制，设备列表可留空。",
      type: "array",
      group: "shared",
      of: [
        {
          type: "object",
          name: "solutionStageItem",
          title: "整线工艺节点",
          fields: [
            defineField({
              name: "stage",
              title: "引用标准工艺阶段",
              type: "reference",
              to: [{ type: "processStage" }],
              validation: (R) => R.required(),
            }),
            defineField({
              name: "customTitle",
              title: "该菌种专属阶段名（可选，留空自动使用标准工艺阶段名称，5 语种）",
              type: "localizedString",
            }),
            defineField({
              name: "customNote",
              title: "该菌种在此阶段的工艺说明（可选，5 语种）",
              type: "localizedText",
            }),
            defineField({
              name: "products",
              title: "该阶段配套设备（可多选，留空则显示按产线定制）",
              type: "array",
              of: [{ type: "reference", to: [{ type: "product" }] }],
              validation: (Rule) =>
                Rule.custom(async (refs, context) => {
                  if (!Array.isArray(refs) || refs.length === 0) return true;
                  const doc = context.document as Record<string, any> | undefined;
                  const solSys = doc?.cultivationSystem;
                  if (!solSys || solSys === "custom" || solSys === "bag_or_bottle") return true;
                  const ids = refs.map((r: any) => r?._ref).filter(Boolean);
                  if (ids.length === 0) return true;
                  const client = context.getClient({ apiVersion: "2025-01-01" });
                  const prods: { name?: { en?: string }; cultivationSystems?: string[] }[] =
                    await client.fetch(`*[_id in $ids]{ name, cultivationSystems }`, { ids });
                  const incompatible = prods.filter((p) => {
                    const systems = Array.isArray(p.cultivationSystems) ? p.cultivationSystems : [];
                    if (systems.length === 0 || systems.includes("general")) return false;
                    return !systems.includes(solSys);
                  });
                  if (incompatible.length > 0) {
                    const names = incompatible.map((p) => p.name?.en || "Unnamed").join(", ");
                    return `工艺兼容性警告：当前方案为 ${solSys} 系统，但选中的设备 [${names}] 未标记支持该栽培系统，请核实后再发布！`;
                  }
                  return true;
                }).warning(),
            }),
          ],
          preview: {
            select: {
              stageName: "stage.name.en",
              customName: "customTitle.en",
              prods: "products",
            },
            prepare({ stageName, customName, prods }) {
              const count = Array.isArray(prods) ? prods.length : 0;
              return {
                title: customName || stageName || "未选择工艺阶段",
                subtitle: count > 0 ? `已关联 ${count} 台设备` : "按产线定制 / 暂未挂载设备",
              };
            },
          },
        },
      ],
    }),
    defineField({
      name: "recommendedProducts",
      title: "推荐配置设备（兼容旧字段，优先使用上方「标准整线工艺与设备配置」）",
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
      title: "顶部流程图步骤标签 (5 语种)",
      type: "array",
      group: "content",
      of: [{ type: "localizedString" }],
    }),
    defineField({
      name: "equipmentStages",
      title: "整线工艺阶段与配套设备（下方 01 / 02 / 03... 流程标题与对应设备，可自由增删排序）",
      description: "每一项对应官网方案页下方的一块工艺流程（如 01 原料搅拌、02 装袋封口、03 高压灭菌...），可直接修改流程名称并选择该流程使用的设备。",
      type: "array",
      group: "content",
      of: [
        {
          type: "object",
          name: "solutionEquipmentStage",
          title: "工艺阶段",
          fields: [
            defineField({
              name: "stageTitle",
              title: "流程阶段名称 (5 语种)",
              type: "localizedString",
              validation: (R) => R.required(),
            }),
            defineField({
              name: "stageDesc",
              title: "阶段简要说明（可选，5 语种）",
              type: "localizedText",
            }),
            defineField({
              name: "products",
              title: "该阶段使用的设备（可多选，也可暂留空）",
              type: "array",
              of: [{ type: "reference", to: [{ type: "product" }] }],
            }),
          ],
          preview: {
            select: { title: "stageTitle.en", prods: "products" },
            prepare({ title, prods }) {
              const count = Array.isArray(prods) ? prods.length : 0;
              return {
                title: title || "未命名工艺阶段",
                subtitle: `已关联 ${count} 台设备`,
              };
            },
          },
        },
      ],
    }),

    // SEO
    defineField({ name: "seoTitle", title: "SEO 标题 (5 语种)", type: "localizedString", group: "seo" }),
    defineField({ name: "seoDescription", title: "SEO 描述 (5 语种)", type: "localizedText", group: "seo" }),
    defineField({ name: "seo", title: "高级 SEO", type: "seoFields", group: "seo" }),
    defineField({ name: "editorial", title: "发布控制与翻译复核状态", type: "editorialControl", group: "shared" }),
  ],
  preview: {
    select: { zh: "adminLabelZh", en: "name.en", slug: "slug.current", sys: "cultivationSystem", media: "coverImage" },
    prepare({ zh, en, slug, sys, media }) {
      return {
        title: formatAdminTitle(zh, en, "未命名方案"),
        subtitle: [sys, slug].filter(Boolean).join(" · "),
        media,
      };
    },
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
    adminLabelField("shared"),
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
    select: { zh: "adminLabelZh", en: "title.en", num: "numLabel", sys: "systemType", media: "coverImage" },
    prepare({ zh, en, num, sys, media }) {
      return {
        title: `${num ? `${num} · ` : ""}${formatAdminTitle(zh, en, "未命名整厂方案")}`,
        subtitle: sys || "Turnkey Solution",
        media,
      };
    },
  },
});
