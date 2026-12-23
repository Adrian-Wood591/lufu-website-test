import { defineType } from "sanity";

export const CORE_LANG_FIELDS = [
  { name: "en", title: "English (EN - 默认)" },
  { name: "th", title: "ภาษาไทย (TH - 泰语)" },
  { name: "hi", title: "हिन्दी (HI - 印地语)" },
  { name: "vi", title: "Tiếng Việt (VI - 越南语)" },
  { name: "es", title: "Español (ES - 西班牙语)" },
];

export const FUTURE_LANG_FIELDS = [
  { name: "zh", title: "简体中文 (ZH - 预留)" },
  { name: "id", title: "Bahasa Indonesia (ID - 预留)" },
  { name: "pt", title: "Português (PT - 预留)" },
  { name: "ru", title: "Русский (RU - 预留)" },
  { name: "fr", title: "Français (FR - 预留)" },
  { name: "de", title: "Deutsch (DE - 预留)" },
  { name: "ar", title: "العربية (AR - 预留)" },
  { name: "ja", title: "日本語 (JA - 预留)" },
  { name: "ko", title: "한국어 (KO - 预留)" },
];

export const ALL_LANG_FIELDS = [...CORE_LANG_FIELDS, ...FUTURE_LANG_FIELDS];

const extraFieldset = [
  {
    name: "futureLanguages",
    title: "更多预留语种（二期开启，当前无需填写）",
    options: { collapsible: true, collapsed: true },
  },
];

export const localizedString = defineType({
  name: "localizedString",
  title: "多语种单行文本",
  type: "object",
  fieldsets: extraFieldset,
  fields: [
    ...CORE_LANG_FIELDS.map((l) => ({
      name: l.name,
      title: l.title,
      type: "string",
    })),
    ...FUTURE_LANG_FIELDS.map((l) => ({
      name: l.name,
      title: l.title,
      type: "string",
      fieldset: "futureLanguages",
    })),
  ],
});

export const localizedText = defineType({
  name: "localizedText",
  title: "多语种段落文本",
  type: "object",
  fieldsets: extraFieldset,
  fields: [
    ...CORE_LANG_FIELDS.map((l) => ({
      name: l.name,
      title: l.title,
      type: "text",
      rows: 3,
    })),
    ...FUTURE_LANG_FIELDS.map((l) => ({
      name: l.name,
      title: l.title,
      type: "text",
      rows: 3,
      fieldset: "futureLanguages",
    })),
  ],
});
