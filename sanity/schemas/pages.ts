import { defineType, defineField } from "sanity";

export const homePage = defineType({
  name: "homePage",
  title: "首页配置 (Homepage)",
  type: "document",
  groups: [
    { name: "hero", title: "首屏 Hero", default: true },
    { name: "sections", title: "各区块标题与引导语" },
    { name: "works", title: "How LUFU Works 配图" },
    { name: "seo", title: "SEO 设置" },
  ],
  fields: [
    defineField({ name: "heroEyebrow", title: "首屏上方眉标 (5 语种)", type: "localizedString", group: "hero" }),
    defineField({ name: "heroTitlePart1", title: "首屏主标题第一段 (5 语种)", type: "localizedString", group: "hero" }),
    defineField({ name: "heroTitlePart2", title: "首屏主标题强调段 (5 语种)", type: "localizedString", group: "hero" }),
    defineField({ name: "heroSubtitle", title: "首屏副标题 (5 语种)", type: "localizedText", group: "hero" }),
    defineField({ name: "heroIntro", title: "首屏说明文字 (5 语种)", type: "localizedText", group: "hero" }),
    defineField({
      name: "heroSlides",
      title: "首屏轮播图集（建议上传 2–5 张，官网自动平滑淡入淡出轮播 + 微缩放动效）",
      description: "支持拖拽调整播放顺序；上传 2 张及以上自动开启轮播与切换圆点；未上传时使用官网默认主图。",
      type: "array",
      group: "hero",
      of: [{ type: "mediaImage" }],
    }),
    defineField({
      name: "heroVideoUrl",
      title: "首屏无声循环背景视频链接（可选，MP4 直链，填入后优先播视频）",
      type: "url",
      group: "hero",
    }),
    defineField({ name: "heroImage", title: "首屏备用单图（旧字段兼容，优先使用上方轮播图集）", type: "mediaImage", group: "hero" }),

    defineField({ name: "productsTag", title: "核心设备区标签 (5 语种)", type: "localizedString", group: "sections" }),
    defineField({ name: "productsHeading", title: "核心设备区标题 (5 语种)", type: "localizedString", group: "sections" }),
    defineField({ name: "productsLead", title: "核心设备区引导语 (5 语种)", type: "localizedText", group: "sections" }),
    defineField({ name: "solutionsHeading", title: "菌种方案区标题 (5 语种)", type: "localizedString", group: "sections" }),
    defineField({ name: "varietiesBannerImage", title: "菌种方案区上方装饰大图（可选替换）", type: "mediaImage", group: "sections" }),
    defineField({ name: "whyHeading", title: "Why LUFU 标题 (5 语种)", type: "localizedString", group: "sections" }),
    defineField({ name: "valleyBannerImage", title: "Why LUFU 区上方装饰大图（可选替换）", type: "mediaImage", group: "sections" }),
    defineField({ name: "finalCtaHeading", title: "底部行动号召标题 (5 语种)", type: "localizedString", group: "sections" }),
    defineField({ name: "finalCtaDesc", title: "底部行动号召说明 (5 语种)", type: "localizedText", group: "sections" }),

    ...[
      { name: "worksManufacturingImage", title: "01 专业制造合作伙伴" },
      { name: "worksIntegrationImage", title: "02 设备与工艺集成" },
      { name: "worksEngineeringImage", title: "03 工程协调" },
      { name: "worksSupportImage", title: "04 项目技术支持" },
    ].map(({ name, title }) => defineField({
      name,
      title,
      type: "mediaImage",
      group: "works",
      description: "可单独替换，推荐透明背景 PNG 或 WebP。请填写各语种 Alt Text，前台按原比例完整显示。",
    })),
    defineField({ name: "seo", title: "首页 SEO", type: "seoFields", group: "seo" }),
  ],
  preview: {
    prepare() {
      return { title: "Homepage (首页配置)" };
    },
  },
});

export const aboutPage = defineType({
  name: "aboutPage",
  title: "关于我们配置 (About Us)",
  type: "document",
  groups: [
    { name: "hero", title: "1. 顶部横幅", default: true },
    { name: "who", title: "2. Who We Are 我们是谁" },
    { name: "what", title: "3. What We Do 三大业务配图" },
    { name: "support", title: "4. 技术支持与企业使命" },
    { name: "seo", title: "5. SEO 设置" },
  ],
  fields: [
    defineField({ name: "tag", title: "顶部眉标 (5 语种，默认 ABOUT LUFU)", type: "localizedString", group: "hero" }),
    defineField({ name: "heading", title: "页面主标题 (5 语种)", type: "localizedString", group: "hero" }),
    defineField({ name: "lead", title: "页面副标题 (5 语种)", type: "localizedText", group: "hero" }),
    defineField({
      name: "companyStory",
      title: "Who We Are 正文介绍（支持空行分段，5 语种）",
      type: "localizedText",
      group: "who",
    }),
    defineField({
      name: "factoryImage",
      title: "Who We Are 左侧配图（工厂 / 现代菌房实拍图）",
      type: "mediaImage",
      group: "who",
    }),
    defineField({
      name: "equipmentSupplyImage",
      title: "What We Do — Equipment Supply（单机设备供应）配图",
      type: "mediaImage",
      group: "what",
    }),
    defineField({
      name: "systemIntegrationImage",
      title: "What We Do — Production Line Integration（产线集成）配图",
      type: "mediaImage",
      group: "what",
    }),
    defineField({
      name: "turnkeySolutionsImage",
      title: "What We Do — Turnkey Solutions（整厂交钥匙方案）配图",
      type: "mediaImage",
      group: "what",
    }),
    defineField({
      name: "supportImage",
      title: "Quality & Technical Support（质量与技术支持）配图",
      type: "mediaImage",
      group: "support",
    }),
    defineField({
      name: "missionText",
      title: "Our Mission 企业使命语句 (5 语种)",
      type: "localizedText",
      group: "support",
    }),
    defineField({ name: "seo", title: "SEO 设置", type: "seoFields", group: "seo" }),
  ],
  preview: {
    prepare() {
      return { title: "About Us (关于我们)" };
    },
  },
});

export const contactPage = defineType({
  name: "contactPage",
  title: "联系我们页面配置 (Contact Us)",
  type: "document",
  fields: [
    defineField({ name: "tag", title: "页面标签 (5 语种)", type: "localizedString" }),
    defineField({ name: "heading", title: "页面主标题 (5 语种)", type: "localizedString" }),
    defineField({ name: "lead", title: "页面引导语 (5 语种)", type: "localizedText" }),
    defineField({ name: "helpfulNote", title: "询盘填写建议提示 (5 语种)", type: "localizedText" }),
    defineField({ name: "seo", title: "SEO 设置", type: "seoFields" }),
  ],
  preview: {
    prepare() {
      return { title: "Contact Us (联系我们)" };
    },
  },
});

export const legalPage = defineType({
  name: "legalPage",
  title: "法律与隐私政策页 (Legal & Privacy)",
  type: "document",
  fields: [
    defineField({
      name: "pageKey",
      title: "页面类型",
      type: "string",
      options: {
        list: [
          { title: "Privacy Policy (隐私政策)", value: "privacy" },
          { title: "Cookie Policy (Cookie 政策)", value: "cookie" },
          { title: "Terms of Use (使用条款)", value: "terms" },
        ],
      },
      validation: (R) => R.required(),
    }),
    defineField({ name: "title", title: "页面标题 (5 语种)", type: "localizedString", validation: (R) => R.required() }),
    defineField({
      name: "paragraphs",
      title: "条款段落列表 (5 语种)",
      type: "array",
      of: [{ type: "localizedText" }],
    }),
    defineField({ name: "updatedAt", title: "最后更新日期", type: "date" }),
    defineField({ name: "seo", title: "SEO 设置", type: "seoFields" }),
  ],
  preview: {
    select: { title: "title.en", key: "pageKey" },
    prepare({ title, key }) {
      return { title: title || "Legal Page", subtitle: key || "" };
    },
  },
});

const makeListingPageSingleton = (name: string, title: string, previewTitle: string) =>
  defineType({
    name,
    title,
    type: "document",
    fields: [
      defineField({ name: "tag", title: "页面眉标 (5 语种)", type: "localizedString" }),
      defineField({ name: "heading", title: "页面主标题 (5 语种)", type: "localizedString" }),
      defineField({ name: "lead", title: "页面引导说明 (5 语种)", type: "localizedText" }),
      defineField({ name: "note", title: "底部补充提示（可选，5 语种）", type: "localizedText" }),
      defineField({ name: "seo", title: "页面 SEO 设置", type: "seoFields" }),
    ],
    preview: {
      prepare() {
        return { title: previewTitle };
      },
    },
  });

export const productsPage = makeListingPageSingleton("productsPage", "产品列表页配置 (Products Page)", "Products Page (产品列表页)");
export const solutionsPage = makeListingPageSingleton("solutionsPage", "菌种方案列表页配置 (Solutions Page)", "Solutions Page (菌种方案页)");
export const turnkeyPage = makeListingPageSingleton("turnkeyPage", "整厂交钥匙页配置 (Turnkey Page)", "Turnkey Page (整厂交钥匙页)");
export const projectsPage = makeListingPageSingleton("projectsPage", "项目案例列表页配置 (Projects Page)", "Projects Page (项目案例页)");
export const resourcesPage = makeListingPageSingleton("resourcesPage", "知识中心与资料页配置 (Resources Page)", "Resources Page (知识中心页)");
