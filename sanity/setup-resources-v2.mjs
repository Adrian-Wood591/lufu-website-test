/**
 * Setup LUFU Resources & Knowledge Center V2 in Sanity:
 * 1. Syncs the 5 standardized `articleCategory` documents (5 languages + Chinese adminLabelZh).
 * 2. Remaps existing article category references to the new 5 categories.
 * 3. Preserves unfinished outline-only articles as drafts (`drafts.<id>`) and unpublishes them
 *    so unfinished outlines never appear on the public website or sitemap.
 * 4. Removes legacy `articleCategory-guide-cat-1/2/3` once unreferenced.
 */
import sanityCli from "sanity/cli";

const client = sanityCli.getCliClient({ apiVersion: "2025-01-01" });
const ref = (id) => ({ _type: "reference", _ref: id });

const categories = [
  {
    _id: "articleCategory-factory-planning",
    _type: "articleCategory",
    adminLabelZh: "菇厂规划",
    slug: { _type: "slug", current: "factory-planning" },
    order: 10,
    name: {
      en: "Factory Planning",
      th: "การวางแผนโรงงานเห็ด",
      hi: "फैक्ट्री प्लानिंग",
      vi: "Quy hoạch nhà máy nấm",
      es: "Planificación de Plantas",
    },
    description: {
      en: "Commercial mushroom farm layout, capacity sizing, workshop flow, and turnkey project planning.",
      th: "การวางผังฟาร์มเห็ดเชิงพาณิชย์ การกำหนดกำลังการผลิต และการวางแผนโครงการครบวงจร",
      hi: "व्यावसायिक मशरूम फार्म लेआउट, क्षमता योजना और टर्नकी प्रोजेक्ट प्लानिंग।",
      vi: "Bố trí mặt bằng trang trại nấm, tính toán công suất và lập kế hoạch dự án trọn gói.",
      es: "Diseño de plantas comerciales de hongos, dimensionamiento de capacidad y planificación llave en mano.",
    },
  },
  {
    _id: "articleCategory-equipment-guides",
    _type: "articleCategory",
    adminLabelZh: "设备选型指南",
    slug: { _type: "slug", current: "equipment-guides" },
    order: 20,
    name: {
      en: "Equipment Guides",
      th: "คู่มือเลือกเครื่องจักร",
      hi: "उपकरण चयन गाइड",
      vi: "Hướng dẫn chọn thiết bị",
      es: "Guías de Equipos",
    },
    description: {
      en: "Technical selection criteria, specifications, and comparison guides for mushroom production machinery.",
      th: "เกณฑ์การเลือกซื้อ สเปกเทคนิค และการเปรียบเทียบเครื่องจักรผลิตเห็ด",
      hi: "मशरूम उत्पादन मशीनरी के लिए तकनीकी चयन मानदंड और तुलना गाइड।",
      vi: "Tiêu chí kỹ thuật, thông số và hướng dẫn so sánh máy móc sản xuất nấm.",
      es: "Criterios técnicos de selección, especificaciones y comparativas de maquinaria.",
    },
  },
  {
    _id: "articleCategory-cultivation-technology",
    _type: "articleCategory",
    adminLabelZh: "栽培技术",
    slug: { _type: "slug", current: "cultivation-technology" },
    order: 30,
    name: {
      en: "Cultivation Technology",
      th: "เทคโนโลยีการเพาะปลูก",
      hi: "खेती तकनीक",
      vi: "Công nghệ canh tác",
      es: "Tecnología de Cultivo",
    },
    description: {
      en: "Substrate formulation, bag and bottle cultivation methods, sterilization, and environmental control.",
      th: "สูตรวัสดุเพาะ วิธีการเพาะแบบก้อนและขวด การนึ่งฆ่าเชื้อ และการควบคุมสภาพแวดล้อม",
      hi: "सब्सट्रेट निर्माण, बैग और बॉटल खेती विधियाँ, स्टरलाइज़ेशन और पर्यावरण नियंत्रण।",
      vi: "Phối trộn giá thể, phương pháp trồng bịch và chai, thanh trùng và kiểm soát môi trường.",
      es: "Formulación de sustratos, métodos en bolsa y botella, esterilización y control ambiental.",
    },
  },
  {
    _id: "articleCategory-production-optimization",
    _type: "articleCategory",
    adminLabelZh: "生产优化",
    slug: { _type: "slug", current: "production-optimization" },
    order: 40,
    name: {
      en: "Production Optimization",
      th: "การเพิ่มประสิทธิภาพการผลิต",
      hi: "उत्पादन अनुकूलन",
      vi: "Tối ưu hóa sản xuất",
      es: "Optimización de Producción",
    },
    description: {
      en: "Line throughput balancing, automation upgrades, contamination reduction, and operational efficiency.",
      th: "การปรับสมดุลสายการผลิต การยกระดับระบบอัตโนมัติ และการลดอัตราการปนเปื้อน",
      hi: "लाइन थ्रूपुट संतुलन, ऑटोमेशन अपग्रेड और परिचालन दक्षता में सुधार।",
      vi: "Cân bằng công suất dây chuyền, nâng cấp tự động hóa và giảm tỷ lệ nhiễm mốc.",
      es: "Equilibrio de líneas, automatización, reducción de contaminación y eficiencia operativa.",
    },
  },
  {
    _id: "articleCategory-industry-insights",
    _type: "articleCategory",
    adminLabelZh: "行业洞察",
    slug: { _type: "slug", current: "industry-insights" },
    order: 50,
    name: {
      en: "Industry Insights",
      th: "ข้อมูลเชิงลึกอุตสาหกรรม",
      hi: "उद्योग अंतर्दृष्टि",
      vi: "Góc nhìn ngành nấm",
      es: "Perspectivas del Sector",
    },
    description: {
      en: "Commercial mushroom market trends, regional cultivation practices, and industrial manufacturing developments.",
      th: "แนวโน้มตลาดเห็ดเชิงพาณิชย์ และพัฒนาการของอุตสาหกรรมเครื่องจักรเพาะเห็ด",
      hi: "व्यावसायिक मशरूम बाज़ार के रुझान और औद्योगिक विकास की जानकारी।",
      vi: "Xu hướng thị trường nấm thương mại và phát triển công nghiệp trồng nấm.",
      es: "Tendencias del mercado comercial de hongos y desarrollo industrial.",
    },
  },
];

const LEGACY_CAT_MAP = {
  "articleCategory-guide-cat-1": "articleCategory-equipment-guides",
  "articleCategory-guide-cat-2": "articleCategory-production-optimization",
  "articleCategory-guide-cat-3": "articleCategory-factory-planning",
};

console.log("1/4 Creating 5 standardized Resource Categories...");
let tx = client.transaction();
for (const c of categories) {
  tx.createOrReplace(c);
}
await tx.commit();
console.log("  ✓ 5 Resource Categories synced.");

console.log("2/4 Inspecting existing articles (preserving outlines as drafts)...");
const allArticles = await client.fetch(`*[_type == "article"]`);
console.log(`  Found ${allArticles.length} article documents (published + drafts).`);

tx = client.transaction();
let convertedToDraft = 0;
let remappedCats = 0;

for (const doc of allArticles) {
  const isDraft = doc._id.startsWith("drafts.");
  const hasRealBody = Array.isArray(doc.body) && doc.body.length > 0;
  const oldCatRef = doc.category?._ref;
  const newCatId = oldCatRef && LEGACY_CAT_MAP[oldCatRef] ? LEGACY_CAT_MAP[oldCatRef] : null;

  if (!isDraft && !hasRealBody) {
    // Unfinished technical outline: preserve full original content in drafts.<id> and unpublish
    const draftId = `drafts.${doc._id}`;
    const { _rev, _createdAt, _updatedAt, ...rest } = doc;
    const draftDoc = {
      ...rest,
      _id: draftId,
      ...(newCatId ? { category: ref(newCatId) } : {}),
    };
    tx.createOrReplace(draftDoc);
    tx.delete(doc._id);
    convertedToDraft += 1;
    if (newCatId) remappedCats += 1;
  } else if (newCatId) {
    tx.patch(doc._id, (p) => p.set({ category: ref(newCatId) }));
    remappedCats += 1;
  }
}

if (convertedToDraft > 0 || remappedCats > 0) {
  await tx.commit();
}
console.log(`  ✓ Converted ${convertedToDraft} unfinished outline articles to Drafts (preserved intact).`);
console.log(`  ✓ Remapped ${remappedCats} legacy category references.`);

console.log("3/4 Cleaning up 3 legacy articleCategory documents...");
tx = client.transaction();
for (const oldId of Object.keys(LEGACY_CAT_MAP)) {
  tx.delete(oldId);
  tx.delete(`drafts.${oldId}`);
}
await tx.commit();
console.log("  ✓ Legacy categories cleaned up.");

console.log("4/4 Updating `resourcesPage` singleton heading/subtitle...");
await client
  .transaction()
  .createIfNotExists({ _id: "resourcesPage", _type: "resourcesPage" })
  .patch("resourcesPage", (p) =>
    p.set({
      heading: {
        en: "Resources",
        th: "คลังความรู้และข้อมูลเทคนิค (Resources)",
        hi: "संसाधन और ज्ञान केंद्र (Resources)",
        vi: "Tài nguyên & Kiến thức (Resources)",
        es: "Recursos Técnicos",
      },
      lead: {
        en: "Practical insights into mushroom cultivation, equipment selection, factory planning, and commercial production.",
        th: "ข้อมูลเชิงลึกที่ใช้งานได้จริงด้านการเพาะเห็ด การเลือกเครื่องจักร การวางแผนโรงงาน และการผลิตเชิงพาณิชย์",
        hi: "मशरूम की खेती, उपकरण चयन, फैक्ट्री प्लानिंग और व्यावसायिक उत्पादन पर व्यावहारिक जानकारी।",
        vi: "Kiến thức thực tiễn về canh tác nấm, chọn thiết bị, quy hoạch nhà máy và sản xuất thương mại.",
        es: "Información práctica sobre cultivo de hongos, selección de equipos, planificación de plantas y producción comercial.",
      },
    })
  )
  .commit();
console.log("  ✓ `resourcesPage` updated.");
console.log("✓ LUFU Resources & Knowledge Center V2 ready in Sanity!");
