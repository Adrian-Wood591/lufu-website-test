export type LangCode = "en" | "th" | "hi" | "vi" | "es";

export interface LangMeta {
  code: LangCode;
  label: string;
  shortLabel: string;
  dir: "ltr" | "rtl";
  hreflang: string;
  ogLocale: string;
  fontUrl: string;
  flagSvg: string;
}

const BASE_FONTS =
  "family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800";

export const ACTIVE_LANGS: LangMeta[] = [
  {
    code: "en",
    label: "English",
    shortLabel: "EN",
    dir: "ltr",
    hreflang: "en",
    ogLocale: "en_US",
    fontUrl: `https://fonts.googleapis.com/css2?${BASE_FONTS}&display=swap`,
    flagSvg:
      '<svg class="lang-flag" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#fff"/><path d="M0 0h24v1.8H0zm0 3.6h24v1.8H0zm0 3.6h24V9H0zm0 3.6h24v1.8H0zm0 3.6h24V16H0z" fill="#b22234"/><rect width="10.5" height="9" fill="#3c3b6e"/><g fill="#fff"><circle cx="2.2" cy="2" r=".7"/><circle cx="5.2" cy="2" r=".7"/><circle cx="8.2" cy="2" r=".7"/><circle cx="3.7" cy="4.5" r=".7"/><circle cx="6.7" cy="4.5" r=".7"/><circle cx="2.2" cy="7" r=".7"/><circle cx="5.2" cy="7" r=".7"/><circle cx="8.2" cy="7" r=".7"/></g></svg>',
  },
  {
    code: "th",
    label: "ภาษาไทย",
    shortLabel: "TH",
    dir: "ltr",
    hreflang: "th",
    ogLocale: "th_TH",
    fontUrl: `https://fonts.googleapis.com/css2?${BASE_FONTS}&family=Noto+Sans+Thai:wght@400;500;600;700&display=swap`,
    flagSvg:
      '<svg class="lang-flag" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#a51931"/><rect y="2.6" width="24" height="10.8" fill="#fff"/><rect y="5.2" width="24" height="5.6" fill="#2d2a4a"/></svg>',
  },
  {
    code: "hi",
    label: "हिन्दी",
    shortLabel: "HI",
    dir: "ltr",
    hreflang: "hi",
    ogLocale: "hi_IN",
    fontUrl: `https://fonts.googleapis.com/css2?${BASE_FONTS}&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap`,
    flagSvg:
      '<svg class="lang-flag" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="5.4" fill="#ff9933"/><rect y="5.3" width="24" height="5.4" fill="#fff"/><rect y="10.6" width="24" height="5.4" fill="#138808"/><circle cx="12" cy="8" r="2" fill="none" stroke="#000080" stroke-width=".9"/><circle cx="12" cy="8" r=".5" fill="#000080"/></svg>',
  },
  {
    code: "vi",
    label: "Tiếng Việt",
    shortLabel: "VI",
    dir: "ltr",
    hreflang: "vi",
    ogLocale: "vi_VN",
    fontUrl: `https://fonts.googleapis.com/css2?${BASE_FONTS}&display=swap`,
    flagSvg:
      '<svg class="lang-flag" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#da251d"/><polygon points="12,3.4 13.3,7.3 17.4,7.3 14.1,9.7 15.3,13.6 12,11.2 8.7,13.6 9.9,9.7 6.6,7.3 10.7,7.3" fill="#ff0"/></svg>',
  },
  {
    code: "es",
    label: "Español",
    shortLabel: "ES",
    dir: "ltr",
    hreflang: "es",
    ogLocale: "es_ES",
    fontUrl: `https://fonts.googleapis.com/css2?${BASE_FONTS}&display=swap`,
    flagSvg:
      '<svg class="lang-flag" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#aa151b"/><rect y="4" width="24" height="8" fill="#f1bf00"/><rect x="5" y="6.2" width="2.6" height="3.6" rx=".6" fill="#aa151b"/></svg>',
  },
];

export const NON_DEFAULT_LANGS: Exclude<LangCode, "en">[] = ["th", "hi", "vi", "es"];

export function getLangMeta(lang: LangCode): LangMeta {
  return ACTIVE_LANGS.find((l) => l.code === lang) || ACTIVE_LANGS[0];
}

export function localePath(lang: LangCode, routePath: string): string {
  const clean = routePath.startsWith("/") ? routePath : `/${routePath}`;
  const withSlash = clean.endsWith("/") ? clean : `${clean}/`;
  return lang === "en" ? withSlash : `/${lang}${withSlash}`;
}

export function pickLocalized<T extends Record<string, string | undefined>>(
  obj: T | undefined,
  lang: LangCode,
  fallback = ""
): string {
  if (!obj) return fallback;
  return obj[lang] || obj.en || fallback;
}
