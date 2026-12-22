import { defineType } from "sanity";

export const ALL_LANG_FIELDS = [
  { name: "en", title: "English (EN - 默认)" },
  { name: "th", title: "ภาษาไทย (TH - 泰语)" },
  { name: "hi", title: "हिन्दी (HI - 印地语)" },
  { name: "vi", title: "Tiếng Việt (VI - 越南语)" },
  { name: "es", title: "Español (ES - 西班牙语)" },
  { name: "zh", title: "简体中文 (ZH - 可选开启)" },
  { name: "id", title: "Bahasa Indonesia (ID - 可选开启)" },
  { name: "pt", title: "Português (PT - 可选开启)" },
  { name: "ru", title: "Русский (RU - 可选开启)" },
  { name: "fr", title: "Français (FR - 可选开启)" },
  { name: "de", title: "Deutsch (DE - 可选开启)" },
  { name: "ar", title: "العربية (AR - 可选开启)" },
  { name: "ja", title: "日本語 (JA - 可选开启)" },
  { name: "ko", title: "한국어 (KO - 可选开启)" },
];

export const localizedString = defineType({
  name: "localizedString",
  title: "多语种单行文本",
  type: "object",
  fields: ALL_LANG_FIELDS.map((l) => ({
    name: l.name,
    title: l.title,
    type: "string",
  })),
});

export const localizedText = defineType({
  name: "localizedText",
  title: "多语种段落文本",
  type: "object",
  fields: ALL_LANG_FIELDS.map((l) => ({
    name: l.name,
    title: l.title,
    type: "text",
    rows: 3,
  })),
});
