import { createClient } from "@sanity/client";
import type { LangCode } from "./i18n";
import { pickLocalized } from "./i18n";
import {
  LOCAL_ARTICLES,
  LOCAL_FAQS,
  LOCAL_PRODUCTS,
  LOCAL_SITE_SETTINGS,
  LOCAL_SOLUTIONS,
  type ArticleItem,
  type FaqItem,
  type ProductItem,
  type SiteSettingsData,
  type SolutionItem,
} from "./content";

const projectId = import.meta.env.SANITY_PROJECT_ID || process.env.SANITY_PROJECT_ID || "";
const dataset = import.meta.env.SANITY_DATASET || process.env.SANITY_DATASET || "production";
const apiVersion = import.meta.env.SANITY_API_VERSION || process.env.SANITY_API_VERSION || "2025-01-01";
const token = import.meta.env.SANITY_READ_TOKEN || process.env.SANITY_READ_TOKEN || undefined;

export const isSanityConfigured = Boolean(projectId && projectId !== "your-project-id");

export const sanityClient = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: true,
      token,
    })
  : null;

export async function getSiteSettings(lang: LangCode): Promise<SiteSettingsData> {
  const local = LOCAL_SITE_SETTINGS[lang];
  if (!sanityClient) return local;
  try {
    const doc = await sanityClient.fetch(`*[_type == "siteSettings"][0]`);
    if (!doc) return local;
    return {
      ...local,
      businessEmail: doc.businessEmail || local.businessEmail,
      whatsappNumber: doc.whatsappNumber || local.whatsappNumber,
      companyAddress: doc.companyAddress || local.companyAddress,
      workingHours: doc.workingHours || local.workingHours,
      companyIntro: pickLocalized(doc.companyIntro, lang, local.companyIntro),
      ga4MeasurementId: doc.ga4MeasurementId || local.ga4MeasurementId,
    };
  } catch {
    return local;
  }
}

export async function getProducts(lang: LangCode): Promise<ProductItem[]> {
  const local = LOCAL_PRODUCTS[lang];
  if (!sanityClient) return local;
  try {
    const docs = await sanityClient.fetch(`*[_type == "product"] | order(order asc)`);
    if (!Array.isArray(docs) || docs.length === 0) return local;
    return docs.map((d: any, idx: number) => ({
      slug: d.slug?.current || `product-${idx + 1}`,
      code: d.code || `EQ-0${idx + 1}`,
      svgKey: idx === 0 ? "bagging" : idx === 1 ? "ringcap" : "packaging",
      stage: pickLocalized(d.stage, lang, local[idx]?.stage || ""),
      modelLabel: d.model || local[idx]?.modelLabel || "To be confirmed",
      name: pickLocalized(d.name, lang, local[idx]?.name || ""),
      summary: pickLocalized(d.summary, lang, local[idx]?.summary || ""),
      application: pickLocalized(d.application, lang, local[idx]?.application || ""),
      input: pickLocalized(d.input, lang, local[idx]?.input || ""),
      output: pickLocalized(d.output, lang, local[idx]?.output || ""),
      keyFunctions: local[idx]?.keyFunctions || [],
      capacity: d.capacity || local[idx]?.capacity || "To be confirmed",
      power: d.power || local[idx]?.power || "To be confirmed",
      dimensions: d.dimensions || local[idx]?.dimensions || "To be confirmed",
      seoTitle: pickLocalized(d.seoTitle, lang, local[idx]?.seoTitle || ""),
      seoDesc: pickLocalized(d.seoDescription, lang, local[idx]?.seoDesc || ""),
    }));
  } catch {
    return local;
  }
}

export async function getSolutions(lang: LangCode): Promise<SolutionItem[]> {
  const local = LOCAL_SOLUTIONS[lang];
  if (!sanityClient) return local;
  try {
    const docs = await sanityClient.fetch(`*[_type == "solution"] | order(order asc)`);
    if (!Array.isArray(docs) || docs.length === 0) return local;
    return docs.map((d: any, idx: number) => ({
      slug: d.slug?.current || local[idx]?.slug || `solution-${idx + 1}`,
      svgKey: local[idx]?.svgKey || "other",
      name: pickLocalized(d.name, lang, local[idx]?.name || ""),
      latin: d.latinName || local[idx]?.latin || "",
      summary: pickLocalized(d.summary, lang, local[idx]?.summary || ""),
      method: pickLocalized(d.cultivationMethod, lang, local[idx]?.method || ""),
      steps: Array.isArray(d.processSteps) && d.processSteps.length
        ? d.processSteps.map((s: any) => pickLocalized(s, lang, ""))
        : local[idx]?.steps || [],
      seoTitle: pickLocalized(d.seoTitle, lang, local[idx]?.seoTitle || ""),
      seoDesc: pickLocalized(d.seoDescription, lang, local[idx]?.seoDesc || ""),
      isWide: Boolean(local[idx]?.isWide),
    }));
  } catch {
    return local;
  }
}

export async function getArticles(lang: LangCode): Promise<ArticleItem[]> {
  const local = LOCAL_ARTICLES[lang];
  if (!sanityClient) return local;
  try {
    const docs = await sanityClient.fetch(`*[_type == "article"] | order(publishedAt desc)`);
    if (!Array.isArray(docs) || docs.length === 0) return local;
    return docs.map((d: any, idx: number) => ({
      slug: d.slug?.current || local[idx]?.slug || `article-${idx + 1}`,
      category: pickLocalized(d.category, lang, local[idx]?.category || ""),
      title: pickLocalized(d.title, lang, local[idx]?.title || ""),
      summary: pickLocalized(d.summary, lang, local[idx]?.summary || ""),
      badge: pickLocalized(d.statusBadge, lang, local[idx]?.badge || ""),
      outline: Array.isArray(d.outline) && d.outline.length
        ? d.outline.map((o: any) => pickLocalized(o, lang, ""))
        : local[idx]?.outline || [],
      seoTitle: pickLocalized(d.seoTitle, lang, local[idx]?.seoTitle || ""),
      seoDesc: pickLocalized(d.seoDescription, lang, local[idx]?.seoDesc || ""),
    }));
  } catch {
    return local;
  }
}

export async function getFaqs(lang: LangCode): Promise<FaqItem[]> {
  const local = LOCAL_FAQS[lang];
  if (!sanityClient) return local;
  try {
    const docs = await sanityClient.fetch(`*[_type == "faq"] | order(order asc)`);
    if (!Array.isArray(docs) || docs.length === 0) return local;
    return docs.map((d: any, idx: number) => ({
      q: pickLocalized(d.question, lang, local[idx]?.q || ""),
      a: pickLocalized(d.answer, lang, local[idx]?.a || ""),
    }));
  } catch {
    return local;
  }
}
