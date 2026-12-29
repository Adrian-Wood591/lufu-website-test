/**
 * Populate `adminLabelZh` across all existing Sanity Studio documents
 * so non-English administrators see clear Chinese + English labels in every list and dropdown.
 * Never affects frontend public pages.
 */
import sanityCli from "sanity/cli";

const client = sanityCli.getCliClient({ apiVersion: "2025-01-01" });

const BY_ID_OR_SLUG = {
  // 1. Product Categories (6)
  "substrate-preparation": "原料及培养料处理",
  "bag-cultivation-equipment": "袋栽制棒设备",
  "bottle-cultivation-equipment": "瓶栽生产设备",
  "sterilization-and-inoculation": "灭菌及接种设备",
  "fruiting-and-climate-equipment": "培养及出菇环境设备",
  "harvesting-and-packaging": "采收及包装设备",

  // 2. Products (3)
  "mushroom-bagging-machine": "蘑菇装袋机",
  "ring-and-cap-pressing-machine": "套环压盖机",
  "fresh-mushroom-packaging-machine": "鲜蘑菇包装机",

  // 3. Cultivation Systems
  "bag-cultivation-system": "袋栽系统",
  "bottle-cultivation-system": "瓶栽工厂化系统",
  "shelf-cultivation-system": "菇架/床架系统",
  "general-cultivation-system": "通用/混合系统",
  "bag": "袋栽系统",
  "bottle": "瓶栽工厂化系统",
  "shelf": "菇架/床架系统",
  "general": "通用/混合系统",

  // 4. Mushroom Varieties & Solutions
  "shiitake": "香菇",
  "oyster-mushroom": "平菇",
  "wood-ear": "黑木耳",
  "enoki-mushroom": "金针菇",
  "king-oyster-mushroom": "杏鲍菇",
  "lions-mane-mushroom": "猴头菇",
  "other-mushroom-varieties": "其他食用菌品种",

  // 5. Standard Process Stages
  "substrate-mixing": "原料混合搅拌",
  "substrate-preparation-stage": "培养料配制",
  "bag-filling": "自动装袋",
  "substrate-bagging": "自动装袋",
  "ring-cap-sealing": "套环压盖封口",
  "bag-sealing": "袋口密封",
  "bottle-filling": "自动装瓶",
  "bottle-capping": "自动压盖封瓶",
  "sterilization": "高压蒸汽灭菌",
  "high-pressure-sterilization": "高压蒸汽灭菌",
  "cooling": "冷却降温",
  "cooling-inoculation": "冷却与洁净接种",
  "inoculation": "洁净接种",
  "incubation": "养菌培养",
  "incubation-fruiting": "发菌与出菇管理",
  "fruiting": "出菇管理",
  "harvesting": "采收分拣",
  "post-harvest-packaging": "采后鲜菇包装",
  "fresh-packaging": "鲜菇包装",
  "bottle-scraping": "搔菌处理",
  "bottle-emptying-washing": "挖瓶与洗瓶回收",

  // 6. Turnkey Solutions
  "bag-cultivation-turnkey": "袋栽整厂交钥匙方案",
  "bottle-cultivation-turnkey": "瓶栽工厂化整厂方案",
  "shelf-cultivation-turnkey": "菇架/床架整厂方案",
  "custom-turnkey": "定制化整厂方案",

  // 7. Article Categories
  "equipment-guide": "设备选型指南",
  "production-line": "生产线工艺指南",
  "farm-planning": "菇厂规划指南",
  "equipment-selection": "设备选型指南",
  "production-process": "生产工艺与流程",
  "industry-guides": "行业技术指南",
  "cultivation-guides": "栽培技术指南",
};

const EXACT_ID_OVERRIDES = {
  "processStage-packaging": "采后鲜菇包装",
  "articleCategory-guide-cat-1": "设备选型指南",
  "articleCategory-guide-cat-2": "生产线工艺指南",
  "articleCategory-guide-cat-3": "菇厂规划指南",
  "turnkey-bag": "袋栽整厂交钥匙方案",
  "turnkey-bottle": "瓶栽工厂化整厂方案",
  "turnkey-shelf": "菇架/床架整厂方案",
  "turnkey-line": "定制化整厂方案",
};

function guessZhLabel(doc) {
  const slug = doc.slug?.current || "";
  if (slug && BY_ID_OR_SLUG[slug]) return BY_ID_OR_SLUG[slug];

  const key = doc.systemKey || doc.systemType || "";
  if (doc._type === "cultivationSystem" && BY_ID_OR_SLUG[key]) return BY_ID_OR_SLUG[key];
  if (doc._type === "turnkeySolution") {
    if (key === "bag") return "袋栽整厂交钥匙方案";
    if (key === "bottle") return "瓶栽工厂化整厂方案";
    if (key === "shelf") return "菇架/床架整厂方案";
    if (key === "custom") return "定制化整厂方案";
  }

  const en = (doc.name?.en || doc.title?.en || doc.question?.en || "").toLowerCase();
  if (en.includes("bagging")) return "蘑菇装袋机";
  if (en.includes("ring") && en.includes("cap")) return "套环压盖机";
  if (en.includes("packaging")) return "鲜蘑菇包装机";
  if (en.includes("mix")) return "原料混合搅拌";
  if (en.includes("steriliz")) return "高压蒸汽灭菌";
  if (en.includes("inoculat")) return "洁净接种";
  if (en.includes("incubat")) return "发菌培养";
  if (en.includes("fruit")) return "出菇管理";
  if (en.includes("cool")) return "冷却降温";
  if (en.includes("bottle") && en.includes("fill")) return "自动装瓶";
  if (en.includes("bottle") && en.includes("cap")) return "自动压盖封瓶";
  if (en.includes("harvest")) return "采收与包装";
  if (en.includes("scrape") || en.includes("scraping")) return "搔菌处理";
  if (en.includes("wash") || en.includes("empty")) return "挖瓶与洗瓶回收";

  // FAQ keyword helpers
  if (doc._type === "faq") {
    if (en.includes("variety") || en.includes("varieties") || en.includes("mushroom")) return "常见问答 · 适用菌种与设备匹配";
    if (en.includes("turnkey") || en.includes("farm") || en.includes("plan")) return "常见问答 · 整厂规划与交付范围";
    if (en.includes("voltage") || en.includes("power") || en.includes("custom")) return "常见问答 · 电压与定制配置";
    if (en.includes("install") || en.includes("train") || en.includes("support") || en.includes("after")) return "常见问答 · 安装培训与售后支持";
    if (en.includes("quote") || en.includes("price") || en.includes("order") || en.includes("lead")) return "常见问答 · 报价与交期说明";
    return `常见问答 #${doc.order ?? ""}`.trim();
  }

  return "";
}

const docs = await client.fetch(
  `*[_type in [
    "productCategory",
    "product",
    "cultivationSystem",
    "processStage",
    "mushroomVariety",
    "solution",
    "turnkeySolution",
    "projectCase",
    "articleCategory",
    "faq",
    "resourceItem",
    "equipmentDemo"
  ]]{
    _id,
    _type,
    adminLabelZh,
    slug,
    code,
    order,
    systemKey,
    systemType,
    name,
    title,
    question
  }`
);

console.log(`Found ${docs.length} documents across managed collections.`);
const tx = client.transaction();
let updated = 0;
const unmatched = [];

for (const doc of docs) {
  if (EXACT_ID_OVERRIDES[doc._id]) {
    if (doc.adminLabelZh !== EXACT_ID_OVERRIDES[doc._id]) {
      tx.patch(doc._id, (p) => p.set({ adminLabelZh: EXACT_ID_OVERRIDES[doc._id] }));
      updated += 1;
      console.log(`  ~ [${doc._type}] ${doc._id} => ${EXACT_ID_OVERRIDES[doc._id]}`);
    }
    continue;
  }
  if (doc.adminLabelZh && doc.adminLabelZh.trim()) continue;
  const zh = guessZhLabel(doc);
  if (zh) {
    tx.patch(doc._id, (p) => p.set({ adminLabelZh: zh }));
    updated += 1;
    console.log(`  + [${doc._type}] ${doc._id} => ${zh}`);
  } else {
    unmatched.push({ _id: doc._id, _type: doc._type, en: doc.name?.en || doc.title?.en || doc.question?.en || "" });
  }
}

if (updated > 0) {
  await tx.commit();
  console.log(`\n✓ Updated ${updated} documents with Chinese admin helper labels.`);
} else {
  console.log("\n✓ All documents already have Chinese admin helper labels.");
}

if (unmatched.length > 0) {
  console.log("\nUnmatched documents:");
  for (const u of unmatched) {
    console.log(`  - [${u._type}] ${u._id}: ${u.en}`);
  }
}
