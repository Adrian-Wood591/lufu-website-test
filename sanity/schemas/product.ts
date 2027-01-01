import { defineType, defineField } from "sanity";
import { CULTIVATION_SYSTEM_OPTIONS } from "./processStage";
import { adminLabelField, formatAdminTitle } from "./adminZh";

export const productCategory = defineType({
  name: "productCategory",
  title: "产品分类 (Product Categories)",
  type: "document",
  fields: [
    adminLabelField(),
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
    select: { zh: "adminLabelZh", en: "name.en", slug: "slug.current", order: "order" },
    prepare({ zh, en, slug, order }) {
      return {
        title: formatAdminTitle(zh, en, "未命名分类"),
        subtitle: `${typeof order === "number" ? `#${order} · ` : ""}${slug || ""}`,
      };
    },
  },
});

export const product = defineType({
  name: "product",
  title: "产品设备 (Products)",
  type: "document",
  groups: [
    { name: "shared", title: "1. 基础与共享参数", default: true },
    { name: "content", title: "2. 概览与核心优势" },
    { name: "specs", title: "3. 技术参数与配置" },
    { name: "action", title: "4. 运行演示与原理" },
    { name: "relations", title: "5. 整线衔接与支持" },
    { name: "media", title: "图片媒体" },
    { name: "seo", title: "SEO 设置" },
  ],
  fields: [
    adminLabelField("shared"),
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
      name: "featuredInMenu",
      title: "桌面产品菜单主推",
      description: "开启优先展示，关闭排除设备卡片，留空按现有产品顺序参与展示。此设置仅用于桌面 Products 菜单。",
      type: "boolean",
      group: "shared",
    }),
    defineField({
      name: "menuOrder",
      title: "桌面产品菜单排序",
      description: "在同一主推优先级内，已填写的设备排在留空设备之前，数字越小越靠前。相同数字或都留空时沿用现有产品顺序。",
      type: "number",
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
      title: "详细结构化技术参数表（不同设备可自由增减差异化参数与单位，勾选重点展示将自动显示在首屏）",
      type: "array",
      group: "specs",
      of: [{ type: "technicalSpec" }],
    }),
    defineField({
      name: "configurations",
      title: "可选配置与型号对比（可选：如单膜/双膜、不同工位、选配附件）",
      description: "留空时官网自动隐藏「可选配置」子模块，不会显示空白或占位内容。",
      type: "array",
      group: "specs",
      of: [
        {
          type: "object",
          name: "productConfiguration",
          title: "配置选项",
          fields: [
            defineField({ name: "name", title: "配置/型号名称 (5 语种)", type: "localizedString", validation: (R) => R.required() }),
            defineField({ name: "description", title: "配置说明 (5 语种)", type: "localizedText" }),
            defineField({
              name: "highlights",
              title: "关键差异点 (5 语种)",
              type: "array",
              of: [{ type: "localizedString" }],
            }),
          ],
          preview: {
            select: { title: "name.en", subtitle: "description.en" },
          },
        },
      ],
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
      name: "detailedFeatures",
      title: "核心优势详情（建议 3–5 条，支持配图；填写后优先于下方简版要点展示）",
      description: "请使用客观、可验证的机械与工艺优势（如效率、可靠性、易操作、易维护、自动化衔接），避免空泛夸大词。",
      type: "array",
      group: "content",
      of: [
        {
          type: "object",
          name: "productFeature",
          title: "核心优势",
          fields: [
            defineField({
              name: "category",
              title: "优势维度",
              type: "string",
              options: {
                list: [
                  { title: "生产效率 (Production Efficiency)", value: "efficiency" },
                  { title: "机械可靠性 (Mechanical Reliability)", value: "reliability" },
                  { title: "操作简便 (Operational Simplicity)", value: "operation" },
                  { title: "维护便捷 (Maintenance Accessibility)", value: "maintenance" },
                  { title: "自动化衔接 (Automation Compatibility)", value: "automation" },
                ],
              },
            }),
            defineField({ name: "title", title: "优势标题 (5 语种)", type: "localizedString", validation: (R) => R.required() }),
            defineField({ name: "description", title: "客观说明 (5 语种)", type: "localizedText" }),
            defineField({ name: "image", title: "机械细节实拍图（可选）", type: "mediaImage" }),
          ],
          preview: {
            select: { title: "title.en", subtitle: "category", media: "image" },
          },
        },
      ],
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

    // === 4. 运行演示与工作原理（留空自动隐藏整块） ===
    defineField({
      name: "machineInAction",
      title: "运行演示与工作原理 (Machine in Action — 留空时官网自动隐藏此模块)",
      type: "object",
      group: "action",
      fields: [
        defineField({ name: "workingPrinciple", title: "工作原理简述 (5 语种)", type: "localizedText" }),
        defineField({
          name: "demoRefs",
          title: "关联设备演示视频（引用「设备演示视频」库）",
          type: "array",
          of: [{ type: "reference", to: [{ type: "equipmentDemo" }] }],
        }),
        defineField({
          name: "videos",
          title: "直接添加运行视频（可选，不自动播放）",
          type: "array",
          of: [
            {
              type: "object",
              name: "productVideo",
              title: "运行视频",
              fields: [
                defineField({ name: "title", title: "视频标题 (5 语种)", type: "localizedString", validation: (R) => R.required() }),
                defineField({ name: "videoUrl", title: "视频链接（YouTube / Vimeo / 公开 MP4）", type: "url", validation: (R) => R.required() }),
                defineField({ name: "duration", title: "时长（如 01:45）", type: "string" }),
                defineField({ name: "thumbnail", title: "视频封面图", type: "mediaImage" }),
              ],
              preview: { select: { title: "title.en", subtitle: "duration", media: "thumbnail" } },
            },
          ],
        }),
        defineField({ name: "processDiagram", title: "工艺/结构示意图（可选）", type: "mediaImage" }),
        defineField({
          name: "applicationPhotos",
          title: "现场应用实拍图（可选）",
          type: "array",
          of: [{ type: "mediaImage" }],
        }),
      ],
    }),

    // === 5. 整线衔接与关联（Sanity References） ===
    defineField({
      name: "lineIntegration",
      title: "整线工艺衔接 (Production Line Integration — 留空时自动隐藏)",
      type: "object",
      group: "relations",
      fields: [
        defineField({ name: "upstreamProcess", title: "上游工序（如 原料搅拌与调湿，5 语种）", type: "localizedString" }),
        defineField({ name: "currentProcess", title: "本机工序（如 自动装袋，5 语种）", type: "localizedString" }),
        defineField({ name: "downstreamProcess", title: "下游工序（如 套环压盖与高压灭菌，5 语种）", type: "localizedString" }),
        defineField({ name: "integrationSummary", title: "整线协同说明 (5 语种)", type: "localizedText" }),
        defineField({
          name: "relatedProducts",
          title: "上下游配套兼容设备（仅选真实兼容设备）",
          type: "array",
          of: [{ type: "reference", to: [{ type: "product" }] }],
        }),
      ],
    }),
    defineField({
      name: "supportHighlights",
      title: "安装培训与售后支持要点（可选，如安装调试、操作培训、备件与技术支持，5 语种）",
      type: "array",
      group: "relations",
      of: [{ type: "localizedString" }],
    }),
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
      zh: "adminLabelZh",
      en: "name.en",
      code: "code",
      catZh: "category.adminLabelZh",
      catEn: "category.name.en",
      media: "mainImage",
    },
    prepare({ zh, en, code, catZh, catEn, media }) {
      const cat = catZh || catEn || "";
      return {
        title: formatAdminTitle(zh, en, "未命名设备"),
        subtitle: [code, cat].filter(Boolean).join(" · ") || "Product",
        media,
      };
    },
  },
});
