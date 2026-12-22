import { defineType, defineField } from "sanity";
import { ALL_LANG_FIELDS } from "./localized";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "站点全局设置 (Site Settings)",
  type: "document",
  fields: [
    defineField({
      name: "brandName",
      title: "品牌名称",
      type: "string",
      initialValue: "LUFU",
    }),
    defineField({
      name: "enabledLanguages",
      title: "已启用上线语种 (勾选即在官网启用)",
      description: "首批默认开启 EN / TH / HI / VI / ES，其余语种翻译完成后勾选即可一键上线。",
      type: "array",
      of: [{ type: "string" }],
      options: {
        list: ALL_LANG_FIELDS.map((l) => ({ title: l.title, value: l.name })),
      },
      initialValue: ["en", "th", "hi", "vi", "es"],
    }),
    defineField({ name: "businessEmail", title: "业务联系邮箱", type: "string" }),
    defineField({ name: "whatsappNumber", title: "WhatsApp / 联系电话", type: "string" }),
    defineField({ name: "companyAddress", title: "公司/工厂地址", type: "string" }),
    defineField({ name: "workingHours", title: "工作时间", type: "string" }),
    defineField({ name: "companyIntro", title: "公司简介", type: "localizedText" }),
    defineField({ name: "ga4MeasurementId", title: "Google Analytics 4 ID (可选)", type: "string" }),
  ],
});
