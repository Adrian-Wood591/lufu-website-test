import { defineType, defineField } from "sanity";
import { CORE_LANG_FIELDS } from "./localized";
import { adminLabelField, formatAdminTitle } from "./adminZh";

export const projectCase = defineType({
  name: "projectCase",
  title: "客户项目与案例 (Projects & Cases)",
  type: "document",
  groups: [
    { name: "shared", title: "项目基础信息与关联", default: true },
    { name: "content", title: "五语言内容" },
    { name: "media", title: "现场图片" },
    { name: "seo", title: "SEO 设置" },
  ],
  fields: [
    adminLabelField("shared"),
    defineField({
      name: "slug",
      title: "固定 URL 路径标识 (Slug，用于自动生成 /projects/<slug>/)",
      type: "slug",
      group: "shared",
      options: { source: "title.en" },
      validation: (R) => R.required(),
    }),
    defineField({ name: "order", title: "排序权重", type: "number", group: "shared", initialValue: 10 }),
    defineField({
      name: "projectType",
      title: "项目分类（决定前台 Projects 筛选与导航分组）",
      description: "单机交付选「单机设备交付案例」，连线项目选「自动化生产线项目」，整厂项目选「工厂化交钥匙项目」。",
      type: "string",
      group: "shared",
      options: {
        list: [
          { title: "工厂化交钥匙项目 (Turnkey Projects)", value: "turnkey" },
          { title: "自动化生产线项目 (Production Line Projects)", value: "production-line" },
          { title: "单机设备交付案例 (Equipment Installations)", value: "equipment" },
        ],
        layout: "radio",
      },
      initialValue: "equipment",
      validation: (R) => R.required(),
    }),
    defineField({ name: "country", title: "国家 / 地区 (5 语种)", type: "localizedString", group: "shared" }),
    defineField({ name: "capacityScale", title: "项目规模 / 产能（共享，如 10,000 bags/day）", type: "string", group: "shared" }),
    defineField({ name: "year", title: "投产年份（如 2025）", type: "string", group: "shared" }),
    defineField({ name: "isPlaceholder", title: "是否为示例占位案例", type: "boolean", group: "shared", initialValue: false }),
    defineField({
      name: "varieties",
      title: "涉及食用菌品种",
      type: "array",
      group: "shared",
      of: [{ type: "reference", to: [{ type: "mushroomVariety" }] }],
    }),
    defineField({
      name: "solutions",
      title: "采用方案",
      type: "array",
      group: "shared",
      of: [{ type: "reference", to: [{ type: "solution" }] }],
    }),
    defineField({
      name: "productsUsed",
      title: "现场使用设备",
      type: "array",
      group: "shared",
      of: [{ type: "reference", to: [{ type: "product" }] }],
    }),

    // 五语言内容
    defineField({ name: "title", title: "项目标题 (5 语种)", type: "localizedString", group: "content", validation: (R) => R.required() }),
    defineField({ name: "summary", title: "项目背景与说明 (5 语种)", type: "localizedText", group: "content" }),
    defineField({
      name: "highlights",
      title: "交付亮点 / 客户收益要点 (5 语种)",
      type: "array",
      group: "content",
      of: [{ type: "localizedString" }],
    }),

    // 现场图片
    defineField({ name: "coverImage", title: "项目主图", type: "mediaImage", group: "media" }),
    defineField({
      name: "gallery",
      title: "现场实拍图集",
      type: "array",
      group: "media",
      of: [{ type: "mediaImage" }],
    }),

    // SEO
    defineField({ name: "seo", title: "SEO 设置", type: "seoFields", group: "seo" }),
    defineField({ name: "editorial", title: "发布控制与翻译复核状态", type: "editorialControl", group: "shared" }),
  ],
  preview: {
    select: {
      zh: "adminLabelZh",
      title: "title.en",
      type: "projectType",
      country: "country.en",
      capacity: "capacityScale",
      media: "coverImage",
    },
    prepare({ zh, title, type, country, capacity, media }) {
      const typeMap: Record<string, string> = {
        turnkey: "工厂化交钥匙",
        "production-line": "自动化产线",
        equipment: "单机交付",
      };
      return {
        title: formatAdminTitle(zh, title, "未命名案例"),
        subtitle: [type ? typeMap[type] || type : "", country, capacity].filter(Boolean).join(" · ") || "Project Case",
        media,
      };
    },
  },
});

export const articleCategory = defineType({
  name: "articleCategory",
  title: "文章分类 (Article Categories)",
  type: "document",
  fields: [
    adminLabelField(),
    defineField({
      name: "slug",
      title: "分类标识 (Slug)",
      type: "slug",
      options: { source: "name.en" },
      validation: (R) => R.required(),
    }),
    defineField({ name: "order", title: "排序权重", type: "number", initialValue: 10 }),
    defineField({ name: "name", title: "分类名称 (5 语种)", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "description", title: "分类说明 (5 语种)", type: "localizedText" }),
  ],
  preview: {
    select: { zh: "adminLabelZh", en: "name.en", slug: "slug.current" },
    prepare({ zh, en, slug }) {
      return {
        title: formatAdminTitle(zh, en, "未命名分类"),
        subtitle: slug || "",
      };
    },
  },
});

/**
 * Document-level multilingual Article:
 * Each language version is an independent document linked by translationGroupId,
 * enabling independent publishing schedules, clean long-form editing, and accurate hreflang mapping.
 */
export const article = defineType({
  name: "article",
  title: "行业文章 (Resource Articles)",
  type: "document",
  groups: [
    { name: "basic", title: "1. 基础信息", default: true },
    { name: "content", title: "2. 正文与结构化内容" },
    { name: "relations", title: "3. 关联产品与方案" },
    { name: "cta", title: "4. 转化询盘配置" },
    { name: "seo", title: "5. SEO 设置" },
  ],
  fields: [
    adminLabelField("basic"),
    defineField({
      name: "language",
      title: "文章语种 (Language)",
      type: "string",
      group: "basic",
      options: {
        list: CORE_LANG_FIELDS.map((l) => ({ title: l.title, value: l.name })),
      },
      initialValue: "en",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "translationGroupId",
      title: "多语种关联组 ID（同一篇文章的不同语种填相同值，用于自动生成 hreflang）",
      type: "string",
      group: "basic",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "title",
      title: "文章标题 (Article Title)",
      type: "string",
      group: "basic",
      validation: (R) => R.required(),
    }),
    defineField({
      name: "slug",
      title: "URL 路径标识 (Slug，仅小写字母、数字和连字符)",
      type: "slug",
      group: "basic",
      options: {
        source: "title",
        isUnique: () => true,
      },
      validation: (R) =>
        R.required().custom((val) => {
          const cur = val?.current;
          if (!cur) return "请填写 Slug";
          return /^[a-z0-9-]+$/.test(cur) ? true : "仅允许小写英文字母、数字和连字符 (-)";
        }),
    }),
    defineField({
      name: "category",
      title: "文章分类 (Category)",
      type: "reference",
      to: [{ type: "articleCategory" }],
      group: "basic",
    }),
    defineField({
      name: "summary",
      title: "简短摘要 (Short Excerpt，用于列表卡片与搜索预览)",
      type: "text",
      rows: 3,
      group: "basic",
    }),
    defineField({
      name: "coverImage",
      title: "文章主图 (Featured Image)",
      type: "mediaImage",
      group: "basic",
    }),
    defineField({
      name: "featuredImageAlt",
      title: "主图替代文本 (Featured Image Alt，留空自动使用图片自身 Alt 或标题)",
      type: "string",
      group: "basic",
    }),
    defineField({ name: "publishedAt", title: "发布日期 (Publication Date)", type: "datetime", group: "basic" }),
    defineField({ name: "updatedAt", title: "最后更新日期 (Last Updated Date，可选)", type: "datetime", group: "basic" }),
    defineField({
      name: "author",
      title: "作者 (Author，可选，请仅关联真实人员)",
      type: "reference",
      to: [{ type: "authorProfile" }],
      group: "basic",
    }),
    defineField({
      name: "technicalReviewer",
      title: "技术审核人 (Technical Reviewer，可选)",
      type: "reference",
      to: [{ type: "authorProfile" }],
      group: "basic",
    }),
    defineField({
      name: "featured",
      title: "精选置顶文章 (Featured Article)",
      type: "boolean",
      group: "basic",
      initialValue: false,
    }),
    defineField({
      name: "readingTimeMinutes",
      title: "预计阅读分钟数（可选，留空由系统根据正文字数自动计算）",
      type: "number",
      group: "basic",
    }),
    defineField({ name: "statusBadge", title: "兼容标签（可选）", type: "string", group: "basic" }),
    defineField({ name: "editorial", title: "发布控制与翻译复核状态", type: "editorialControl", group: "basic" }),

    // 2. 正文与结构化内容
    defineField({
      name: "executiveSummary",
      title: "核心摘要 / 要点速览 (Executive Summary，利于客户与 AI 搜索引擎快速抓取结论)",
      type: "text",
      rows: 4,
      group: "content",
    }),
    defineField({
      name: "keyTakeaways",
      title: "关键结论要点列表 (Key Takeaways，可选)",
      type: "array",
      group: "content",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "body",
      title: "文章正文 (Portable Text，支持 H2/H3、插图、数据对比表、提示框、视频、流程图、下载附件)",
      type: "array",
      group: "content",
      of: [
        {
          type: "block",
          styles: [
            { title: "正文 (Normal)", value: "normal" },
            { title: "二级标题 (H2)", value: "h2" },
            { title: "三级标题 (H3)", value: "h3" },
            { title: "引用 (Quote)", value: "blockquote" },
          ],
          lists: [
            { title: "无序列表", value: "bullet" },
            { title: "有序列表", value: "number" },
          ],
          marks: {
            decorators: [
              { title: "加粗", value: "strong" },
              { title: "斜体", value: "em" },
              { title: "代码/型号", value: "code" },
            ],
            annotations: [
              {
                name: "link",
                type: "object",
                title: "外部链接 (External Link)",
                fields: [
                  defineField({ name: "href", title: "链接地址 (URL)", type: "url", validation: (R) => R.required() }),
                  defineField({ name: "blank", title: "新窗口打开", type: "boolean", initialValue: true }),
                ],
              },
              {
                name: "internalLink",
                type: "object",
                title: "站内链接 (Internal Link)",
                fields: [
                  defineField({
                    name: "reference",
                    title: "指向站内页面（产品 / 方案 / 文章）",
                    type: "reference",
                    to: [{ type: "product" }, { type: "solution" }, { type: "article" }],
                    validation: (R) => R.required(),
                  }),
                ],
              },
            ],
          },
        },
        {
          type: "object",
          name: "articleImage",
          title: "正文插图 (Image with Caption)",
          fields: [
            defineField({ name: "image", title: "图片", type: "image", options: { hotspot: true }, validation: (R) => R.required() }),
            defineField({ name: "alt", title: "替代文本 (Alt Text)", type: "string", validation: (R) => R.required() }),
            defineField({ name: "caption", title: "图注说明 (Caption)", type: "string" }),
          ],
          preview: {
            select: { title: "caption", subtitle: "alt", media: "image" },
            prepare({ title, subtitle, media }) {
              return { title: title || subtitle || "正文插图", subtitle: "Image", media };
            },
          },
        },
        {
          type: "object",
          name: "articleTable",
          title: "技术参数表 / 对比表 (Technical / Comparison Table)",
          fields: [
            defineField({ name: "title", title: "表格标题（可选）", type: "string" }),
            defineField({
              name: "tableType",
              title: "表格类型",
              type: "string",
              options: {
                list: [
                  { title: "技术数据表 (Technical Data)", value: "technical" },
                  { title: "方案/设备对比表 (Comparison)", value: "comparison" },
                ],
              },
              initialValue: "technical",
            }),
            defineField({
              name: "headers",
              title: "表头列名称（按顺序添加）",
              type: "array",
              of: [{ type: "string" }],
              validation: (R) => R.required().min(2),
            }),
            defineField({
              name: "rows",
              title: "数据行",
              type: "array",
              of: [
                {
                  type: "object",
                  name: "tableRow",
                  fields: [
                    defineField({ name: "cells", title: "单元格值（与表头列一一对应）", type: "array", of: [{ type: "string" }] }),
                  ],
                  preview: {
                    select: { cells: "cells" },
                    prepare({ cells }) {
                      return { title: Array.isArray(cells) ? cells.join(" | ") : "Row" };
                    },
                  },
                },
              ],
            }),
            defineField({ name: "note", title: "表格底部备注（可选）", type: "string" }),
          ],
          preview: {
            select: { title: "title", type: "tableType" },
            prepare({ title, type }) {
              return { title: title || "数据表格", subtitle: type === "comparison" ? "对比表" : "技术数据表" };
            },
          },
        },
        {
          type: "object",
          name: "articleCallout",
          title: "重点提示框 (Callout Box)",
          fields: [
            defineField({
              name: "tone",
              title: "提示类型",
              type: "string",
              options: {
                list: [
                  { title: "工程建议 (Engineering Tip)", value: "tip" },
                  { title: "关键注意 (Important Note)", value: "note" },
                  { title: "避坑提醒 (Caution)", value: "warning" },
                ],
              },
              initialValue: "note",
            }),
            defineField({ name: "title", title: "提示标题", type: "string" }),
            defineField({ name: "text", title: "提示内容", type: "text", rows: 3, validation: (R) => R.required() }),
          ],
          preview: {
            select: { title: "title", subtitle: "text" },
            prepare({ title, subtitle }) {
              return { title: title || "重点提示框", subtitle: subtitle || "" };
            },
          },
        },
        {
          type: "object",
          name: "articleVideo",
          title: "嵌入视频 (Embedded Video)",
          fields: [
            defineField({ name: "title", title: "视频标题", type: "string" }),
            defineField({ name: "url", title: "视频链接（YouTube / Vimeo / 公开 MP4）", type: "url", validation: (R) => R.required() }),
            defineField({ name: "caption", title: "视频说明（可选）", type: "string" }),
          ],
          preview: {
            select: { title: "title", subtitle: "url" },
            prepare({ title, subtitle }) {
              return { title: title || "嵌入视频", subtitle: subtitle || "" };
            },
          },
        },
        {
          type: "object",
          name: "articleDiagram",
          title: "工艺流程图 (Process Diagram)",
          fields: [
            defineField({ name: "title", title: "流程图标题", type: "string" }),
            defineField({
              name: "steps",
              title: "流程步骤（按先后顺序填写，渲染为横向/响应式工艺流程图）",
              type: "array",
              of: [
                {
                  type: "object",
                  name: "diagramStep",
                  fields: [
                    defineField({ name: "label", title: "步骤名称", type: "string", validation: (R) => R.required() }),
                    defineField({ name: "detail", title: "简要说明（可选）", type: "string" }),
                  ],
                  preview: { select: { title: "label", subtitle: "detail" } },
                },
              ],
            }),
            defineField({ name: "image", title: "或上传示意图（可选）", type: "image", options: { hotspot: true } }),
            defineField({ name: "alt", title: "示意图替代文本", type: "string" }),
          ],
          preview: {
            select: { title: "title" },
            prepare({ title }) {
              return { title: title || "工艺流程图", subtitle: "Process Diagram" };
            },
          },
        },
        {
          type: "object",
          name: "articleDownload",
          title: "可下载技术资料 (Downloadable File)",
          fields: [
            defineField({ name: "title", title: "资料名称（如 Checklist PDF）", type: "string", validation: (R) => R.required() }),
            defineField({ name: "description", title: "资料简介（可选）", type: "string" }),
            defineField({ name: "file", title: "上传公开文件 (PDF / XLSX / DOCX)", type: "file", validation: (R) => R.required() }),
          ],
          preview: {
            select: { title: "title", subtitle: "description" },
            prepare({ title, subtitle }) {
              return { title: title || "下载附件", subtitle: subtitle || "Downloadable File" };
            },
          },
        },
      ],
    }),
    defineField({
      name: "outline",
      title: "历史大纲要点（草稿备忘，仅兼容旧大纲）",
      type: "array",
      group: "content",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "faqs",
      title: "文末问答区 (Article FAQ，自动生成结构化问答)",
      type: "array",
      group: "content",
      of: [
        {
          type: "object",
          name: "articleFaqItem",
          fields: [
            defineField({ name: "question", title: "问题", type: "string", validation: (R) => R.required() }),
            defineField({ name: "answer", title: "回答", type: "text", rows: 3, validation: (R) => R.required() }),
          ],
          preview: { select: { title: "question" } },
        },
      ],
    }),
    defineField({
      name: "references",
      title: "参考资料与来源 (References & Sources)",
      type: "array",
      group: "content",
      of: [
        {
          type: "object",
          name: "articleReference",
          fields: [
            defineField({ name: "title", title: "文献/来源名称", type: "string", validation: (R) => R.required() }),
            defineField({ name: "publisher", title: "发布机构 / 期刊（可选）", type: "string" }),
            defineField({ name: "url", title: "参考链接（可选）", type: "url" }),
          ],
          preview: { select: { title: "title", subtitle: "publisher" } },
        },
      ],
    }),

    // 3. 关联内容
    defineField({
      name: "relatedArticles",
      title: "关联延伸阅读文章 (Related Articles)",
      type: "array",
      group: "relations",
      of: [{ type: "reference", to: [{ type: "article" }] }],
    }),
    defineField({
      name: "relatedProducts",
      title: "关联推荐设备 (Related Products)",
      type: "array",
      group: "relations",
      of: [{ type: "reference", to: [{ type: "product" }] }],
    }),
    defineField({
      name: "relatedSolutions",
      title: "关联菌种方案 (Related Solutions)",
      type: "array",
      group: "relations",
      of: [{ type: "reference", to: [{ type: "solution" }] }],
    }),

    // 4. 转化询盘区
    defineField({
      name: "cta",
      title: "文末情景询盘模块 (Contextual Inquiry CTA)",
      type: "object",
      group: "cta",
      fields: [
        defineField({ name: "enabled", title: "显示文末询盘 CTA（默认开启）", type: "boolean", initialValue: true }),
        defineField({ name: "heading", title: "CTA 标题（留空使用默认标题）", type: "string" }),
        defineField({ name: "description", title: "CTA 说明文案（可选）", type: "text", rows: 2 }),
        defineField({ name: "buttonText", title: "按钮文字（留空使用默认）", type: "string" }),
        defineField({ name: "destination", title: "目标路径（默认 /contact/）", type: "string" }),
        defineField({ name: "prefillProduct", title: "自动预填设备名称（可选）", type: "string" }),
        defineField({ name: "prefillType", title: "自动预填询盘类型（如 Equipment / Turnkey）", type: "string" }),
      ],
    }),

    // 5. SEO 设置
    defineField({ name: "seoTitle", title: "SEO 标题（留空自动使用文章标题）", type: "string", group: "seo" }),
    defineField({ name: "seoDescription", title: "Meta 描述（留空自动使用文章摘要）", type: "text", rows: 3, group: "seo" }),
    defineField({ name: "ogImage", title: "社交分享图 (OG Image，留空自动使用文章主图)", type: "mediaImage", group: "seo" }),
    defineField({ name: "canonicalUrl", title: "自定义 Canonical URL（一般留空）", type: "url", group: "seo" }),
    defineField({ name: "noindex", title: "禁止搜索引擎收录 (noindex)", type: "boolean", group: "seo", initialValue: false }),
  ],
  preview: {
    select: {
      zh: "adminLabelZh",
      title: "title",
      lang: "language",
      catZh: "category.adminLabelZh",
      catEn: "category.name.en",
      media: "coverImage",
    },
    prepare({ zh, title, lang, catZh, catEn, media }) {
      const cat = catZh || catEn || "";
      return {
        title: formatAdminTitle(zh, title, "未命名文章"),
        subtitle: `[${String(lang || "en").toUpperCase()}]${cat ? ` · ${cat}` : ""}`,
        media,
      };
    },
  },
});

export const faq = defineType({
  name: "faq",
  title: "常见问题 (FAQ)",
  type: "document",
  fields: [
    adminLabelField(),
    defineField({
      name: "category",
      title: "问题分类（用于 /faqs/ 页面自动分组筛选）",
      type: "string",
      options: {
        list: [
          { title: "建厂规划与方案 (Farm Planning & Projects)", value: "planning" },
          { title: "设备选型与参数 (Equipment & Specifications)", value: "equipment" },
          { title: "发货、安装与培训 (Delivery, Installation & Training)", value: "delivery" },
          { title: "售后与质保支持 (After-Sales & Support)", value: "support" },
        ],
      },
      initialValue: "planning",
    }),
    defineField({ name: "order", title: "排序权重", type: "number", initialValue: 10 }),
    defineField({ name: "showOnHome", title: "在首页 FAQ 区展示（关闭后仅在 /faqs/ 页显示）", type: "boolean", initialValue: true }),
    defineField({ name: "question", title: "问题 (5 语种)", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "answer", title: "回答 (5 语种)", type: "localizedText", validation: (R) => R.required() }),
    defineField({
      name: "relatedProducts",
      title: "关联产品（可选）",
      type: "array",
      of: [{ type: "reference", to: [{ type: "product" }] }],
    }),
    defineField({
      name: "relatedSolutions",
      title: "关联方案（可选）",
      type: "array",
      of: [{ type: "reference", to: [{ type: "solution" }] }],
    }),
  ],
  preview: {
    select: { zh: "adminLabelZh", title: "question.en", order: "order" },
    prepare({ zh, title, order }) {
      return { title: formatAdminTitle(zh, title, "FAQ"), subtitle: `排序 #${order ?? 10}` };
    },
  },
});

export const resourceItem = defineType({
  name: "resourceItem",
  title: "技术资料与视频 (Resources)",
  type: "document",
  fields: [
    adminLabelField(),
    defineField({
      name: "slug",
      title: "资料标识 (Slug)",
      type: "slug",
      options: { source: "title.en" },
      validation: (R) => R.required(),
    }),
    defineField({
      name: "resourceType",
      title: "资料类型",
      type: "string",
      options: {
        list: [
          { title: "产品手册 (Brochure PDF)", value: "brochure" },
          { title: "技术参数单 (Technical Sheet)", value: "technical_sheet" },
          { title: "设备演示视频 (Video)", value: "video" },
        ],
      },
      initialValue: "brochure",
      validation: (R) => R.required(),
    }),
    defineField({ name: "title", title: "资料标题 (5 语种)", type: "localizedString", validation: (R) => R.required() }),
    defineField({ name: "summary", title: "资料说明 (5 语种)", type: "localizedText" }),
    defineField({ name: "file", title: "上传 PDF / 文档文件（仅限公开资料）", type: "file" }),
    defineField({ name: "videoUrl", title: "视频链接（如 YouTube 公开链接）", type: "url" }),
    defineField({ name: "thumbnail", title: "资料封面图", type: "mediaImage" }),
    defineField({
      name: "relatedProducts",
      title: "关联设备",
      type: "array",
      of: [{ type: "reference", to: [{ type: "product" }] }],
    }),
    defineField({
      name: "relatedSolutions",
      title: "关联菌种方案",
      type: "array",
      of: [{ type: "reference", to: [{ type: "solution" }] }],
    }),
  ],
  preview: {
    select: { zh: "adminLabelZh", title: "title.en", type: "resourceType", media: "thumbnail" },
    prepare({ zh, title, type, media }) {
      return { title: formatAdminTitle(zh, title, "未命名资料"), subtitle: type || "resource", media };
    },
  },
});
