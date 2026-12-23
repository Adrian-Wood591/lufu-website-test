import { defineType, defineField } from "sanity";
import { ALL_LANG_FIELDS } from "./localized";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "全局设置 (Global Settings)",
  type: "document",
  groups: [
    { name: "company", title: "企业公开信息", default: true },
    { name: "navigation", title: "导航与页脚" },
    { name: "languages", title: "多语种与统计" },
    { name: "seo", title: "默认 SEO" },
  ],
  fields: [
    defineField({
      name: "brandName",
      title: "品牌名称",
      type: "string",
      group: "company",
      initialValue: "LUFU",
    }),
    defineField({ name: "tagline", title: "品牌标语 (5 语种)", type: "localizedString", group: "company" }),
    defineField({ name: "businessEmail", title: "公开业务联系邮箱（仅填对外公开邮箱）", type: "string", group: "company" }),
    defineField({ name: "whatsappNumber", title: "公开 WhatsApp / 联系电话", type: "string", group: "company" }),
    defineField({ name: "companyAddress", title: "公开公司 / 工厂地址", type: "string", group: "company" }),
    defineField({ name: "workingHours", title: "工作时间说明", type: "string", group: "company" }),
    defineField({ name: "companyIntro", title: "页脚与关于区简介 (5 语种)", type: "localizedText", group: "company" }),
    defineField({
      name: "socialAccounts",
      title: "企业社交媒体账号（预留，申请好后填入对应企业主页完整链接即可生效）",
      type: "object",
      group: "company",
      fields: [
        defineField({ name: "facebook", title: "Facebook 企业主页链接", type: "url", description: "示例：https://www.facebook.com/your-company" }),
        defineField({ name: "youtube", title: "YouTube 企业频道链接", type: "url", description: "示例：https://www.youtube.com/@your-company" }),
        defineField({ name: "instagram", title: "Instagram 企业账号链接", type: "url", description: "示例：https://www.instagram.com/your-company" }),
        defineField({ name: "linkedin", title: "LinkedIn 公司主页链接", type: "url", description: "示例：https://www.linkedin.com/company/your-company" }),
        defineField({ name: "tiktok", title: "TikTok 企业账号链接", type: "url", description: "示例：https://www.tiktok.com/@your-company" }),
      ],
    }),
    defineField({
      name: "socialLinks",
      title: "其他补充社交媒体链接（可选）",
      type: "array",
      group: "company",
      of: [{ type: "socialLink" }],
    }),

    // 导航与页脚
    defineField({
      name: "navigationItems",
      title: "顶部导航菜单配置（留空使用官网默认导航）",
      type: "array",
      group: "navigation",
      of: [{ type: "navItem" }],
    }),
    defineField({
      name: "footerCopyright",
      title: "页脚版权文字 (5 语种)",
      type: "localizedString",
      group: "navigation",
    }),

    // 多语种与统计
    defineField({
      name: "enabledLanguages",
      title: "已启用上线语种（首批默认 EN / TH / HI / VI / ES）",
      description: "其余语种翻译完成后勾选即可扩展上线；严禁未翻译直接开启。",
      type: "array",
      group: "languages",
      of: [{ type: "string" }],
      options: {
        list: ALL_LANG_FIELDS.map((l) => ({ title: l.title, value: l.name })),
      },
      initialValue: ["en", "th", "hi", "vi", "es"],
    }),
    defineField({
      name: "ga4MeasurementId",
      title: "Google Analytics 4 ID（如 G-XXXXXXXXXX，可选）",
      type: "string",
      group: "languages",
    }),

    // 默认 SEO
    defineField({
      name: "defaultSeo",
      title: "全站默认 SEO 与社交分享图",
      type: "seoFields",
      group: "seo",
    }),
  ],
  preview: {
    prepare() {
      return { title: "LUFU Global Settings (全局设置)" };
    },
  },
});
