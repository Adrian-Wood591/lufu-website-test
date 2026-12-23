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
  type ProjectCaseItem,
  type SiteSettingsData,
  type SolutionItem,
  type TechnicalSpecItem,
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

// Per-build in-memory cache so building 121+ static pages only queries Sanity once per content type.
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

function mapSpecs(rawSpecs: any, lang: LangCode): TechnicalSpecItem[] {
  if (!Array.isArray(rawSpecs)) return [];
  return rawSpecs
    .filter((s: any) => s && s.value)
    .map((s: any) => ({
      specKey: String(s.specKey || ""),
      group: String(s.group || "other"),
      label: pickLocalized(s.label, lang, s.specKey || "Spec"),
      value: String(s.value),
      unit: s.unit ? String(s.unit) : undefined,
      highlight: Boolean(s.highlight),
    }));
}

function portableTextToParagraphs(blocks: any): string[] {
  if (!Array.isArray(blocks)) return [];
  return blocks
    .filter((b: any) => b && b._type === "block" && Array.isArray(b.children))
    .map((b: any) => b.children.map((c: any) => String(c.text || "")).join("").trim())
    .filter(Boolean);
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
    brandName: doc.brandName || local.brandName,
    tagline: pickLocalized(doc.tagline, lang, local.tagline),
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
      "imageAlt": mainImage.alt,
      "galleryUrls": gallery[]{ "url": asset->url, "alt": alt },
      "relatedSolutionsRef": relatedSolutions[]->{ "slug": slug.current, name }
    }`
  );
  if (!Array.isArray(docs) || docs.length === 0) return local;

  const bySlug = new Map<string, any>();
  for (const d of docs) {
    const slug = d?.slug?.current;
    if (slug) bySlug.set(slug, d);
  }

  const mapDocToProduct = (d: any, fallback?: ProductItem): ProductItem => {
    const slug = d?.slug?.current || fallback?.slug || "product";
    const name = pickLocalized(d.name, lang, fallback?.name || slug);
    const keyFunctions =
      Array.isArray(d.keyFunctions) && d.keyFunctions.length > 0
        ? d.keyFunctions
            .map((fn: any, i: number) => pickLocalized(fn, lang, fallback?.keyFunctions[i] || ""))
            .filter(Boolean)
        : fallback?.keyFunctions || [];

    const specs = mapSpecs(d.specs, lang);
    const gallery = Array.isArray(d.galleryUrls)
      ? d.galleryUrls
          .filter((g: any) => g && g.url)
          .map((g: any) => ({ url: g.url, alt: pickLocalized(g.alt, lang, name) }))
      : undefined;

    const relatedSolutions = Array.isArray(d.relatedSolutionsRef)
      ? d.relatedSolutionsRef
          .filter((r: any) => r && r.slug)
          .map((r: any) => ({ slug: r.slug, name: pickLocalized(r.name, lang, r.slug) }))
      : undefined;

    return {
      slug,
      code: d.code || fallback?.code || "EQ",
      svgKey: fallback?.svgKey || "bagging",
      stage: pickLocalized(d.stage, lang, fallback?.stage || ""),
      modelLabel: d.model || fallback?.modelLabel || "To be confirmed",
      name,
      summary: pickLocalized(d.summary, lang, fallback?.summary || ""),
      application: pickLocalized(d.application, lang, fallback?.application || ""),
      input: pickLocalized(d.input, lang, fallback?.input || ""),
      output: pickLocalized(d.output, lang, fallback?.output || ""),
      keyFunctions: keyFunctions.length > 0 ? keyFunctions : fallback?.keyFunctions || [],
      capacity: d.capacity || fallback?.capacity || "To be confirmed",
      power: d.power || fallback?.power || "To be confirmed",
      dimensions: d.dimensions || fallback?.dimensions || "To be confirmed",
      specs: specs.length > 0 ? specs : fallback?.specs,
      imageUrl: d.imageUrl || fallback?.imageUrl,
      imageAlt: d.imageAlt ? pickLocalized(d.imageAlt, lang, name) : fallback?.imageAlt,
      gallery: gallery && gallery.length > 0 ? gallery : fallback?.gallery,
      relatedSolutions: relatedSolutions && relatedSolutions.length > 0 ? relatedSolutions : fallback?.relatedSolutions,
      seoTitle: pickLocalized(d.seo?.seoTitle || d.seoTitle, lang, fallback?.seoTitle || `${name} | LUFU`),
      seoDesc: pickLocalized(d.seo?.seoDescription || d.seoDescription, lang, fallback?.seoDesc || pickLocalized(d.summary, lang, "")),
    };
  };

  // Merge by slug so incremental migration overrides only Sanity-managed items while keeping local ones intact
  const merged: ProductItem[] = local.map((item) => {
    const d = bySlug.get(item.slug);
    return d ? mapDocToProduct(d, item) : item;
  });

  // Automatically include any brand-new products created in Sanity
  const localSlugs = new Set(local.map((i) => i.slug));
  for (const d of docs) {
    const slug = d?.slug?.current;
    if (!slug || localSlugs.has(slug)) continue;
    merged.push(mapDocToProduct(d));
  }

  return merged;
}

export async function getSolutions(lang: LangCode): Promise<SolutionItem[]> {
  const local = LOCAL_SOLUTIONS[lang];
  const docs = await fetchCached<any[]>(
    "solutions",
    `*[_type == "solution" && !(_id in path("drafts.**"))] | order(order asc) {
      ...,
      "varietyLatin": variety->latinName
    }`
  );
  if (!Array.isArray(docs) || docs.length === 0) return local;

  const bySlug = new Map<string, any>();
  for (const d of docs) {
    const slug = d?.slug?.current;
    if (slug) bySlug.set(slug, d);
  }

  const mapDoc = (d: any, fallback?: SolutionItem): SolutionItem => {
    const slug = d?.slug?.current || fallback?.slug || "solution";
    const name = pickLocalized(d.name, lang, fallback?.name || slug);
    return {
      slug,
      svgKey: fallback?.svgKey || "other",
      name,
      latin: d.varietyLatin || d.latinName || fallback?.latin || "",
      summary: pickLocalized(d.summary, lang, fallback?.summary || ""),
      method: pickLocalized(d.cultivationMethod, lang, fallback?.method || ""),
      steps:
        Array.isArray(d.processSteps) && d.processSteps.length > 0
          ? d.processSteps.map((s: any) => pickLocalized(s, lang, "")).filter(Boolean)
          : fallback?.steps || [],
      seoTitle: pickLocalized(d.seo?.seoTitle || d.seoTitle, lang, fallback?.seoTitle || `${name} | LUFU`),
      seoDesc: pickLocalized(d.seo?.seoDescription || d.seoDescription, lang, fallback?.seoDesc || pickLocalized(d.summary, lang, "")),
      isWide: typeof d.isWide === "boolean" ? d.isWide : Boolean(fallback?.isWide),
    };
  };

  const merged = local.map((item) => {
    const d = bySlug.get(item.slug);
    return d ? mapDoc(d, item) : item;
  });

  const localSlugs = new Set(local.map((i) => i.slug));
  for (const d of docs) {
    const slug = d?.slug?.current;
    if (!slug || localSlugs.has(slug)) continue;
    merged.push(mapDoc(d));
  }

  return merged;
}

export async function getProjectCases(lang: LangCode): Promise<ProjectCaseItem[]> {
  const docs = await fetchCached<any[]>(
    "projectCases",
    `*[_type == "projectCase" && !(_id in path("drafts.**"))] | order(order asc) {
      ...,
      "imageUrl": coverImage.asset->url,
      "imageAlt": coverImage.alt,
      "productsRef": productsUsed[]->{ "slug": slug.current, name },
      "solutionsRef": solutions[]->{ "slug": slug.current, name }
    }`
  );
  if (!Array.isArray(docs) || docs.length === 0) return [];

  return docs
    .filter((d: any) => d?.slug?.current)
    .map((d: any) => {
      const slug = d.slug.current;
      const title = pickLocalized(d.title, lang, slug);
      const summary = pickLocalized(d.summary, lang, "");
      return {
        slug,
        title,
        country: typeof d.country === "string" ? d.country : pickLocalized(d.country, lang, ""),
        capacityScale: d.capacityScale || d.capacity || "",
        year: d.year || "",
        summary,
        highlights: Array.isArray(d.highlights)
          ? d.highlights.map((h: any) => pickLocalized(h, lang, "")).filter(Boolean)
          : [],
        imageUrl: d.imageUrl || undefined,
        imageAlt: d.imageAlt ? pickLocalized(d.imageAlt, lang, title) : title,
        productsUsed: Array.isArray(d.productsRef)
          ? d.productsRef
              .filter((r: any) => r && r.slug)
              .map((r: any) => ({ slug: r.slug, name: pickLocalized(r.name, lang, r.slug) }))
          : [],
        solutions: Array.isArray(d.solutionsRef)
          ? d.solutionsRef
              .filter((r: any) => r && r.slug)
              .map((r: any) => ({ slug: r.slug, name: pickLocalized(r.name, lang, r.slug) }))
          : [],
        isPlaceholder: Boolean(d.isPlaceholder),
        seoTitle: pickLocalized(d.seo?.seoTitle, lang, `${title} | LUFU`),
        seoDesc: pickLocalized(d.seo?.seoDescription, lang, summary),
      };
    });
}

export async function getArticles(lang: LangCode): Promise<ArticleItem[]> {
  const local = LOCAL_ARTICLES[lang];
  const docs = await fetchCached<any[]>(
    "articles",
    `*[_type == "article" && !(_id in path("drafts.**"))] | order(publishedAt desc) {
      ...,
      "categoryName": category->name,
      "imageUrl": coverImage.asset->url,
      "imageAlt": coverImage.alt
    }`
  );
  if (!Array.isArray(docs) || docs.length === 0) return local;

  // Support both document-level multilingual articles (language == lang) and legacy field-level docs
  const langDocs = docs.filter((d: any) => !d.language || d.language === lang);
  if (langDocs.length === 0) return local;

  const bySlug = new Map<string, any>();
  for (const d of langDocs) {
    const slug = d?.slug?.current;
    if (slug) bySlug.set(slug, d);
  }

  const mapDoc = (d: any, fallback?: ArticleItem): ArticleItem => {
    const slug = d?.slug?.current || fallback?.slug || "article";
    const isDocLevel = Boolean(d.language);
    const title = isDocLevel ? String(d.title || fallback?.title || slug) : pickLocalized(d.title, lang, fallback?.title || slug);
    const summary = isDocLevel ? String(d.summary || fallback?.summary || "") : pickLocalized(d.summary, lang, fallback?.summary || "");
    const category = d.categoryName
      ? pickLocalized(d.categoryName, lang, fallback?.category || "")
      : isDocLevel
        ? fallback?.category || ""
        : pickLocalized(d.category, lang, fallback?.category || "");
    const badge = isDocLevel
      ? String(d.statusBadge || fallback?.badge || "")
      : pickLocalized(d.statusBadge, lang, fallback?.badge || "");
    const outline = Array.isArray(d.outline) && d.outline.length > 0
      ? d.outline.map((o: any) => (typeof o === "string" ? o : pickLocalized(o, lang, ""))).filter(Boolean)
      : fallback?.outline || [];
    const bodyParagraphs = portableTextToParagraphs(d.body);

    return {
      slug,
      category,
      title,
      summary,
      badge,
      outline,
      bodyParagraphs: bodyParagraphs.length > 0 ? bodyParagraphs : undefined,
      imageUrl: d.imageUrl || undefined,
      imageAlt: d.imageAlt ? pickLocalized(d.imageAlt, lang, title) : title,
      translationGroupId: d.translationGroupId || undefined,
      seoTitle: isDocLevel
        ? String(d.seoTitle || fallback?.seoTitle || `${title} | LUFU`)
        : pickLocalized(d.seoTitle, lang, fallback?.seoTitle || `${title} | LUFU`),
      seoDesc: isDocLevel
        ? String(d.seoDescription || fallback?.seoDesc || summary)
        : pickLocalized(d.seoDescription, lang, fallback?.seoDesc || summary),
    };
  };

  const merged = local.map((item) => {
    const d = bySlug.get(item.slug);
    return d ? mapDoc(d, item) : item;
  });

  // Automatically include any brand-new articles created in Sanity for this language
  const localSlugs = new Set(local.map((i) => i.slug));
  for (const d of langDocs) {
    const slug = d?.slug?.current;
    if (!slug || localSlugs.has(slug)) continue;
    merged.push(mapDoc(d));
  }

  return merged;
}

export async function getFaqs(lang: LangCode): Promise<FaqItem[]> {
  const local = LOCAL_FAQS[lang];
  const docs = await fetchCached<any[]>(
    "faqs",
    `*[_type == "faq" && !(_id in path("drafts.**")) && showOnHome != false] | order(order asc)`
  );
  if (!Array.isArray(docs) || docs.length === 0) return local;
  return docs.map((d: any, idx: number) => ({
    q: pickLocalized(d.question, lang, local[idx]?.q || ""),
    a: pickLocalized(d.answer, lang, local[idx]?.a || ""),
  }));
}
