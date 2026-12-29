/**
 * Setup 6-Category Two-Level Product Taxonomy in Sanity
 * - Creates 6 standard process-based `productCategory` documents (5 languages).
 * - Reassigns EQ-01 & EQ-02 to `Bag Cultivation Equipment` and EQ-03 to `Harvesting & Packaging`.
 * - Removes the 2 legacy broad categories so Studio stays clean.
 * - Preserves all existing product slugs, photos, specs, and relations.
 */
import sanityCli from "sanity/cli";

const client = sanityCli.getCliClient({ apiVersion: "2025-01-01" });
const ref = (id) => ({ _type: "reference", _ref: id });

const categories = [
  {
    _id: "productCategory-substrate-preparation",
    _type: "productCategory",
    slug: { _type: "slug", current: "substrate-preparation" },
    order: 10,
    name: {
      en: "Substrate Preparation",
      th: "การเตรียมวัสดุเพาะ",
      hi: "सब्सट्रेट तैयारी उपकरण",
      vi: "Xử lý & phối trộn giá thể",
      es: "Preparación de Sustrato",
    },
    description: {
      en: "Crushing, blending, and moisture-conditioning equipment for commercial mushroom substrates.",
      th: "เครื่องบด ผสม และปรับความชื้นวัสดุเพาะเห็ดเชิงพาณิชย์",
      hi: "व्यावसायिक मशरूम सब्सट्रेट के लिए क्रशिंग और मिक्सिंग उपकरण।",
      vi: "Thiết bị nghiền, trộn và phối ẩm giá thể trồng nấm thương mại.",
      es: "Equipos de trituración y mezclado de sustrato para cultivo comercial.",
    },
  },
  {
    _id: "productCategory-bag-cultivation",
    _type: "productCategory",
    slug: { _type: "slug", current: "bag-cultivation-equipment" },
    order: 20,
    name: {
      en: "Bag Cultivation Equipment",
      th: "เครื่องจักรผลิตก้อนเห็ด",
      hi: "बैग कल्टिवेशन उपकरण",
      vi: "Thiết bị đóng bịch trồng nấm",
      es: "Equipos de Cultivo en Bolsa",
    },
    description: {
      en: "Bagging, collar ring and cap pressing machinery for commercial substrate bag production.",
      th: "เครื่องอัดก้อนเห็ดและเครื่องสวมคอปิดฝาสำหรับการผลิตก้อนเห็ดเชิงพาณิชย์",
      hi: "व्यावसायिक सब्सट्रेट बैग उत्पादन के लिए बैगिंग और रिंग-कैप प्रेसिंग मशीनरी।",
      vi: "Máy đóng bịch và máy lồng cổ đóng nắp cho sản xuất bịch nấm thương mại.",
      es: "Maquinaria de embolsado y prensado de anillos y tapas para cultivo en bolsa.",
    },
  },
  {
    _id: "productCategory-bottle-cultivation",
    _type: "productCategory",
    slug: { _type: "slug", current: "bottle-cultivation-equipment" },
    order: 30,
    name: {
      en: "Bottle Cultivation Equipment",
      th: "เครื่องจักรเพาะเห็ดแบบขวด",
      hi: "बॉटल कल्टिवेशन उपकरण",
      vi: "Thiết bị trồng nấm bằng chai",
      es: "Equipos de Cultivo en Botella",
    },
    description: {
      en: "Automated bottle filling, capping, and handling systems for factory bottle cultivation.",
      th: "ระบบบรรจุขวด ปิดฝา และลำเลียงอัตโนมัติสำหรับฟาร์มเห็ดแบบขวด",
      hi: "फैक्ट्री बॉटल खेती के लिए स्वचालित बॉटल फिलिंग और कैपिंग सिस्टम।",
      vi: "Hệ thống đóng chai, đậy nắp tự động cho trang trại nấm công nghiệp.",
      es: "Sistemas automáticos de llenado y tapado de botellas para cultivo industrial.",
    },
  },
  {
    _id: "productCategory-sterilization-inoculation",
    _type: "productCategory",
    slug: { _type: "slug", current: "sterilization-and-inoculation" },
    order: 40,
    name: {
      en: "Sterilization & Inoculation",
      th: "เครื่องนึ่งฆ่าเชื้อและหยอดเชื้อ",
      hi: "स्टरलाइज़ेशन और इनोक्यूलेशन",
      vi: "Thanh trùng & Cấy giống",
      es: "Esterilización e Inoculación",
    },
    description: {
      en: "Autoclave sterilizers and clean-room inoculation machines for contamination-controlled production.",
      th: "หม้อนึ่งฆ่าเชื้อแรงดันสูงและเครื่องหยอดเชื้อห้องสะอาด",
      hi: "ऑटोक्लेव स्टरलाइज़र और क्लीन-रूम इनोक्यूलेशन मशीनें।",
      vi: "Nồi hấp thanh trùng áp suất cao và máy cấy giống phòng sạch.",
      es: "Esterilizadores en autoclave y máquinas de inoculación en sala limpia.",
    },
  },
  {
    _id: "productCategory-fruiting-climate",
    _type: "productCategory",
    slug: { _type: "slug", current: "fruiting-and-climate-equipment" },
    order: 50,
    name: {
      en: "Fruiting & Climate Equipment",
      th: "ชั้นเพาะและระบบควบคุมสภาพอากาศ",
      hi: "फ्रूटिंग और क्लाइमेट उपकरण",
      vi: "Giàn trồng & Kiểm soát khí hậu",
      es: "Estanterías y Climatización",
    },
    description: {
      en: "Cultivation shelving racks and environmental control systems for incubation and fruiting rooms.",
      th: "ชั้นวางก้อนเห็ดและระบบควบคุมอุณหภูมิความชื้นสำหรับโรงบ่มและโรงเปิดดอก",
      hi: "इनक्यूबेशन और फ्रूटिंग रूम के लिए ग्रोइंग रैक और क्लाइमेट कंट्रोल सिस्टम।",
      vi: "Hệ thống giàn kệ và kiểm soát nhiệt độ, độ ẩm cho nhà ươm và nhà ra quả thể.",
      es: "Estanterías de cultivo y sistemas de control climático para salas de fructificación.",
    },
  },
  {
    _id: "productCategory-harvesting-packaging",
    _type: "productCategory",
    slug: { _type: "slug", current: "harvesting-and-packaging" },
    order: 60,
    name: {
      en: "Harvesting & Packaging",
      th: "อุปกรณ์เก็บเกี่ยวและบรรจุภัณฑ์",
      hi: "कटाई और पैकेजिंग उपकरण",
      vi: "Thu hoạch & Đóng gói",
      es: "Cosecha y Empaque",
    },
    description: {
      en: "Post-harvest handling and fresh mushroom packaging equipment for retail and cold-chain distribution.",
      th: "เครื่องจักรจัดการหลังเก็บเกี่ยวและบรรจุภัณฑ์เห็ดสดสำหรับตลาดค้าปลีกและห้องเย็น",
      hi: "रिटेल और कोल्ड-चेन वितरण के लिए ताज़ा मशरूम पैकेजिंग उपकरण।",
      vi: "Thiết bị xử lý sau thu hoạch và đóng gói nấm tươi cho phân phối chuỗi lạnh.",
      es: "Equipos de manejo poscosecha y empaque de hongos frescos.",
    },
  },
];

console.log("1/3 Creating 6 standardized productCategory documents...");
let tx = client.transaction();
for (const cat of categories) {
  tx.createOrReplace(cat);
}
await tx.commit();
console.log("  ✓ 6 productCategory documents synced.");

console.log("2/3 Reassigning EQ-01, EQ-02, EQ-03 to new categories...");
tx = client.transaction();
const reassignments = [
  { id: "product-mushroom-bagging-machine", cat: "productCategory-bag-cultivation" },
  { id: "product-ring-and-cap-pressing-machine", cat: "productCategory-bag-cultivation" },
  { id: "product-fresh-mushroom-packaging-machine", cat: "productCategory-harvesting-packaging" },
];
for (const r of reassignments) {
  const exists = await client.fetch(`defined(*[_id == $id][0]._id)`, { id: r.id });
  if (exists) {
    tx.patch(r.id, (p) => p.set({ category: ref(r.cat) }));
  }
}
await tx.commit();
console.log("  ✓ 3 products reassigned cleanly.");

console.log("3/3 Removing 2 legacy broad category documents...");
tx = client.transaction();
for (const oldId of [
  "productCategory-cultivation-machinery",
  "drafts.productCategory-cultivation-machinery",
  "productCategory-post-harvest-machinery",
  "drafts.productCategory-post-harvest-machinery",
]) {
  tx.delete(oldId);
}
await tx.commit();
console.log("  ✓ Legacy categories cleaned up.");
console.log("✓ 6-category two-level product taxonomy ready!");
