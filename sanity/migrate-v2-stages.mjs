/**
 * LUFU CMS V2.0 Idempotent Migration Script (Phase 2 + Phase 3 seed)
 *
 * Run via:
 *   cd lufu-astro/sanity
 *   npx sanity exec migrate-v2-stages.mjs --with-user-token
 *
 * What it does safely & idempotently:
 * 1. Creates/updates 8 standard `processStage` documents using verified 5-language strings from src/lib/content.ts.
 * 2. Creates the 5 new listing page Singletons (`productsPage`, `solutionsPage`, `turnkeyPage`, `projectsPage`, `resourcesPage`)
 *    ONLY if missing (never overwrites manual Sanity edits).
 * 3. Patches the 3 existing `product` documents with `cultivationSystems` and `processStages` refs
 *    (preserves all existing uploaded photos, specs, and edited copy).
 * 4. Patches bag-cultivation `solution` documents with `cultivationSystem` and unified `stageLineup[]`
 *    referencing `processStage` + matching products (leaves Enoki bottle-cultivation equipment untouched as requested).
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import sanityCli from "sanity/cli";

const LANGS = ["en", "th", "hi", "vi", "es"];
const client = sanityCli.getCliClient({ apiVersion: "2025-01-01" });

// Load verified 5-language content from ../src/lib/content.ts
const tmpBundle = path.join(os.tmpdir(), `lufu-v2-content-${Date.now()}.mjs`);
await build({
  entryPoints: [path.resolve("../src/lib/content.ts")],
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

function findSol(bundle, slug) {
  return bundle.solutions.find((s) => s.slug === slug);
}

// 1. Standard Process Stages (8)
const processStages = [
  {
    _id: "processStage-substrate-mixing",
    _type: "processStage",
    code: "ST-01",
    slug: { _type: "slug", current: "substrate-mixing" },
    order: 10,
    applicableSystems: ["general"],
    name: loc((b) => findSol(b, "shiitake")?.steps?.[0]),
    shortLabel: loc((b) => findSol(b, "shiitake")?.steps?.[0]),
  },
  {
    _id: "processStage-bag-filling",
    _type: "processStage",
    code: "ST-02",
    slug: { _type: "slug", current: "bag-filling" },
    order: 20,
    applicableSystems: ["bag"],
    name: loc((b) => findSol(b, "shiitake")?.steps?.[1]),
    shortLabel: loc((b) => findSol(b, "shiitake")?.steps?.[1]),
  },
  {
    _id: "processStage-bag-sealing",
    _type: "processStage",
    code: "ST-03",
    slug: { _type: "slug", current: "bag-sealing" },
    order: 30,
    applicableSystems: ["bag"],
    name: loc((b) => findSol(b, "shiitake")?.steps?.[2]),
    shortLabel: loc((b) => findSol(b, "shiitake")?.steps?.[2]),
  },
  {
    _id: "processStage-bottle-filling",
    _type: "processStage",
    code: "ST-04",
    slug: { _type: "slug", current: "bottle-filling" },
    order: 40,
    applicableSystems: ["bottle"],
    name: loc((b) => findSol(b, "enoki-mushroom")?.steps?.[1]),
    shortLabel: loc((b) => findSol(b, "enoki-mushroom")?.steps?.[1]),
  },
  {
    _id: "processStage-sterilization",
    _type: "processStage",
    code: "ST-05",
    slug: { _type: "slug", current: "sterilization" },
    order: 50,
    applicableSystems: ["general"],
    name: loc((b) => findSol(b, "shiitake")?.steps?.[3]),
    shortLabel: loc((b) => findSol(b, "shiitake")?.steps?.[3]),
  },
  {
    _id: "processStage-inoculation",
    _type: "processStage",
    code: "ST-06",
    slug: { _type: "slug", current: "inoculation" },
    order: 60,
    applicableSystems: ["general"],
    name: loc((b) => findSol(b, "shiitake")?.steps?.[4]),
    shortLabel: loc((b) => findSol(b, "shiitake")?.steps?.[4]),
  },
  {
    _id: "processStage-cultivation",
    _type: "processStage",
    code: "ST-07",
    slug: { _type: "slug", current: "cultivation" },
    order: 70,
    applicableSystems: ["general"],
    name: loc((b) => findSol(b, "shiitake")?.steps?.[5]),
    shortLabel: loc((b) => findSol(b, "shiitake")?.steps?.[5]),
  },
  {
    _id: "processStage-packaging",
    _type: "processStage",
    code: "ST-08",
    slug: { _type: "slug", current: "packaging" },
    order: 80,
    applicableSystems: ["general"],
    name: loc((b) => b.products[2]?.stage),
    shortLabel: loc((b) => b.products[2]?.stage),
  },
];

// 2. Listing Page Singletons (5) - createIfNotExists
const listingPages = [
  {
    _id: "productsPage",
    _type: "productsPage",
    tag: loc((b) => b.productsUi.tag),
    heading: loc((b) => b.productsUi.h2),
    lead: loc((b) => b.productsUi.lead),
    note: loc((b) => b.productsUi.note),
    seo: {
      seoTitle: loc((b) => b.meta.productsTitle),
      seoDescription: loc((b) => b.meta.productsDesc),
    },
  },
  {
    _id: "solutionsPage",
    _type: "solutionsPage",
    tag: loc((b) => b.solutionsUi.tag),
    heading: loc((b) => b.solutionsUi.h2),
    lead: loc((b) => b.solutionsUi.lead),
    note: loc((b) => b.solutionsUi.note),
    seo: {
      seoTitle: loc((b) => b.meta.solutionsTitle),
      seoDescription: loc((b) => b.meta.solutionsDesc),
    },
  },
  {
    _id: "turnkeyPage",
    _type: "turnkeyPage",
    tag: loc((b) => b.processUi.tag),
    heading: loc((b) => b.paths.b.title),
    lead: loc((b) => b.processUi.lead),
    seo: {
      seoTitle: loc((b) => b.meta.turnkeyTitle),
      seoDescription: loc((b) => b.meta.turnkeyDesc),
    },
  },
  {
    _id: "projectsPage",
    _type: "projectsPage",
    tag: loc((b) => b.appsUi.tag),
    heading: loc((b) => b.appsUi.h2),
    lead: loc((b) => b.appsUi.lead),
    note: loc((b) => b.appsUi.notePrefix),
    seo: {
      seoTitle: loc((b) => b.meta.projectsTitle),
      seoDescription: loc((b) => b.meta.projectsDesc),
    },
  },
  {
    _id: "resourcesPage",
    _type: "resourcesPage",
    tag: loc((b) => b.resourcesUi.tag),
    heading: loc((b) => b.resourcesUi.h2),
    lead: loc((b) => b.resourcesUi.lead),
    seo: {
      seoTitle: loc((b) => b.meta.resourcesTitle),
      seoDescription: loc((b) => b.meta.resourcesDesc),
    },
  },
];

// 3. Execute transactions safely
console.log("1/4 Creating/updating 8 standard processStage documents...");
let tx = client.transaction();
for (const doc of processStages) {
  tx.createOrReplace(doc);
}
await tx.commit();
console.log("  ✓ 8 processStage documents synced.");

console.log("2/4 Seeding 5 listing page Singletons (createIfNotExists)...");
tx = client.transaction();
for (const doc of listingPages) {
  tx.createIfNotExists(doc);
}
await tx.commit();
console.log("  ✓ 5 listing page Singletons ready.");

console.log("3/4 Patching 3 core product documents with cultivationSystems & processStages...");
const productPatches = [
  {
    id: "product-mushroom-bagging-machine",
    cultivationSystems: ["bag"],
    processStages: [{ _key: "ps-1", ...ref("processStage-bag-filling") }],
  },
  {
    id: "product-ring-and-cap-pressing-machine",
    cultivationSystems: ["bag"],
    processStages: [{ _key: "ps-1", ...ref("processStage-bag-sealing") }],
  },
  {
    id: "product-fresh-mushroom-packaging-machine",
    cultivationSystems: ["general"],
    processStages: [{ _key: "ps-1", ...ref("processStage-packaging") }],
  },
];
for (const p of productPatches) {
  const exists = await client.fetch(`defined(*[_id == $id][0]._id)`, { id: p.id });
  if (exists) {
    await client
      .patch(p.id)
      .set({ cultivationSystems: p.cultivationSystems, processStages: p.processStages })
      .commit();
    console.log(`  ✓ Patched ${p.id}`);
  }
}

console.log("4/4 Patching solution documents with cultivationSystem & unified stageLineup...");
const bagLineup = [
  { _key: "st-1", _type: "solutionStageItem", stage: ref("processStage-substrate-mixing"), products: [] },
  {
    _key: "st-2",
    _type: "solutionStageItem",
    stage: ref("processStage-bag-filling"),
    products: [{ _key: "p-1", ...ref("product-mushroom-bagging-machine") }],
  },
  {
    _key: "st-3",
    _type: "solutionStageItem",
    stage: ref("processStage-bag-sealing"),
    products: [{ _key: "p-1", ...ref("product-ring-and-cap-pressing-machine") }],
  },
  { _key: "st-4", _type: "solutionStageItem", stage: ref("processStage-sterilization"), products: [] },
  { _key: "st-5", _type: "solutionStageItem", stage: ref("processStage-inoculation"), products: [] },
  { _key: "st-6", _type: "solutionStageItem", stage: ref("processStage-cultivation"), products: [] },
  {
    _key: "st-7",
    _type: "solutionStageItem",
    stage: ref("processStage-packaging"),
    products: [{ _key: "p-1", ...ref("product-fresh-mushroom-packaging-machine") }],
  },
];

const solutionUpdates = [
  { id: "solution-shiitake", cultivationSystem: "bag", stageLineup: bagLineup },
  { id: "solution-oyster-mushroom", cultivationSystem: "bag", stageLineup: bagLineup },
  { id: "solution-wood-ear", cultivationSystem: "bag", stageLineup: bagLineup },
  { id: "solution-king-oyster-mushroom", cultivationSystem: "bag_or_bottle", stageLineup: bagLineup },
  { id: "solution-antler-mushroom", cultivationSystem: "bag_or_bottle", stageLineup: bagLineup },
  // Enoki: only tag cultivationSystem = "bottle" for now per user request (leave equipment display to adjust later)
  { id: "solution-enoki-mushroom", cultivationSystem: "bottle" },
  { id: "solution-other-mushroom-varieties", cultivationSystem: "custom" },
];

for (const s of solutionUpdates) {
  const exists = await client.fetch(`defined(*[_id == $id][0]._id)`, { id: s.id });
  if (!exists) continue;
  const patch = client.patch(s.id).set({ cultivationSystem: s.cultivationSystem });
  if (s.stageLineup) {
    patch.setIfMissing({ stageLineup: s.stageLineup });
  }
  await patch.commit();
  console.log(`  ✓ Patched ${s.id}`);
}

console.log("LUFU CMS V2.0 Phase 2 migration complete!");
