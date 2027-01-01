import { createClient } from "@sanity/client";
import type { LangCode } from "./i18n";
import { pickLocalized } from "./i18n";
import {
  LOCALES,
  LOCAL_ARTICLES,
  LOCAL_FAQS,
  LOCAL_PRODUCTS,
  LOCAL_SITE_SETTINGS,
  LOCAL_SOLUTIONS,
  type ArticleItem,
  type FaqItem,
  type ProductItem,
  type ProjectCaseItem,
  type ResourceFileItem,
  type SiteSettingsData,
  type SolutionItem,
  type SystemItem,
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

function mapResourceDoc(r: any, lang: LangCode): ResourceFileItem {
  return {
    slug: r?.slug?.current || "resource",
    resourceType: r?.resourceType || "brochure",
    title: pickLocalized(r?.title, lang, r?.slug?.current || "Resource"),
    summary: pickLocalized(r?.summary, lang, ""),
    fileUrl: r?.fileUrl || undefined,
    videoUrl: r?.videoUrl || undefined,
    thumbnailUrl: r?.thumbnailUrl || undefined,
  };
}

export async function getSiteSettings(lang: LangCode): Promise<SiteSettingsData> {
  const local = LOCAL_SITE_SETTINGS[lang];
  const doc = await fetchCached<any>(
    "siteSettings",
    `*[_type == "siteSettings" && !(_id in path("drafts.**"))][0]{ ..., "defaultOgImageUrl": defaultSeo.ogImage.asset->url }`
  );
  if (!doc) return local;
  const socialLinks = Array.isArray(doc.socialLinks)
    ? doc.socialLinks.filter((s: any) => s && s.platform && s.url).map((s: any) => ({ platform: s.platform, url: s.url }))
    : undefined;
  const rawAccounts = doc.socialAccounts || {};
  const socialAccounts = {
    facebook: typeof rawAccounts.facebook === "string" ? rawAccounts.facebook.trim() : "",
    youtube: typeof rawAccounts.youtube === "string" ? rawAccounts.youtube.trim() : "",
    instagram: typeof rawAccounts.instagram === "string" ? rawAccounts.instagram.trim() : "",
    linkedin: typeof rawAccounts.linkedin === "string" ? rawAccounts.linkedin.trim() : "",
    tiktok: typeof rawAccounts.tiktok === "string" ? rawAccounts.tiktok.trim() : "",
  };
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
    socialAccounts,
    socialLinks: socialLinks && socialLinks.length > 0 ? socialLinks : undefined,
    footerCopyright: doc.footerCopyright ? pickLocalized(doc.footerCopyright, lang, "") : undefined,
    defaultOgImageUrl: doc.defaultOgImageUrl || undefined,
  };
}

export async function getProducts(lang: LangCode): Promise<ProductItem[]> {
  const local = LOCAL_PRODUCTS[lang];
  const docs = await fetchCached<any[]>(
    "products",
    `*[_type == "product" && !(_id in path("drafts.**"))] | order(order asc) {
      ...,
      "categoryName": category->name,
      "categorySlug": category->slug.current,
      "categoryOrder": category->order,
      "imageUrl": mainImage.asset->url,
      "imageAlt": mainImage.alt,
      "ogImageUrl": seo.ogImage.asset->url,
      "galleryUrls": gallery[]{ "url": asset->url, "alt": alt },
      "detailedFeaturesRef": detailedFeatures[]{
        category, title, description,
        "imageUrl": image.asset->url,
        "imageAlt": image.alt
      },
      "machineInActionRef": machineInAction{
        workingPrinciple,
        "processDiagramUrl": processDiagram.asset->url,
        "processDiagramAlt": processDiagram.alt,
        "applicationPhotos": applicationPhotos[]{ "url": asset->url, "alt": alt },
        "videos": videos[]{
          title, videoUrl, duration,
          "thumbnailUrl": thumbnail.asset->url,
          "thumbnailAlt": thumbnail.alt
        },
        "demoRefs": demoRefs[]->{
          title, videoUrl, duration,
          "thumbnailUrl": thumbnail.asset->url,
          "thumbnailAlt": thumbnail.alt
        }
      },
      "lineIntegrationRef": lineIntegration{
        upstreamProcess, currentProcess, downstreamProcess, integrationSummary,
        "relatedProducts": relatedProducts[]->{
          "slug": slug.current, code, name, stage,
          "imageUrl": mainImage.asset->url,
          "imageAlt": mainImage.alt
        }
      },
      "relatedSolutionsRef": relatedSolutions[]->{ "slug": slug.current, name },
      "resourcesRef": resources[]->{
        slug, resourceType, title, summary, videoUrl,
        "fileUrl": file.asset->url,
        "thumbnailUrl": thumbnail.asset->url
      }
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

    const resources = Array.isArray(d.resourcesRef)
      ? d.resourcesRef.filter(Boolean).map((r: any) => mapResourceDoc(r, lang))
      : undefined;

    const detailedFeatures = Array.isArray(d.detailedFeaturesRef)
      ? d.detailedFeaturesRef
          .filter((f: any) => f && f.title)
          .map((f: any) => ({
            category: f.category ? String(f.category) : undefined,
            title: pickLocalized(f.title, lang, ""),
            description: f.description ? pickLocalized(f.description, lang, "") : undefined,
            imageUrl: f.imageUrl || undefined,
            imageAlt: f.imageAlt ? pickLocalized(f.imageAlt, lang, name) : undefined,
          }))
          .filter((f: any) => Boolean(f.title))
      : undefined;

    const configurations = Array.isArray(d.configurations)
      ? d.configurations
          .filter((c: any) => c && c.name)
          .map((c: any) => ({
            name: pickLocalized(c.name, lang, ""),
            description: c.description ? pickLocalized(c.description, lang, "") : undefined,
            highlights: Array.isArray(c.highlights)
              ? c.highlights.map((h: any) => pickLocalized(h, lang, "")).filter(Boolean)
              : undefined,
          }))
          .filter((c: any) => Boolean(c.name))
      : undefined;

    const rawAction = d.machineInActionRef;
    const rawVideos = [
      ...(Array.isArray(rawAction?.demoRefs) ? rawAction.demoRefs : []),
      ...(Array.isArray(rawAction?.videos) ? rawAction.videos : []),
    ]
      .filter((v: any) => v && v.videoUrl)
      .map((v: any) => ({
        title: pickLocalized(v.title, lang, name),
        videoUrl: String(v.videoUrl),
        duration: v.duration ? String(v.duration) : undefined,
        thumbnailUrl: v.thumbnailUrl || undefined,
        thumbnailAlt: v.thumbnailAlt ? pickLocalized(v.thumbnailAlt, lang, name) : name,
      }));
    const rawAppPhotos = Array.isArray(rawAction?.applicationPhotos)
      ? rawAction.applicationPhotos
          .filter((p: any) => p && p.url)
          .map((p: any) => ({ url: String(p.url), alt: pickLocalized(p.alt, lang, name) }))
      : [];
    const workingPrinciple = rawAction?.workingPrinciple ? pickLocalized(rawAction.workingPrinciple, lang, "") : "";
    const machineInAction =
      workingPrinciple || rawVideos.length > 0 || rawAction?.processDiagramUrl || rawAppPhotos.length > 0
        ? {
            workingPrinciple: workingPrinciple || undefined,
            videos: rawVideos.length > 0 ? rawVideos : undefined,
            processDiagramUrl: rawAction?.processDiagramUrl || undefined,
            processDiagramAlt: rawAction?.processDiagramAlt ? pickLocalized(rawAction.processDiagramAlt, lang, name) : name,
            applicationPhotos: rawAppPhotos.length > 0 ? rawAppPhotos : undefined,
          }
        : undefined;

    const rawLine = d.lineIntegrationRef;
    const upstreamProcess = rawLine?.upstreamProcess ? pickLocalized(rawLine.upstreamProcess, lang, "") : "";
    const currentProcess = rawLine?.currentProcess ? pickLocalized(rawLine.currentProcess, lang, "") : "";
    const downstreamProcess = rawLine?.downstreamProcess ? pickLocalized(rawLine.downstreamProcess, lang, "") : "";
    const integrationSummary = rawLine?.integrationSummary ? pickLocalized(rawLine.integrationSummary, lang, "") : "";
    const relatedLineProducts = Array.isArray(rawLine?.relatedProducts)
      ? rawLine.relatedProducts
          .filter((rp: any) => rp && rp.slug)
          .map((rp: any) => ({
            slug: String(rp.slug),
            code: String(rp.code || ""),
            name: pickLocalized(rp.name, lang, rp.slug),
            stage: pickLocalized(rp.stage, lang, ""),
            imageUrl: rp.imageUrl || undefined,
            imageAlt: rp.imageAlt ? pickLocalized(rp.imageAlt, lang, rp.slug) : undefined,
          }))
      : [];
    const lineIntegration =
      upstreamProcess || currentProcess || downstreamProcess || integrationSummary || relatedLineProducts.length > 0
        ? {
            upstreamProcess: upstreamProcess || undefined,
            currentProcess: currentProcess || undefined,
            downstreamProcess: downstreamProcess || undefined,
            integrationSummary: integrationSummary || undefined,
            relatedProducts: relatedLineProducts.length > 0 ? relatedLineProducts : undefined,
          }
        : undefined;

    const supportHighlights = Array.isArray(d.supportHighlights)
      ? d.supportHighlights.map((s: any) => pickLocalized(s, lang, "")).filter(Boolean)
      : undefined;

    return {
      slug,
      code: d.code || fallback?.code || "EQ",
      categoryName: d.categoryName ? pickLocalized(d.categoryName, lang, "") : undefined,
      categorySlug: d.categorySlug ? String(d.categorySlug) : undefined,
      categoryOrder: typeof d.categoryOrder === "number" ? d.categoryOrder : 999,
      featuredInMenu: typeof d.featuredInMenu === "boolean" ? d.featuredInMenu : undefined,
      menuOrder: typeof d.menuOrder === "number" ? d.menuOrder : undefined,
      svgKey: fallback?.svgKey || "bagging",
      stage: pickLocalized(d.stage, lang, fallback?.stage || ""),
      modelLabel: d.model || fallback?.modelLabel || "To be confirmed",
      name,
      summary: pickLocalized(d.summary, lang, fallback?.summary || ""),
      application: pickLocalized(d.application, lang, fallback?.application || ""),
      input: pickLocalized(d.input, lang, fallback?.input || ""),
      output: pickLocalized(d.output, lang, fallback?.output || ""),
      keyFunctions: keyFunctions.length > 0 ? keyFunctions : fallback?.keyFunctions || [],
      detailedFeatures: detailedFeatures && detailedFeatures.length > 0 ? detailedFeatures : undefined,
      capacity: d.capacity || fallback?.capacity || "To be confirmed",
      power: d.power || fallback?.power || "To be confirmed",
      dimensions: d.dimensions || fallback?.dimensions || "To be confirmed",
      specs: specs.length > 0 ? specs : fallback?.specs,
      configurations: configurations && configurations.length > 0 ? configurations : undefined,
      machineInAction,
      lineIntegration,
      supportHighlights: supportHighlights && supportHighlights.length > 0 ? supportHighlights : undefined,
      imageUrl: d.imageUrl || fallback?.imageUrl,
      imageAlt: d.imageAlt ? pickLocalized(d.imageAlt, lang, name) : fallback?.imageAlt,
      gallery: gallery && gallery.length > 0 ? gallery : fallback?.gallery,
      relatedSolutions: relatedSolutions && relatedSolutions.length > 0 ? relatedSolutions : fallback?.relatedSolutions,
      resources: resources && resources.length > 0 ? resources : undefined,
      seoTitle: pickLocalized(d.seo?.seoTitle || d.seoTitle, lang, fallback?.seoTitle || `${name} | LUFU`),
      seoDesc: pickLocalized(d.seo?.seoDescription || d.seoDescription, lang, fallback?.seoDesc || pickLocalized(d.summary, lang, "")),
      ogImageUrl: d.ogImageUrl || d.imageUrl || fallback?.imageUrl,
      noindex: Boolean(d.seo?.noindex),
      updatedAt: d._updatedAt || undefined,
    };
  };

  // Sanity is the Single Source of Truth when published documents exist:
  // unpublishing or deleting a product in Sanity immediately removes it from the website.
  const localBySlug = new Map(local.map((i) => [i.slug, i]));
  return docs
    .filter((d: any) => Boolean(d?.slug?.current))
    .map((d: any) => mapDocToProduct(d, localBySlug.get(d.slug.current)));
}

export async function getSolutions(lang: LangCode): Promise<SolutionItem[]> {
  const local = LOCAL_SOLUTIONS[lang];
  const allProducts = await getProducts(lang);
  const productBySlug = new Map(allProducts.map((p) => [p.slug, p]));
  // Never blindly recommend bag-only equipment for bottle/shelf/custom solutions
  const bagSlugs = new Set(["shiitake", "oyster-mushroom", "wood-ear", "king-oyster-mushroom", "lions-mane-mushroom"]);
  const getFallbackRecommended = (slug: string) =>
    allProducts
      .filter((p) => bagSlugs.has(slug) || p.slug === "fresh-mushroom-packaging-machine")
      .map((p) => ({
        slug: p.slug,
        code: p.code,
        name: p.name,
        stage: p.stage,
        svgKey: p.svgKey,
        imageUrl: p.imageUrl,
        imageAlt: p.imageAlt,
      }));

  const docs = await fetchCached<any[]>(
    "solutions",
    `*[_type == "solution" && !(_id in path("drafts.**"))] | order(order asc) {
      ...,
      "varietyLatin": variety->latinName,
      "imageUrl": coalesce(coverImage.asset->url, variety->coverImage.asset->url),
      "imageAlt": coalesce(coverImage.alt, variety->coverImage.alt),
      "ogImageUrl": seo.ogImage.asset->url,
      "recommendedProductsRef": recommendedProducts[]->{
        "slug": slug.current,
        code,
        name,
        stage,
        cultivationSystems,
        "imageUrl": mainImage.asset->url,
        "imageAlt": mainImage.alt
      },
      "stageLineupRef": stageLineup[]{
        "stageName": stage->name,
        "stageShort": stage->shortLabel,
        "stageDesc": stage->description,
        customTitle,
        customNote,
        "products": products[]->{
          "slug": slug.current,
          code,
          name,
          stage,
          cultivationSystems,
          "imageUrl": mainImage.asset->url,
          "imageAlt": mainImage.alt
        }
      },
      "equipmentStagesRef": equipmentStages[]{
        stageTitle,
        stageDesc,
        "products": products[]->{
          "slug": slug.current,
          code,
          name,
          stage,
          "imageUrl": mainImage.asset->url,
          "imageAlt": mainImage.alt
        }
      }
    }`
  );
  if (!Array.isArray(docs) || docs.length === 0) {
    return local.map((item) => ({ ...item, recommendedProducts: getFallbackRecommended(item.slug) }));
  }

  const bySlug = new Map<string, any>();
  for (const d of docs) {
    const slug = d?.slug?.current;
    if (slug) bySlug.set(slug, d);
  }

  const mapDoc = (d: any, fallback?: SolutionItem): SolutionItem => {
    const slug = d?.slug?.current || fallback?.slug || "solution";
    const name = pickLocalized(d.name, lang, fallback?.name || slug);
    const mapProdRef = (r: any) => {
      const matched = productBySlug.get(r.slug);
      const pName = pickLocalized(r.name, lang, matched?.name || r.slug);
      return {
        slug: r.slug,
        code: r.code || matched?.code || "",
        name: pName,
        stage: pickLocalized(r.stage, lang, matched?.stage || ""),
        svgKey: matched?.svgKey || "bagging",
        imageUrl: r.imageUrl || matched?.imageUrl,
        imageAlt: r.imageAlt ? pickLocalized(r.imageAlt, lang, pName) : matched?.imageAlt || pName,
      };
    };

    const solSys = String(d.cultivationSystem || "");
    const isCompatibleProduct = (r: any) => {
      if (!r || !r.slug) return false;
      if (solSys !== "bottle" && solSys !== "shelf") return true;
      const systems = Array.isArray(r.cultivationSystems) ? r.cultivationSystems : [];
      // For bottle or shelf solutions, never auto-show bag-only machines without verified compatibility
      if (systems.length > 0 && !systems.includes("general") && !systems.includes(solSys)) return false;
      return true;
    };

    const recommendedProducts = Array.isArray(d.recommendedProductsRef)
      ? d.recommendedProductsRef.filter(isCompatibleProduct).map(mapProdRef)
      : [];

    const stageLineupRaw = Array.isArray(d.stageLineupRef)
      ? d.stageLineupRef
          .map((st: any) => {
            const title = pickLocalized(st?.customTitle, lang, pickLocalized(st?.stageName, lang, ""));
            const shortLabel = pickLocalized(st?.customTitle, lang, pickLocalized(st?.stageShort, lang, title));
            const desc = pickLocalized(st?.customNote, lang, pickLocalized(st?.stageDesc, lang, ""));
            const items = Array.isArray(st?.products)
              ? st.products.filter(isCompatibleProduct).map(mapProdRef)
              : [];
            return { stage: title, shortLabel, desc: desc || undefined, items };
          })
          .filter((st: any) => Boolean(st.stage))
      : [];

    const legacyEquipmentStages = Array.isArray(d.equipmentStagesRef)
      ? d.equipmentStagesRef
          .filter((st: any) => st && st.stageTitle)
          .map((st: any) => ({
            stage: pickLocalized(st.stageTitle, lang, ""),
            desc: st.stageDesc ? pickLocalized(st.stageDesc, lang, "") : undefined,
            items: Array.isArray(st.products)
              ? st.products.filter((r: any) => r && r.slug).map(mapProdRef)
              : [],
          }))
          .filter((st: any) => Boolean(st.stage))
      : [];

    // Unified Single Source of Truth: stageLineup drives both top process flow and bottom equipment stage blocks
    const resolvedSteps =
      stageLineupRaw.length > 0
        ? stageLineupRaw.map((st: any) => st.shortLabel || st.stage)
        : Array.isArray(d.processSteps) && d.processSteps.length > 0
          ? d.processSteps.map((s: any) => pickLocalized(s, lang, "")).filter(Boolean)
          : fallback?.steps || [];

    const resolvedEquipmentStages =
      stageLineupRaw.length > 0
        ? stageLineupRaw
            .filter((st: any) => st.items.length > 0 || Boolean(st.desc))
            .map((st: any) => ({ stage: st.stage, desc: st.desc, items: st.items }))
        : legacyEquipmentStages;

    return {
      slug,
      svgKey: fallback?.svgKey || "other",
      name,
      latin: d.varietyLatin || d.latinName || fallback?.latin || "",
      summary: pickLocalized(d.summary, lang, fallback?.summary || ""),
      method: pickLocalized(d.cultivationMethod, lang, fallback?.method || ""),
      steps: resolvedSteps,
      imageUrl: d.imageUrl || undefined,
      imageAlt: d.imageAlt ? pickLocalized(d.imageAlt, lang, name) : name,
      equipmentStages: resolvedEquipmentStages.length > 0 ? resolvedEquipmentStages : undefined,
      recommendedProducts:
        stageLineupRaw.length > 0
          ? recommendedProducts
          : recommendedProducts.length > 0
            ? recommendedProducts
            : getFallbackRecommended(slug),
      seoTitle: pickLocalized(d.seo?.seoTitle || d.seoTitle, lang, fallback?.seoTitle || `${name} | LUFU`),
      seoDesc: pickLocalized(d.seo?.seoDescription || d.seoDescription, lang, fallback?.seoDesc || pickLocalized(d.summary, lang, "")),
      ogImageUrl: d.ogImageUrl || d.imageUrl || undefined,
      noindex: Boolean(d.seo?.noindex),
      updatedAt: d._updatedAt || undefined,
      isWide: typeof d.isWide === "boolean" ? d.isWide : Boolean(fallback?.isWide),
    };
  };

  // Sanity is the Single Source of Truth when published documents exist:
  // unpublishing or deleting a solution in Sanity immediately removes it from the website.
  const localBySlug = new Map(local.map((i) => [i.slug, i]));
  return docs
    .filter((d: any) => Boolean(d?.slug?.current))
    .map((d: any) => mapDoc(d, localBySlug.get(d.slug.current)));
}

export async function getTurnkeySolutions(lang: LangCode): Promise<SystemItem[]> {
  const local = LOCALES[lang].systemsUi.items;
  const docs = await fetchCached<any[]>(
    "turnkeySolutions",
    `*[_type == "turnkeySolution" && !(_id in path("drafts.**"))] | order(order asc)`
  );
  if (!Array.isArray(docs) || docs.length === 0) return local;

  const bySlug = new Map<string, any>();
  for (const d of docs) {
    const slug = d?.slug?.current;
    if (slug) bySlug.set(slug, d);
  }

  const merged = local.map((item) => {
    const d = bySlug.get(item.key);
    if (!d) return item;
    const steps =
      Array.isArray(d.processFlow) && d.processFlow.length > 0
        ? d.processFlow.map((s: any) => pickLocalized(s, lang, "")).filter(Boolean)
        : item.steps;
    return {
      key: item.key,
      num: d.numLabel || item.num,
      title: pickLocalized(d.title, lang, item.title),
      desc: pickLocalized(d.summary, lang, item.desc),
      steps,
      note: pickLocalized(d.scopeNote, lang, item.note),
    };
  });

  return merged;
}

export async function getProjectCases(lang: LangCode): Promise<ProjectCaseItem[]> {
  const docs = await fetchCached<any[]>(
    "projectCases",
    `*[_type == "projectCase" && !(_id in path("drafts.**"))] | order(order asc) {
      ...,
      "imageUrl": coverImage.asset->url,
      "imageAlt": coverImage.alt,
      "ogImageUrl": seo.ogImage.asset->url,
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
      const projectType =
        d.projectType === "turnkey" || d.projectType === "production-line" || d.projectType === "equipment"
          ? d.projectType
          : "equipment";
      return {
        slug,
        projectType,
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
        ogImageUrl: d.ogImageUrl || d.imageUrl || undefined,
        noindex: Boolean(d.seo?.noindex),
        updatedAt: d._updatedAt || undefined,
      };
    });
}

export async function getResources(lang: LangCode): Promise<ResourceFileItem[]> {
  const docs = await fetchCached<any[]>(
    "resources",
    `*[_type == "resourceItem" && !(_id in path("drafts.**"))] | order(_createdAt desc) {
      slug, resourceType, title, summary, videoUrl,
      "fileUrl": file.asset->url,
      "thumbnailUrl": thumbnail.asset->url
    }`
  );
  if (!Array.isArray(docs) || docs.length === 0) return [];
  return docs.map((r: any) => mapResourceDoc(r, lang));
}

function estimateReadingTime(body: any[], extraTexts: string[]): number {
  let words = 0;
  let cjkOrIndicChars = 0;
  const countText = (text: string) => {
    const clean = (text || "").trim();
    if (!clean) return;
    const nonLatin = clean.match(/[\u0E00-\u0E7F\u0900-\u097F\u4E00-\u9FFF]/g);
    if (nonLatin && nonLatin.length > clean.length * 0.3) {
      cjkOrIndicChars += clean.replace(/\s+/g, "").length;
    } else {
      words += clean.split(/\s+/).filter(Boolean).length;
    }
  };
  for (const t of extraTexts) countText(t);
  if (Array.isArray(body)) {
    for (const b of body) {
      if (b?._type === "block" && Array.isArray(b.children)) {
        countText(b.children.map((c: any) => c?.text || "").join(" "));
      } else if (b?._type === "articleCallout") {
        countText(`${b.title || ""} ${b.text || ""}`);
      } else if (b?._type === "articleTable" && Array.isArray(b.rows)) {
        for (const r of b.rows) {
          if (Array.isArray(r?.cells)) countText(r.cells.join(" "));
        }
      }
    }
  }
  const mins = Math.ceil(words / 200 + cjkOrIndicChars / 420);
  return Math.max(1, mins);
}

export async function getArticles(lang: LangCode): Promise<ArticleItem[]> {
  const local = LOCAL_ARTICLES[lang];
  const docs = await fetchCached<any[]>(
    "articles",
    `*[_type == "article" && !(_id in path("drafts.**"))] | order(featured desc, publishedAt desc) {
      ...,
      "categoryName": category->name,
      "categorySlug": category->slug.current,
      "categoryOrder": category->order,
      "imageUrl": coverImage.asset->url,
      "imageAlt": coverImage.alt,
      "ogImageUrl": coalesce(ogImage.asset->url, seo.ogImage.asset->url),
      "authorRef": author->{
        fullName,
        role,
        bio,
        expertise,
        "avatarUrl": avatar.asset->url,
        "avatarAlt": avatar.alt
      },
      "reviewerRef": technicalReviewer->{
        fullName,
        role,
        bio,
        expertise,
        "avatarUrl": avatar.asset->url,
        "avatarAlt": avatar.alt
      },
      "bodyResolved": body[]{
        ...,
        _type == "articleImage" => {
          ...,
          "url": image.asset->url
        },
        _type == "mediaImage" => {
          ...,
          "url": asset->url
        },
        _type == "articleDiagram" => {
          ...,
          "imageUrl": image.asset->url
        },
        _type == "articleDownload" => {
          ...,
          "fileUrl": file.asset->url,
          "fileName": file.asset->originalFilename
        },
        markDefs[]{
          ...,
          _type == "internalLink" => {
            ...,
            "refType": reference->_type,
            "refSlug": reference->slug.current,
            "refLang": reference->language
          }
        }
      },
      "relatedArticlesRef": relatedArticles[]->{
        "slug": slug.current,
        title,
        language,
        readingTimeMinutes,
        "categoryName": category->name,
        "imageUrl": coverImage.asset->url
      },
      "relatedProductsRef": relatedProducts[]->{
        "slug": slug.current,
        code,
        name,
        stage,
        "imageUrl": mainImage.asset->url
      },
      "relatedSolutionsRef": relatedSolutions[]->{
        "slug": slug.current,
        name,
        "latin": coalesce(variety->latinName, latinName),
        "imageUrl": coalesce(coverImage.asset->url, variety->coverImage.asset->url)
      }
    }`
  );

  // Published Sanity articles are the Single Source of Truth:
  // when 0 articles are published (unfinished outlines kept as drafts), return [] so drafts NEVER leak publicly.
  if (!Array.isArray(docs) || docs.length === 0) return [];

  // Build true bidirectional hreflang alternates map keyed by translationGroupId (from Sanity published docs only)
  const groupAlternates = new Map<string, Partial<Record<LangCode, string>>>();
  const validLangs: LangCode[] = ["en", "th", "hi", "vi", "es"];
  for (const d of docs) {
    const slug = d?.slug?.current;
    const dLang = (d?.language || "en") as LangCode;
    if (!slug || !validLangs.includes(dLang)) continue;
    const gid = d.translationGroupId || slug;
    if (!groupAlternates.has(gid)) groupAlternates.set(gid, {});
    groupAlternates.get(gid)![dLang] = dLang === "en" ? `/resources/${slug}/` : `/${dLang}/resources/${slug}/`;
  }

  const langDocs = docs.filter((d: any) => !d.language || d.language === lang);
  if (langDocs.length === 0) return [];

  const mapAuthor = (a: any) => {
    if (!a || !a.fullName) return undefined;
    return {
      fullName: String(a.fullName),
      role: a.role ? pickLocalized(a.role, lang, "") : undefined,
      bio: a.bio ? pickLocalized(a.bio, lang, "") : undefined,
      avatarUrl: a.avatarUrl || undefined,
      avatarAlt: a.avatarAlt ? pickLocalized(a.avatarAlt, lang, a.fullName) : a.fullName,
      expertise: Array.isArray(a.expertise) ? a.expertise.filter(Boolean) : undefined,
    };
  };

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
      : [];
    const bodyBlocks = Array.isArray(d.bodyResolved) && d.bodyResolved.length > 0 ? d.bodyResolved : undefined;
    const bodyParagraphs = portableTextToParagraphs(d.body);
    const faqs = Array.isArray(d.faqs)
      ? d.faqs
          .filter((f: any) => f && f.question && f.answer)
          .map((f: any) => ({ question: String(f.question), answer: String(f.answer) }))
      : undefined;
    const references = Array.isArray(d.references)
      ? d.references
          .filter((r: any) => r && r.title)
          .map((r: any) => ({
            title: String(r.title),
            publisher: r.publisher ? String(r.publisher) : undefined,
            url: r.url ? String(r.url) : undefined,
          }))
      : undefined;
    const readingTimeMinutes =
      typeof d.readingTimeMinutes === "number" && d.readingTimeMinutes > 0
        ? Math.round(d.readingTimeMinutes)
        : estimateReadingTime(bodyBlocks || [], [
            summary,
            d.executiveSummary || "",
            ...(Array.isArray(d.keyTakeaways) ? d.keyTakeaways : []),
            ...(faqs ? faqs.map((f: any) => `${f.question} ${f.answer}`) : []),
          ]);
    const gid = d.translationGroupId || fallback?.translationGroupId || slug;

    return {
      slug,
      category,
      categorySlug: d.categorySlug || undefined,
      categoryOrder: typeof d.categoryOrder === "number" ? d.categoryOrder : 999,
      title,
      summary,
      badge,
      featured: Boolean(d.featured),
      readingTimeMinutes,
      executiveSummary: d.executiveSummary ? String(d.executiveSummary) : undefined,
      keyTakeaways: Array.isArray(d.keyTakeaways) && d.keyTakeaways.length > 0 ? d.keyTakeaways.filter(Boolean) : undefined,
      outline,
      bodyBlocks,
      bodyParagraphs: bodyParagraphs.length > 0 ? bodyParagraphs : undefined,
      faqs: faqs && faqs.length > 0 ? faqs : undefined,
      references: references && references.length > 0 ? references : undefined,
      author: mapAuthor(d.authorRef),
      technicalReviewer: mapAuthor(d.reviewerRef),
      relatedArticles: Array.isArray(d.relatedArticlesRef)
        ? d.relatedArticlesRef
            .filter((r: any) => r && r.slug && (!r.language || r.language === lang))
            .map((r: any) => ({
              slug: r.slug,
              title: String(r.title || r.slug),
              category: r.categoryName ? pickLocalized(r.categoryName, lang, "") : undefined,
              imageUrl: r.imageUrl || undefined,
              readingTimeMinutes: typeof r.readingTimeMinutes === "number" ? r.readingTimeMinutes : undefined,
            }))
        : undefined,
      relatedProducts: Array.isArray(d.relatedProductsRef)
        ? d.relatedProductsRef
            .filter((r: any) => r && r.slug)
            .map((r: any) => ({
              slug: r.slug,
              code: r.code || "",
              name: pickLocalized(r.name, lang, r.slug),
              stage: pickLocalized(r.stage, lang, ""),
              imageUrl: r.imageUrl || undefined,
            }))
        : undefined,
      relatedSolutions: Array.isArray(d.relatedSolutionsRef)
        ? d.relatedSolutionsRef
            .filter((r: any) => r && r.slug)
            .map((r: any) => ({
              slug: r.slug,
              name: pickLocalized(r.name, lang, r.slug),
              latin: r.latin || "",
              imageUrl: r.imageUrl || undefined,
            }))
        : undefined,
      cta: d.cta
        ? {
            enabled: d.cta.enabled !== false,
            heading: d.cta.heading || undefined,
            description: d.cta.description || undefined,
            buttonText: d.cta.buttonText || undefined,
            destination: d.cta.destination || undefined,
            prefillProduct: d.cta.prefillProduct || undefined,
            prefillType: d.cta.prefillType || undefined,
          }
        : { enabled: true },
      imageUrl: d.imageUrl || undefined,
      imageAlt: d.featuredImageAlt
        ? String(d.featuredImageAlt)
        : d.imageAlt
          ? pickLocalized(d.imageAlt, lang, title)
          : title,
      translationGroupId: gid,
      publishedAt: d.publishedAt || undefined,
      updatedAt: d.updatedAt || d._updatedAt || d.publishedAt || undefined,
      alternates: groupAlternates.get(gid),
      ogImageUrl: d.ogImageUrl || d.imageUrl || undefined,
      canonicalUrl: d.canonicalUrl ? String(d.canonicalUrl) : undefined,
      noindex: Boolean(d.noindex || d.seo?.noindex),
      seoTitle: isDocLevel
        ? String(d.seoTitle || fallback?.seoTitle || `${title} | LUFU`)
        : pickLocalized(d.seoTitle, lang, fallback?.seoTitle || `${title} | LUFU`),
      seoDesc: isDocLevel
        ? String(d.seoDescription || fallback?.seoDesc || summary)
        : pickLocalized(d.seoDescription, lang, fallback?.seoDesc || summary),
    };
  };

  const localBySlug = new Map(local.map((i) => [i.slug, i]));
  return langDocs
    .filter((d: any) => Boolean(d?.slug?.current))
    .map((d: any) => mapDoc(d, localBySlug.get(d.slug.current)));
}

export async function getFaqs(lang: LangCode, options?: { all?: boolean }): Promise<FaqItem[]> {
  const local = LOCAL_FAQS[lang];
  const includeAll = Boolean(options?.all);
  const docs = await fetchCached<any[]>(
    includeAll ? "faqs-all" : "faqs-home",
    includeAll
      ? `*[_type == "faq" && !(_id in path("drafts.**"))] | order(order asc)`
      : `*[_type == "faq" && !(_id in path("drafts.**")) && showOnHome != false] | order(order asc)`
  );
  if (!Array.isArray(docs) || docs.length === 0) return local;
  const validCats = new Set(["planning", "equipment", "delivery", "support"]);
  return docs.map((d: any, idx: number) => ({
    q: pickLocalized(d.question, lang, local[idx]?.q || ""),
    a: pickLocalized(d.answer, lang, local[idx]?.a || ""),
    category: validCats.has(d.category) ? d.category : undefined,
  }));
}

export async function getHomePage(lang: LangCode) {
  const t = LOCALES[lang];
  const doc = await fetchCached<any>(
    "homePage",
    `*[_type == "homePage" && !(_id in path("drafts.**"))][0]{
      ...,
      "heroImageUrl": heroImage.asset->url,
      "heroSlidesRef": heroSlides[]{ "url": asset->url, alt },
      "worksImages": [
        worksManufacturingImage{ "url": asset->url, "dimensions": asset->metadata.dimensions, alt },
        worksIntegrationImage{ "url": asset->url, "dimensions": asset->metadata.dimensions, alt },
        worksEngineeringImage{ "url": asset->url, "dimensions": asset->metadata.dimensions, alt },
        worksSupportImage{ "url": asset->url, "dimensions": asset->metadata.dimensions, alt }
      ],
      "varietiesBannerUrl": varietiesBannerImage.asset->url,
      "valleyBannerUrl": valleyBannerImage.asset->url,
      "ogImageUrl": seo.ogImage.asset->url
    }`
  );
  if (!doc) return null;
  const heroSlides = Array.isArray(doc.heroSlidesRef)
    ? doc.heroSlidesRef
        .filter((s: any) => s && s.url)
        .map((s: any) => ({
          url: String(s.url),
          alt: s.alt ? pickLocalized(s.alt, lang, "") : "",
        }))
    : [];
  return {
    heroEyebrow: pickLocalized(doc.heroEyebrow, lang, t.hero.eyebrow),
    heroTitlePart1: pickLocalized(doc.heroTitlePart1, lang, t.hero.h1Part1),
    heroTitlePart2: pickLocalized(doc.heroTitlePart2, lang, t.hero.h1Part2),
    heroSubtitle: pickLocalized(doc.heroSubtitle, lang, t.hero.sub),
    heroIntro: pickLocalized(doc.heroIntro, lang, t.hero.intro),
    heroSlides,
    worksImages: (doc.worksImages ?? []).map((image: {
      url?: string;
      dimensions?: { width: number; height: number };
      alt?: Parameters<typeof pickLocalized>[0];
    } | null) => image?.url ? {
      url: image.url,
      width: image.dimensions?.width,
      height: image.dimensions?.height,
      alt: pickLocalized(image.alt, lang, ""),
    } : null),
    heroVideoUrl: typeof doc.heroVideoUrl === "string" ? doc.heroVideoUrl.trim() : "",
    heroImageUrl: doc.heroImageUrl || undefined,
    varietiesBannerUrl: doc.varietiesBannerUrl || undefined,
    valleyBannerUrl: doc.valleyBannerUrl || undefined,
    productsTag: pickLocalized(doc.productsTag, lang, t.productsUi.tag),
    productsHeading: pickLocalized(doc.productsHeading, lang, t.productsUi.h2),
    productsLead: pickLocalized(doc.productsLead, lang, t.productsUi.lead),
    solutionsHeading: pickLocalized(doc.solutionsHeading, lang, t.solutionsUi.h2),
    whyHeading: pickLocalized(doc.whyHeading, lang, t.whyUi.h2),
    finalCtaHeading: pickLocalized(doc.finalCtaHeading, lang, t.finalCta.h2),
    finalCtaDesc: pickLocalized(doc.finalCtaDesc, lang, t.finalCta.p),
    seoTitle: pickLocalized(doc.seo?.seoTitle, lang, t.meta.homeTitle),
    seoDesc: pickLocalized(doc.seo?.seoDescription, lang, t.meta.homeDesc),
    ogImageUrl: doc.ogImageUrl || undefined,
    noindex: Boolean(doc.seo?.noindex),
  };
}

export async function getAboutPage(lang: LangCode) {
  const t = LOCALES[lang];
  const doc = await fetchCached<any>(
    "aboutPage",
    `*[_type == "aboutPage" && !(_id in path("drafts.**"))][0]{
      ...,
      "factoryImageUrl": factoryImage.asset->url,
      "factoryImageAlt": factoryImage.alt,
      "equipmentSupplyImageUrl": equipmentSupplyImage.asset->url,
      "equipmentSupplyImageAlt": equipmentSupplyImage.alt,
      "systemIntegrationImageUrl": systemIntegrationImage.asset->url,
      "systemIntegrationImageAlt": systemIntegrationImage.alt,
      "turnkeySolutionsImageUrl": turnkeySolutionsImage.asset->url,
      "turnkeySolutionsImageAlt": turnkeySolutionsImage.alt,
      "supportImageUrl": supportImage.asset->url,
      "supportImageAlt": supportImage.alt,
      "ogImageUrl": seo.ogImage.asset->url
    }`
  );
  if (!doc) return null;
  return {
    tag: pickLocalized(doc.tag, lang, ""),
    heading: pickLocalized(doc.heading, lang, ""),
    lead: pickLocalized(doc.lead, lang, ""),
    companyStory: pickLocalized(doc.companyStory, lang, ""),
    missionText: pickLocalized(doc.missionText, lang, ""),
    factoryImageUrl: doc.factoryImageUrl || undefined,
    factoryImageAlt: doc.factoryImageAlt ? pickLocalized(doc.factoryImageAlt, lang, "LUFU Mushroom Production") : "LUFU Mushroom Production",
    equipmentSupplyImageUrl: doc.equipmentSupplyImageUrl || undefined,
    equipmentSupplyImageAlt: doc.equipmentSupplyImageAlt ? pickLocalized(doc.equipmentSupplyImageAlt, lang, "Equipment Supply") : "Equipment Supply",
    systemIntegrationImageUrl: doc.systemIntegrationImageUrl || undefined,
    systemIntegrationImageAlt: doc.systemIntegrationImageAlt ? pickLocalized(doc.systemIntegrationImageAlt, lang, "Production Line Integration") : "Production Line Integration",
    turnkeySolutionsImageUrl: doc.turnkeySolutionsImageUrl || undefined,
    turnkeySolutionsImageAlt: doc.turnkeySolutionsImageAlt ? pickLocalized(doc.turnkeySolutionsImageAlt, lang, "Turnkey Solutions") : "Turnkey Solutions",
    supportImageUrl: doc.supportImageUrl || undefined,
    supportImageAlt: doc.supportImageAlt ? pickLocalized(doc.supportImageAlt, lang, "Quality & Technical Support") : "Quality & Technical Support",
    seoTitle: pickLocalized(doc.seo?.seoTitle, lang, t.meta.aboutTitle),
    seoDesc: pickLocalized(doc.seo?.seoDescription, lang, t.meta.aboutDesc),
    ogImageUrl: doc.ogImageUrl || undefined,
    noindex: Boolean(doc.seo?.noindex),
  };
}

export async function getContactPage(lang: LangCode) {
  const t = LOCALES[lang];
  const doc = await fetchCached<any>(
    "contactPage",
    `*[_type == "contactPage" && !(_id in path("drafts.**"))][0]{ ..., "ogImageUrl": seo.ogImage.asset->url }`
  );
  if (!doc) return null;
  return {
    tag: pickLocalized(doc.tag, lang, t.contactUi.tag),
    heading: pickLocalized(doc.heading, lang, t.contactUi.h1),
    lead: pickLocalized(doc.lead, lang, t.contactUi.lead),
    helpfulNote: pickLocalized(doc.helpfulNote, lang, t.contactUi.helpfulNote),
    seoTitle: pickLocalized(doc.seo?.seoTitle, lang, t.meta.contactTitle),
    seoDesc: pickLocalized(doc.seo?.seoDescription, lang, t.meta.contactDesc),
    ogImageUrl: doc.ogImageUrl || undefined,
    noindex: Boolean(doc.seo?.noindex),
  };
}

export async function getLegalPage(lang: LangCode, kind: "privacy" | "cookie" | "terms") {
  const doc = await fetchCached<any>(
    `legal-${kind}`,
    `*[_type == "legalPage" && pageKey == "${kind}" && !(_id in path("drafts.**"))][0]`
  );
  if (!doc) return null;
  const paragraphs = Array.isArray(doc.paragraphs)
    ? doc.paragraphs.map((p: any) => pickLocalized(p, lang, "")).filter(Boolean)
    : [];
  return {
    title: pickLocalized(doc.title, lang, ""),
    paragraphs,
  };
}

export async function getListingPage(
  lang: LangCode,
  pageType: "productsPage" | "solutionsPage" | "turnkeyPage" | "projectsPage" | "resourcesPage"
) {
  const doc = await fetchCached<any>(
    pageType,
    `*[_type == "${pageType}" && !(_id in path("drafts.**"))][0]{ ..., "ogImageUrl": seo.ogImage.asset->url }`
  );
  if (!doc) return null;
  return {
    tag: pickLocalized(doc.tag, lang, ""),
    heading: pickLocalized(doc.heading, lang, ""),
    lead: pickLocalized(doc.lead, lang, ""),
    note: pickLocalized(doc.note, lang, ""),
    seoTitle: pickLocalized(doc.seo?.seoTitle, lang, ""),
    seoDesc: pickLocalized(doc.seo?.seoDescription, lang, ""),
    ogImageUrl: doc.ogImageUrl || undefined,
    noindex: Boolean(doc.seo?.noindex),
  };
}
