/**
 * LUFU CMS V1.0 Idempotent Content Migration Script
 *
 * Reads the exact 5-language public content from src/lib/locales/*.ts (zero fabricated data),
 * maps every item to deterministic Sanity _id, slugs, and References, runs a translation
 * completeness audit, and supports safe dry-run or phased module-by-module apply.
 *
 * Usage:
 *   node sanity/migrate-all.mjs --dry-run
 *   node sanity/migrate-all.mjs --apply --only=products   (requires SANITY_WRITE_TOKEN)
 *   node sanity/migrate-all.mjs --apply --skip-pilot      (preserves existing EQ-01 pilot doc & image)
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { createClient } from "@sanity/client";

const LANGS = ["en", "th", "hi", "vi", "es"];
const args = new Set(process.argv.slice(2));
const isApply = args.has("--apply");
const skipPilot = args.has("--skip-pilot");
const onlyArg = [...args].find((a) => a.startsWith("--only="));
const onlyModule = onlyArg ? onlyArg.split("=")[1] : "all";
const exportArg = [...args].find((a) => a.startsWith("--export="));
const exportPath = exportArg ? exportArg.slice("--export=".length) : "";

// 1. Load src/lib/content.ts directly via esbuild (single source of truth)
const tmpBundle = path.join(os.tmpdir(), `lufu-content-${Date.now()}.mjs`);
await build({
  entryPoints: [path.resolve("src/lib/content.ts")],
  bundle: true,
  format: "esm",
  platform: "node",
  outfile: tmpBundle,
});
const { LOCALES } = await import(pathToFileURL(tmpBundle).href);
fs.unlinkSync(tmpBundle);

function loc(getter) {
  const out = {};
  for (const l of LANGS) {
    const v = getter(LOCALES[l]);
    if (typeof v === "string" && v.trim()) out[l] = v.trim();
  }
  return out;
}

function ref(id) {
  return { _type: "reference", _ref: id };
}

// 2. Build deterministic documents by module
const docsByModule = {
  categories: [],
  products: [],
  varieties: [],
  solutions: [],
  turnkey: [],
  articles: [],
  faqs: [],
  pages: [],
  settings: [],
};

// Product Categories
docsByModule.categories.push(
  {
    _id: "productCategory-cultivation-machinery",
    _type: "productCategory",
    slug: { _type: "slug", current: "cultivation-machinery" },
    order: 10,
    name: {
      en: "Substrate & Bagging Machinery",
      th: "เครื่องจักรเตรียมวัสดุเพาะและอัดก้อน",
      hi: "सब्सट्रेट और बैगिंग मशीनरी",
      vi: "Máy móc giá thể & đóng bịch",
      es: "Maquinaria de Sustrato y Embolsado",
    },
  },
  {
    _id: "productCategory-post-harvest-machinery",
    _type: "productCategory",
    slug: { _type: "slug", current: "post-harvest-machinery" },
    order: 20,
    name: {
      en: "Post-Harvest Packaging Machinery",
      th: "เครื่องจักรบรรจุภัณฑ์หลังการเก็บเกี่ยว",
      hi: "पोस्ट-हार्वेस्ट पैकेजिंग मशीनरी",
      vi: "Máy đóng gói sau thu hoạch",
      es: "Maquinaria de Empaque Poscosecha",
    },
  }
);

// Varieties & Solutions
const enSolutions = LOCALES.en.solutions;
enSolutions.forEach((sol, idx) => {
  const varietyId = `variety-${sol.slug}`;
  const solutionId = `solution-${sol.slug}`;

  docsByModule.varieties.push({
    _id: varietyId,
    _type: "mushroomVariety",
    slug: { _type: "slug", current: sol.slug },
    order: (idx + 1) * 10,
    latinName: sol.latin,
    name: loc((b) => b.solutions[idx]?.name),
    summary: loc((b) => b.solutions[idx]?.summary),
  });

  const stepCount = sol.steps.length;
  const processSteps = [];
  for (let s = 0; s < stepCount; s++) {
    processSteps.push({
      _key: `step-${s + 1}`,
      ...loc((b) => b.solutions[idx]?.steps[s]),
    });
  }

  docsByModule.solutions.push({
    _id: solutionId,
    _type: "solution",
    slug: { _type: "slug", current: sol.slug },
    order: (idx + 1) * 10,
    isWide: Boolean(sol.isWide),
    variety: ref(varietyId),
    latinName: sol.latin,
    name: loc((b) => b.solutions[idx]?.name),
    summary: loc((b) => b.solutions[idx]?.summary),
    cultivationMethod: loc((b) => b.solutions[idx]?.method),
    processSteps,
    recommendedProducts: [
      ref("product-mushroom-bagging-machine"),
      ref("product-ring-and-cap-pressing-machine"),
      ref("product-fresh-mushroom-packaging-machine"),
    ],
    seoTitle: loc((b) => b.solutions[idx]?.seoTitle),
    seoDescription: loc((b) => b.solutions[idx]?.seoDesc),
  });
});

// Products (3 core machines)
const enProducts = LOCALES.en.products;
enProducts.forEach((prod, idx) => {
  const docId = `product-${prod.slug}`;
  const catRef =
    prod.slug === "fresh-mushroom-packaging-machine"
      ? ref("productCategory-post-harvest-machinery")
      : ref("productCategory-cultivation-machinery");

  const kfCount = prod.keyFunctions.length;
  const keyFunctions = [];
  for (let k = 0; k < kfCount; k++) {
    keyFunctions.push({
      _key: `kf-${k + 1}`,
      ...loc((b) => b.products[idx]?.keyFunctions[k]),
    });
  }

  docsByModule.products.push({
    _id: docId,
    _type: "product",
    code: prod.code,
    slug: { _type: "slug", current: prod.slug },
    order: (idx + 1) * 10,
    category: catRef,
    model: prod.modelLabel,
    capacity: prod.capacity,
    power: prod.power,
    dimensions: prod.dimensions,
    name: loc((b) => b.products[idx]?.name),
    stage: loc((b) => b.products[idx]?.stage),
    summary: loc((b) => b.products[idx]?.summary),
    keyFunctions,
    application: loc((b) => b.products[idx]?.application),
    input: loc((b) => b.products[idx]?.input),
    output: loc((b) => b.products[idx]?.output),
    relatedVarieties: [ref("variety-shiitake"), ref("variety-oyster-mushroom"), ref("variety-wood-ear")],
    relatedSolutions: [ref("solution-shiitake"), ref("solution-oyster-mushroom"), ref("solution-wood-ear")],
    seoTitle: loc((b) => b.products[idx]?.seoTitle),
    seoDescription: loc((b) => b.products[idx]?.seoDesc),
  });
});

// Turnkey Production Systems (3)
const enSystems = LOCALES.en.systemsUi.items;
enSystems.forEach((sys, idx) => {
  const stepCount = sys.steps.length;
  const processFlow = [];
  for (let s = 0; s < stepCount; s++) {
    processFlow.push({
      _key: `flow-${s + 1}`,
      ...loc((b) => b.systemsUi.items[idx]?.steps[s]),
    });
  }
  docsByModule.turnkey.push({
    _id: `turnkey-${sys.key}`,
    _type: "turnkeySolution",
    slug: { _type: "slug", current: sys.key },
    order: (idx + 1) * 10,
    systemType: sys.key === "bag" || sys.key === "bottle" || sys.key === "shelf" ? sys.key : "custom",
    numLabel: sys.num,
    title: loc((b) => b.systemsUi.items[idx]?.title),
    summary: loc((b) => b.systemsUi.items[idx]?.desc),
    processFlow,
    scopeNote: loc((b) => b.systemsUi.items[idx]?.note),
    includedProducts: [
      ref("product-mushroom-bagging-machine"),
      ref("product-ring-and-cap-pressing-machine"),
      ref("product-fresh-mushroom-packaging-machine"),
    ],
  });
});

// Article Categories + Document-level Multilingual Articles (3 x 5 = 15 docs)
const enArticles = LOCALES.en.articles;
enArticles.forEach((art, idx) => {
  const catSlug = `guide-cat-${idx + 1}`;
  const catId = `articleCategory-${catSlug}`;
  docsByModule.articles.push({
    _id: catId,
    _type: "articleCategory",
    slug: { _type: "slug", current: catSlug },
    order: (idx + 1) * 10,
    name: loc((b) => b.articles[idx]?.category),
  });

  for (const lang of LANGS) {
    const la = LOCALES[lang].articles[idx];
    if (!la) continue;
    docsByModule.articles.push({
      _id: `article-${lang}-${la.slug}`,
      _type: "article",
      language: lang,
      translationGroupId: la.slug,
      slug: { _type: "slug", current: la.slug },
      category: ref(catId),
      publishedAt: "2026-01-01T00:00:00.000Z",
      statusBadge: la.badge,
      title: la.title,
      summary: la.summary,
      outline: la.outline,
      relatedProducts: [ref("product-mushroom-bagging-machine")],
      seoTitle: la.seoTitle,
      seoDescription: la.seoDesc,
    });
  }
});

// FAQs (7)
LOCALES.en.faqs.forEach((_, idx) => {
  docsByModule.faqs.push({
    _id: `faq-${String(idx + 1).padStart(2, "0")}`,
    _type: "faq",
    order: (idx + 1) * 10,
    showOnHome: true,
    question: loc((b) => b.faqs[idx]?.q),
    answer: loc((b) => b.faqs[idx]?.a),
  });
});

// Singleton Pages
docsByModule.pages.push(
  {
    _id: "homePage",
    _type: "homePage",
    heroEyebrow: loc((b) => b.hero.eyebrow),
    heroTitlePart1: loc((b) => b.hero.h1Part1),
    heroTitlePart2: loc((b) => b.hero.h1Part2),
    heroSubtitle: loc((b) => b.hero.sub),
    heroIntro: loc((b) => b.hero.intro),
    productsTag: loc((b) => b.productsUi.tag),
    productsHeading: loc((b) => b.productsUi.h2),
    productsLead: loc((b) => b.productsUi.lead),
    solutionsHeading: loc((b) => b.solutionsUi.h2),
    whyHeading: loc((b) => b.whyUi.h2),
    finalCtaHeading: loc((b) => b.finalCta.h2),
    finalCtaDesc: loc((b) => b.finalCta.p),
  },
  {
    _id: "aboutPage",
    _type: "aboutPage",
    tag: loc((b) => b.whyUi.tag),
    heading: loc((b) => b.whyUi.h2),
    lead: loc((b) => b.whyUi.lead),
    companyStory: loc((b) => b.settings.companyIntro),
  },
  {
    _id: "contactPage",
    _type: "contactPage",
    tag: loc((b) => b.contactUi.tag),
    heading: loc((b) => b.contactUi.h1),
    lead: loc((b) => b.contactUi.lead),
    helpfulNote: loc((b) => b.contactUi.helpfulNote),
  },
  {
    _id: "legal-privacy",
    _type: "legalPage",
    pageKey: "privacy",
    title: loc((b) => b.footer.privacy),
    paragraphs: LOCALES.en.legal.privacyBody.map((_, i) => ({
      _key: `p-${i + 1}`,
      ...loc((b) => b.legal.privacyBody[i]),
    })),
  },
  {
    _id: "legal-cookie",
    _type: "legalPage",
    pageKey: "cookie",
    title: loc((b) => b.footer.cookie),
    paragraphs: LOCALES.en.legal.cookieBody.map((_, i) => ({
      _key: `p-${i + 1}`,
      ...loc((b) => b.legal.cookieBody[i]),
    })),
  },
  {
    _id: "legal-terms",
    _type: "legalPage",
    pageKey: "terms",
    title: loc((b) => b.footer.terms),
    paragraphs: LOCALES.en.legal.termsBody.map((_, i) => ({
      _key: `p-${i + 1}`,
      ...loc((b) => b.legal.termsBody[i]),
    })),
  }
);

// Global Settings Singleton
docsByModule.settings.push({
  _id: "siteSettings",
  _type: "siteSettings",
  brandName: LOCALES.en.settings.brandName,
  tagline: loc((b) => b.settings.tagline),
  businessEmail: LOCALES.en.settings.businessEmail,
  whatsappNumber: LOCALES.en.settings.whatsappNumber,
  companyAddress: LOCALES.en.settings.companyAddress,
  workingHours: LOCALES.en.settings.workingHours,
  companyIntro: loc((b) => b.settings.companyIntro),
  enabledLanguages: [...LANGS],
  ga4MeasurementId: LOCALES.en.settings.ga4MeasurementId || "",
});

// Select documents for current run
const selectedModules =
  onlyModule === "all" ? Object.keys(docsByModule) : [onlyModule];
let allDocs = [];
for (const m of selectedModules) {
  if (!docsByModule[m]) {
    console.error(`Unknown module: ${m}`);
    process.exit(1);
  }
  allDocs.push(...docsByModule[m]);
}
if (skipPilot) {
  allDocs = allDocs.filter((d) => d._id !== "product-mushroom-bagging-machine");
}

// 3. Translation completeness audit
let missingWarnings = 0;
for (const doc of allDocs) {
  for (const [k, v] of Object.entries(doc)) {
    if (v && typeof v === "object" && !Array.isArray(v) && ("en" in v)) {
      const missing = LANGS.filter((l) => !v[l]);
      if (missing.length > 0) {
        missingWarnings++;
        console.warn(`WARN [${doc._id}.${k}] missing: ${missing.join(", ")}`);
      }
    }
  }
}

console.log("=== LUFU CMS V1.0 MIGRATION SUMMARY ===");
console.log(`Mode: ${isApply ? "APPLY (LIVE WRITE)" : "DRY-RUN (NO WRITES)"}`);
console.log(`Modules: ${selectedModules.join(", ")}`);
for (const m of selectedModules) {
  console.log(`  - ${m}: ${docsByModule[m].length} docs`);
}
console.log(`Total documents queued: ${allDocs.length}`);
console.log(`Translation completeness warnings: ${missingWarnings}`);

if (exportPath) {
  const ndjson = allDocs.map((d) => JSON.stringify(d)).join("\n") + "\n";
  fs.writeFileSync(exportPath, ndjson, "utf8");
  console.log(`\nEXPORTED ${allDocs.length} docs to ${exportPath}`);
  process.exit(0);
}

if (!isApply) {
  console.log("\nDRY-RUN COMPLETE. No online dataset records were modified.");
  process.exit(0);
}

const token = process.env.SANITY_WRITE_TOKEN || "";
if (!token) {
  console.error("ERROR: SANITY_WRITE_TOKEN is required when using --apply.");
  process.exit(1);
}

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || "s91vrqab",
  dataset: process.env.SANITY_DATASET || "production",
  apiVersion: "2025-01-01",
  useCdn: false,
  token,
});

const tx = client.transaction();
for (const doc of allDocs) {
  tx.createOrReplace(doc);
}
await tx.commit();
console.log(`SUCCESS: Committed ${allDocs.length} idempotent documents to Sanity.`);
