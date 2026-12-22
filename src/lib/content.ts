import type { LangCode } from "./i18n";
import type { ArticleItem, FaqItem, LocaleBundle, ProductItem, SiteSettingsData, SolutionItem } from "./types";
import { EN } from "./locales/en";
import { TH } from "./locales/th";
import { HI } from "./locales/hi";
import { VI } from "./locales/vi";
import { ES } from "./locales/es";

export type { ArticleItem, FaqItem, LocaleBundle, ProductItem, SiteSettingsData, SolutionItem };

export const LOCALES: Record<LangCode, LocaleBundle> = {
  en: EN,
  th: TH,
  hi: HI,
  vi: VI,
  es: ES,
};

export const LOCAL_SITE_SETTINGS: Record<LangCode, SiteSettingsData> = {
  en: EN.settings,
  th: TH.settings,
  hi: HI.settings,
  vi: VI.settings,
  es: ES.settings,
};

export const LOCAL_PRODUCTS: Record<LangCode, ProductItem[]> = {
  en: EN.products,
  th: TH.products,
  hi: HI.products,
  vi: VI.products,
  es: ES.products,
};

export const LOCAL_SOLUTIONS: Record<LangCode, SolutionItem[]> = {
  en: EN.solutions,
  th: TH.solutions,
  hi: HI.solutions,
  vi: VI.solutions,
  es: ES.solutions,
};

export const LOCAL_ARTICLES: Record<LangCode, ArticleItem[]> = {
  en: EN.articles,
  th: TH.articles,
  hi: HI.articles,
  vi: VI.articles,
  es: ES.articles,
};

export const LOCAL_FAQS: Record<LangCode, FaqItem[]> = {
  en: EN.faqs,
  th: TH.faqs,
  hi: HI.faqs,
  vi: VI.faqs,
  es: ES.faqs,
};
