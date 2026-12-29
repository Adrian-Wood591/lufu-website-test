import { defineField } from "sanity";

/**
 * Reusable Chinese admin-only label field.
 * Never exposed to the public website; strictly helps non-English administrators
 * recognize items in Sanity Studio lists and reference pickers.
 */
export function adminLabelField(group?: string) {
  return defineField({
    name: "adminLabelZh",
    title: "后台中文辅助名（仅后台识别，不会展示在官网）",
    description: "填写中文名称，方便在后台列表和下拉选择框里一眼识别，前台官网不会显示此字段。",
    type: "string",
    ...(group ? { group } : {}),
  });
}

/** Combine Chinese admin label and English title cleanly in Studio list previews. */
export function formatAdminTitle(zh?: string, en?: string, fallback = "未命名") {
  const cleanZh = (zh || "").trim();
  const cleanEn = (en || "").trim();
  if (cleanZh && cleanEn) return `${cleanZh} · ${cleanEn}`;
  return cleanZh || cleanEn || fallback;
}
