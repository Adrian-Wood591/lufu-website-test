/**
 * LUFU CMS V2.1 Idempotent Business Data Architecture Migration
 *
 * Run via:
 *   cd lufu-astro/sanity
 *   npx sanity exec migrate-v2-systems.mjs --with-user-token
 *
 * What it does safely & idempotently (zero invented specs/cases, zero data loss):
 * 1. Creates 4 reusable `cultivationSystem` documents (`bag`, `bottle`, `shelf`, `general`)
 *    from verified 5-language system names in src/lib/content.ts + explicit `defaultStages` refs.
 * 2. Patches `processStage` and `product` documents with explicit `cultivationSystemRefs`.
 * 3. Patches all 7 `solution` documents with `cultivationSystemRef` and variety-specific `stageLineup`:
 *    - Enoki (`solution-enoki-mushroom`): Bottle-cultivation 6-stage flow; removes bag-only machines
 *      (`Mushroom Bagging Machine` & `Ring & Cap Pressing Machine`), keeping ONLY verified compatible
 *      `Fresh Mushroom Packaging Machine` at Post-Harvest Packaging.
 *    - Other Mushroom Varieties (`solution-other-mushroom-varieties`): Removes forced bag-only recommendations
 *      so custom inquiries aren't misled.
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import sanityCli from "sanity/cli";

const LANGS = ["en", "th", "hi", "vi", "es"];
const client = sanityCli.getCliClient({ apiVersion: "2025-01-01" });

const tmpBundle = path.join(os.tmpdir(), `lufu-v21-content-${Date.now()}.mjs`);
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

function findSys(bundle, key) {
  return bundle.systemsUi.items.find((i) => i.key === key);
}

// 1. Reusable Cultivation System documents (4)
const cultivationSystems = [
  {
    _id: "cultivationSystem-bag",
    _type: "cultivationSystem",
    code: "SYS-BAG",
    systemKey: "bag",
    slug: { _type: "slug", current: "bag-cultivation" },
    order: 10,
    name: loc((b) => findSys(b, "bag")?.title),
    summary: loc((b) => findSys(b, "bag")?.desc),
    defaultStages: [
      { _key: "s1", ...ref("processStage-substrate-mixing") },
      { _key: "s2", ...ref("processStage-bag-filling") },
      { _key: "s3", ...ref("processStage-bag-sealing") },
      { _key: "s4", ...ref("processStage-sterilization") },
      { _key: "s5", ...ref("processStage-inoculation") },
      { _key: "s6", ...ref("processStage-cultivation") },
      { _key: "s7", ...ref("processStage-packaging") },
    ],
  },
  {
    _id: "cultivationSystem-bottle",
    _type: "cultivationSystem",
    code: "SYS-BOTTLE",
    systemKey: "bottle",
    slug: { _type: "slug", current: "bottle-cultivation" },
    order: 20,
    name: loc((b) => findSys(b, "bottle")?.title),
    summary: loc((b) => findSys(b, "bottle")?.desc),
    defaultStages: [
      { _key: "s1", ...ref("processStage-substrate-mixing") },
      { _key: "s2", ...ref("processStage-bottle-filling") },
      { _key: "s3", ...ref("processStage-sterilization") },
      { _key: "s4", ...ref("processStage-inoculation") },
      { _key: "s5", ...ref("processStage-cultivation") },
      { _key: "s6", ...ref("processStage-packaging") },
    ],
  },
  {
    _id: "cultivationSystem-shelf",
    _type: "cultivationSystem",
    code: "SYS-SHELF",
    systemKey: "shelf",
    slug: { _type: "slug", current: "shelf-cultivation" },
    order: 30,
    name: loc((b) => findSys(b, "shelf")?.title),
    summary: loc((b) => findSys(b, "shelf")?.desc),
    defaultStages: [
      { _key: "s1", ...ref("processStage-substrate-mixing") },
      { _key: "s2", ...ref("processStage-sterilization") },
      { _key: "s3", ...ref("processStage-inoculation") },
      { _key: "s4", ...ref("processStage-cultivation") },
      { _key: "s5", ...ref("processStage-packaging") },
    ],
  },
  {
    _id: "cultivationSystem-general",
    _type: "cultivationSystem",
    code: "SYS-GEN",
    systemKey: "general",
    slug: { _type: "slug", current: "general-post-harvest" },
    order: 40,
    name: loc((b) => findSys(b, "custom")?.title),
    summary: loc((b) => findSys(b, "custom")?.desc),
    defaultStages: [
      { _key: "s1", ...ref("processStage-substrate-mixing") },
      { _key: "s2", ...ref("processStage-sterilization") },
      { _key: "s3", ...ref("processStage-packaging") },
    ],
  },
];

console.log("1/4 Creating/updating 4 reusable cultivationSystem documents...");
const tx = client.transaction();
for (const doc of cultivationSystems) {
  tx.createOrReplace(doc);
}
await tx.commit();
console.log("  ✓ 4 cultivationSystem documents synced.");

console.log("2/4 Patching processStage, product & solution documents in one atomic transaction...");
const existingIds = new Set(
  await client.fetch(
    `*[_id in $ids]._id`,
    {
      ids: [
        "processStage-substrate-mixing",
        "processStage-bag-filling",
        "processStage-bag-sealing",
        "processStage-bottle-filling",
        "processStage-sterilization",
        "processStage-inoculation",
        "processStage-cultivation",
        "processStage-packaging",
        "product-mushroom-bagging-machine",
        "product-ring-and-cap-pressing-machine",
        "product-fresh-mushroom-packaging-machine",
        "solution-shiitake",
        "solution-oyster-mushroom",
        "solution-wood-ear",
        "solution-king-oyster-mushroom",
        "solution-antler-mushroom",
        "solution-enoki-mushroom",
        "solution-other-mushroom-varieties",
      ],
    }
  )
);

const patchTx = client.transaction();

const stageSysMap = {
  "processStage-substrate-mixing": ["cultivationSystem-bag", "cultivationSystem-bottle", "cultivationSystem-shelf"],
  "processStage-bag-filling": ["cultivationSystem-bag"],
  "processStage-bag-sealing": ["cultivationSystem-bag"],
  "processStage-bottle-filling": ["cultivationSystem-bottle"],
  "processStage-sterilization": ["cultivationSystem-bag", "cultivationSystem-bottle", "cultivationSystem-shelf"],
  "processStage-inoculation": ["cultivationSystem-bag", "cultivationSystem-bottle", "cultivationSystem-shelf"],
  "processStage-cultivation": ["cultivationSystem-bag", "cultivationSystem-bottle", "cultivationSystem-shelf"],
  "processStage-packaging": ["cultivationSystem-general", "cultivationSystem-bag", "cultivationSystem-bottle", "cultivationSystem-shelf"],
};
for (const [id, sysIds] of Object.entries(stageSysMap)) {
  if (!existingIds.has(id)) continue;
  patchTx.patch(id, (p) =>
    p.set({ cultivationSystemRefs: sysIds.map((sid, i) => ({ _key: `cs-${i + 1}`, ...ref(sid) })) })
  );
}

const prodSysMap = {
  "product-mushroom-bagging-machine": ["cultivationSystem-bag"],
  "product-ring-and-cap-pressing-machine": ["cultivationSystem-bag"],
  "product-fresh-mushroom-packaging-machine": ["cultivationSystem-general", "cultivationSystem-bag", "cultivationSystem-bottle", "cultivationSystem-shelf"],
};
for (const [id, sysIds] of Object.entries(prodSysMap)) {
  if (!existingIds.has(id)) continue;
  patchTx.patch(id, (p) =>
    p.set({ cultivationSystemRefs: sysIds.map((sid, i) => ({ _key: `cs-${i + 1}`, ...ref(sid) })) })
  );
}

const enokiBottleLineup = [
  { _key: "en-1", _type: "solutionStageItem", stage: ref("processStage-substrate-mixing"), products: [] },
  { _key: "en-2", _type: "solutionStageItem", stage: ref("processStage-bottle-filling"), products: [] },
  { _key: "en-3", _type: "solutionStageItem", stage: ref("processStage-sterilization"), products: [] },
  { _key: "en-4", _type: "solutionStageItem", stage: ref("processStage-inoculation"), products: [] },
  { _key: "en-5", _type: "solutionStageItem", stage: ref("processStage-cultivation"), products: [] },
  {
    _key: "en-6",
    _type: "solutionStageItem",
    stage: ref("processStage-packaging"),
    products: [{ _key: "p-1", ...ref("product-fresh-mushroom-packaging-machine") }],
  },
];

const solSystemRefMap = {
  "solution-shiitake": "cultivationSystem-bag",
  "solution-oyster-mushroom": "cultivationSystem-bag",
  "solution-wood-ear": "cultivationSystem-bag",
  "solution-king-oyster-mushroom": "cultivationSystem-bag",
  "solution-antler-mushroom": "cultivationSystem-bag",
  "solution-enoki-mushroom": "cultivationSystem-bottle",
  "solution-other-mushroom-varieties": "cultivationSystem-general",
};

for (const [id, sysId] of Object.entries(solSystemRefMap)) {
  if (!existingIds.has(id)) continue;
  patchTx.patch(id, (p) => {
    let q = p.set({ cultivationSystemRef: ref(sysId) });
    if (id === "solution-enoki-mushroom") {
      q = q.set({
        cultivationSystem: "bottle",
        stageLineup: enokiBottleLineup,
        recommendedProducts: [{ _key: "rp-1", ...ref("product-fresh-mushroom-packaging-machine") }],
      });
    } else if (id === "solution-other-mushroom-varieties") {
      q = q.set({
        cultivationSystem: "custom",
        recommendedProducts: [{ _key: "rp-1", ...ref("product-fresh-mushroom-packaging-machine") }],
      });
    }
    return q;
  });
}

await patchTx.commit();
console.log(`  ✓ Atomically patched ${existingIds.size} documents.`);
console.log("LUFU CMS V2.1 business data architecture migration complete!");
