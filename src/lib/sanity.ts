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

// useCdn: false ensures webhook-triggered static builds always fetch the latest published content immediately.
export const sanityClient = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: false,
      perspective: "published",
      token,
    })
  : null;

// Per-build in-memory cache so building 121 static pages only queries Sanity once per content type.
const queryCache = new Map<string, Promise<any>>();

function fetchCached<T>(key: string, groq: string): Promise<T | null> {
  if (!sanityClient) return Promise.resolve(null);
  if (!queryCache.has(key)) {
    queryCache.set(
      key,
      sanityClient.fetch<T>(groq).catch(() => null)
    );
  }
  return queryCache.get(key)!;
}

export async function getSiteSettings(lang: LangCode): Promise<SiteSettingsData> {
  const local = LOCAL_SITE_SETTINGS[lang];
  const doc = await fetchCached<any>(
    "siteSettings",
    `*[_type == "siteSettings" && !(_id in path("drafts.**"))][0]`
  );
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
}

export async function getProducts(lang: LangCode): Promise<ProductItem[]> {
  const local = LOCAL_PRODUCTS[lang];
  const docs = await fetchCached<any[]>(
    "products",
    `*[_type == "product" && !(_id in path("drafts.**"))] | order(order asc) {
      ...,
      "imageUrl": mainImage.asset->url,
      "imageAlt": mainImage.alt
    }`
  );
  if (!Array.isArray(docs) || docs.length === 0) return local;

  const bySlug = new Map<string, any>();
  for (const d of docs) {
    const slug = d?.slug?.current;
    if (slug) bySlug.set(slug, d);
  }

  // Merge by slug so Phase 1 single-product pilot overrides ONLY that product while keeping others intact.
  const merged: ProductItem[] = local.map((item) => {
    const d = bySlug.get(item.slug);
    if (!d) return item;
    const keyFunctions =
      Array.isArray(d.keyFunctions) && d.keyFunctions.length > 0
        ? d.keyFunctions
            .map((fn: any, i: number) => pickLocalized(fn, lang, item.keyFunctions[i] || ""))
            .filter(Boolean)
        : item.keyFunctions;

    return {
      ...item,
      code: d.code || item.code,
      stage: pickLocalized(d.stage, lang, item.stage),
      modelLabel: d.model || item.modelLabel,
      name: pickLocalized(d.name, lang, item.name),
      summary: pickLocalized(d.summary, lang, item.summary),
      application: pickLocalized(d.application, lang, item.application),
      input: pickLocalized(d.input, lang, item.input),
      output: pickLocalized(d.output, lang, item.output),
      keyFunctions: keyFunctions.length > 0 ? keyFunctions : item.keyFunctions,
      capacity: d.capacity || item.capacity,
      power: d.power || item.power,
      dimensions: d.dimensions || item.dimensions,
      imageUrl: d.imageUrl || item.imageUrl,
      imageAlt: d.imageAlt ? pickLocalized(d.imageAlt, lang, item.name) : item.imageAlt,
      seoTitle: pickLocalized(d.seoTitle, lang, item.seoTitle),
      seoDesc: pickLocalized(d.seoDescription, lang, item.seoDesc),
    };
  });

  // Also include any brand-new products created in Sanity that do not exist in local fallback
  const localSlugs = new Set(local.map((i) => i.slug));
  for (const d of docs) {
    const slug = d?.slug?.current;
    if (!slug || localSlugs.has(slug)) continue;
    const name = pickLocalized(d.name, lang, slug);
    merged.push({
      slug,
      code: d.code || "EQ",
      svgKey: "bagging",
      stage: pickLocalized(d.stage, lang, ""),
      modelLabel: d.model || "To be confirmed",
      name,
      summary: pickLocalized(d.summary, lang, ""),
      application: pickLocalized(d.application, lang, ""),
      input: pickLocalized(d.input, lang, ""),
      output: pickLocalized(d.output, lang, ""),
      keyFunctions: Array.isArray(d.keyFunctions)
        ? d.keyFunctions.map((fn: any) => pickLocalized(fn, lang, "")).filter(Boolean)
        : [],
      capacity: d.capacity || "To be confirmed",
      power: d.power || "To be confirmed",
      dimensions: d.dimensions || "To be confirmed",
      imageUrl: d.imageUrl || undefined,
      imageAlt: d.imageAlt ? pickLocalized(d.imageAlt, lang, name) : undefined,
      seoTitle: pickLocalized(d.seoTitle, lang, `${name} | LUFU`),
      seoDesc: pickLocalized(d.seoDescription, lang, pickLocalized(d.summary, lang, "")),
    });
  }

  return merged;
}

export async function getSolutions(lang: LangCode): Promise<SolutionItem[]> {
  const local = LOCAL_SOLUTIONS[lang];
  const docs = await fetchCached<any[]>(
    "solutions",
    `*[_type == "solution" && !(_id in path("drafts.**"))] | order(order asc)`
  );
  if (!Array.isArray(docs) || docs.length === 0) return local;

  const bySlug = new Map<string, any>();
  for (const d of docs) {
    const slug = d?.slug?.current;
    if (slug) bySlug.set(slug, d);
  }

  return local.map((item) => {
    const d = bySlug.get(item.slug);
    if (!d) return item;
    return {
      ...item,
      name: pickLocalized(d.name, lang, item.name),
      latin: d.latinName || item.latin,
      summary: pickLocalized(d.summary, lang, item.summary),
      method: pickLocalized(d.cultivationMethod, lang, item.method),
      steps:
        Array.isArray(d.processSteps) && d.processSteps.length > 0
          ? d.processSteps.map((s: any) => pickLocalized(s, lang, "")).filter(Boolean)
          : item.steps,
      seoTitle: pickLocalized(d.seoTitle, lang, item.seoTitle),
      seoDesc: pickLocalized(d.seoDescription, lang, item.seoDesc),
    };
  });
}

export async function getArticles(lang: LangCode): Promise<ArticleItem[]> {
  const local = LOCAL_ARTICLES[lang];
  const docs = await fetchCached<any[]>(
    "articles",
    `*[_type == "article" && !(_id in path("drafts.**"))] | order(publishedAt desc)`
  );
  if (!Array.isArray(docs) || docs.length === 0) return local;

  const bySlug = new Map<string, any>();
  for (const d of docs) {
    const slug = d?.slug?.current;
    if (slug) bySlug.set(slug, d);
  }

  return local.map((item) => {
    const d = bySlug.get(item.slug);
    if (!d) return item;
    return {
      ...item,
      category: pickLocalized(d.category, lang, item.category),
      title: pickLocalized(d.title, lang, item.title),
      summary: pickLocalized(d.summary, lang, item.summary),
      badge: pickLocalized(d.statusBadge, lang, item.badge),
      outline:
        Array.isArray(d.outline) && d.outline.length > 0
          ? d.outline.map((o: any) => pickLocalized(o, lang, "")).filter(Boolean)
          : item.outline,
      seoTitle: pickLocalized(d.seoTitle, lang, item.seoTitle),
      seoDesc: pickLocalized(d.seoDescription, lang, item.seoDesc),
    };
  });
}

export async function getFaqs(lang: LangCode): Promise<FaqItem[]> {
  const local = LOCAL_FAQS[lang];
  const docs = await fetchCached<any[]>(
    "faqs",
    `*[_type == "faq" && !(_id in path("drafts.**"))] | order(order asc)`
  );
  if (!Array.isArray(docs) || docs.length === 0) return local;
  return docs.map((d: any, idx: number) => ({
    q: pickLocalized(d.question, lang, local[idx]?.q || ""),
    a: pickLocalized(d.answer, lang, local[idx]?.a || ""),
  }));
}
