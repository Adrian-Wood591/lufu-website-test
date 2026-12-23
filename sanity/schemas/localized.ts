import { defineType } from "sanity";

export const CORE_LANG_CODES = ["en", "th", "hi", "vi", "es"] as const;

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

/**
 * Non-blocking translation completeness warning:
 * Alerts editors if any of the 5 active launch languages is missing,
 * without blocking work-in-progress saves or forcing fabricated translations.
 */
function checkCoreTranslationCompleteness(value: Record<string, unknown> | undefined) {
  if (!value) return true;
  const filled = CORE_LANG_CODES.filter((code) => typeof value[code] === "string" && String(value[code]).trim().length > 0);
  if (filled.length === 0) return true;
  const missing = CORE_LANG_CODES.filter((code) => !filled.includes(code));
  if (missing.length > 0) {
    return `翻译完整性提示：尚缺 ${missing.map((c) => c.toUpperCase()).join(" / ")} 语种（切勿虚构翻译，未完成前官网将自动回退英文）`;
  }
  return true;
}

export const localizedString = defineType({
  name: "localizedString",
  title: "多语种单行文本",
  type: "object",
  fieldsets: extraFieldset,
  validation: (Rule) => Rule.custom(checkCoreTranslationCompleteness).warning(),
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
  validation: (Rule) => Rule.custom(checkCoreTranslationCompleteness).warning(),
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
