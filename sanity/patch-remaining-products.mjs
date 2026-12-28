/**
 * Standard 6-Section Rollout Migration: Remaining Products (EQ-02 & EQ-03)
 *
 * Run via:
 *   cd lufu-astro/sanity
 *   npx sanity exec patch-remaining-products.mjs --with-user-token
 *
 * Scope:
 * - Patches `product-ring-and-cap-pressing-machine` (EQ-02) and `product-fresh-mushroom-packaging-machine` (EQ-03)
 *   to match the approved EQ-01 European/Japanese 6-section industrial standard.
 * - Preserves all existing images, specs, names, summaries, and slugs (zero fabricated specs or placeholders).
 */
import sanityCli from "sanity/cli";

const client = sanityCli.getCliClient({ apiVersion: "2025-01-01" });
const ref = (id) => ({ _type: "reference", _ref: id });

const sharedSupportHighlights = [
  {
    _key: "sup-1",
    en: "Installation & commissioning coordination according to agreed order scope",
    th: "ประสานงานการติดตั้งและทดสอบเดินเครื่องตามขอบเขตคำสั่งซื้อที่ตกลงกัน",
    hi: "अनुबंधित ऑर्डर दायरे के अनुसार इंस्टॉलेशन और कमीशनिंग समन्वय",
    vi: "Hỗ trợ điều phối lắp đặt và chạy thử theo phạm vi đơn hàng đã thống nhất",
    es: "Coordinación de instalación y puesta en marcha según el alcance acordado",
  },
  {
    _key: "sup-2",
    en: "Operator training and routine maintenance guidance",
    th: "การฝึกอบรมผู้ปฏิบัติงานและคำแนะนำการบำรุงรักษาตามปกติ",
    hi: "ऑपरेटर प्रशिक्षण और नियमित रखरखाव मार्गदर्शन",
    vi: "Đào tạo vận hành và hướng dẫn bảo trì định kỳ",
    es: "Capacitación de operadores y guía de mantenimiento rutinario",
  },
  {
    _key: "sup-3",
    en: "Spare parts supply and ongoing technical support",
    th: "การจัดหาอะไหล่และการสนับสนุนทางเทคนิคอย่างต่อเนื่อง",
    hi: "स्पेयर पार्ट्स की आपूर्ति और निरंतर तकनीकी सहायता",
    vi: "Cung cấp phụ tùng thay thế và hỗ trợ kỹ thuật liên tục",
    es: "Suministro de repuestos y soporte técnico continuo",
  },
];

const updates = [
  {
    id: "product-ring-and-cap-pressing-machine",
    data: {
      category: ref("productCategory-cultivation-machinery"),
      relatedSolutions: [
        { _key: "sol-1", ...ref("solution-shiitake") },
        { _key: "sol-2", ...ref("solution-oyster-mushroom") },
        { _key: "sol-3", ...ref("solution-wood-ear") },
        { _key: "sol-4", ...ref("solution-king-oyster-mushroom") },
        { _key: "sol-5", ...ref("solution-antler-mushroom") },
      ],
      lineIntegration: {
        upstreamProcess: {
          en: "Automatic Bag Filling",
          th: "การอัดก้อนอัตโนมัติ",
          hi: "स्वचालित बैग भरना",
          vi: "Đóng bịch tự động",
          es: "Embolsado automático",
        },
        currentProcess: {
          en: "Ring & Cap Pressing (EQ-02)",
          th: "สวมคอและกดฝาปิดก้อน (EQ-02)",
          hi: "रिंग और कैप प्रेसिंग (EQ-02)",
          vi: "Lồng cổ và đóng nắp bịch (EQ-02)",
          es: "Prensado de anillo y tapa (EQ-02)",
        },
        downstreamProcess: {
          en: "Autoclave Sterilization → Clean Inoculation",
          th: "นึ่งฆ่าเชื้อแรงดันสูง → หยอดเชื้อปลอดเชื้อ",
          hi: "ऑटोक्लेव स्टरलाइज़ेशन → स्वच्छ इनोक्यूलेशन",
          vi: "Hấp thanh trùng áp suất cao → Cấy giống sạch",
          es: "Esterilización en autoclave → Inoculación limpia",
        },
        integrationSummary: {
          en: "Operates standalone or directly downstream of bag filling machines to secure collar rings and caps consistently before high-pressure sterilization.",
          th: "สามารถใช้งานแบบเครื่องเดี่ยวหรือเชื่อมต่อถัดจากเครื่องอัดก้อน เพื่อสวมคอและกดฝาให้แน่นสม่ำเสมอก่อนนึ่งฆ่าเชื้อ",
          hi: "उच्च दबाव स्टरलाइज़ेशन से पहले कॉलर रिंग और कैप को एकसमान सील करने के लिए स्वतंत्र रूप से या बैगिंग मशीन के ठीक बाद काम करती है।",
          vi: "Vận hành độc lập hoặc kết nối ngay sau máy đóng bịch để lồng cổ và ép nắp đồng đều trước khi đưa vào hấp thanh trùng.",
          es: "Opera de forma independiente o conectada tras la embolsadora para asegurar anillos y tapas antes de la esterilización en autoclave.",
        },
        relatedProducts: [
          { _key: "rp-1", ...ref("product-mushroom-bagging-machine") },
        ],
      },
      supportHighlights: sharedSupportHighlights,
    },
  },
  {
    id: "product-fresh-mushroom-packaging-machine",
    data: {
      category: ref("productCategory-post-harvest-machinery"),
      relatedSolutions: [
        { _key: "sol-1", ...ref("solution-shiitake") },
        { _key: "sol-2", ...ref("solution-oyster-mushroom") },
        { _key: "sol-3", ...ref("solution-wood-ear") },
        { _key: "sol-4", ...ref("solution-enoki-mushroom") },
        { _key: "sol-5", ...ref("solution-king-oyster-mushroom") },
        { _key: "sol-6", ...ref("solution-antler-mushroom") },
      ],
      lineIntegration: {
        upstreamProcess: {
          en: "Harvesting, Trimming & Grading",
          th: "การเก็บเกี่ยว ตัดแต่ง และคัดเกรด",
          hi: "कटाई, छंटाई और ग्रेडिंग",
          vi: "Thu hoạch, cắt tỉa và phân loại",
          es: "Cosecha, recorte y clasificación",
        },
        currentProcess: {
          en: "Fresh Mushroom Packaging (EQ-03)",
          th: "บรรจุภัณฑ์เห็ดสด (EQ-03)",
          hi: "ताज़ा मशरूम पैकेजिंग (EQ-03)",
          vi: "Đóng gói nấm tươi (EQ-03)",
          es: "Empaque de hongos frescos (EQ-03)",
        },
        downstreamProcess: {
          en: "Cold Storage & Cold-Chain Distribution",
          th: "ห้องเย็นและการกระจายสินค้าควบคุมอุณหภูมิ",
          hi: "कोल्ड स्टोरेज और कोल्ड-चेन वितरण",
          vi: "Bảo quản kho lạnh và phân phối chuỗi lạnh",
          es: "Almacenamiento en frío y distribución en cadena de frío",
        },
        integrationSummary: {
          en: "Operates at the post-harvest packing stage for fresh commercial mushrooms from both bag and bottle cultivation farms, supporting retail and wholesale distribution.",
          th: "ใช้งานในขั้นตอนบรรจุหลังการเก็บเกี่ยวสำหรับเห็ดสดเชิงพาณิชย์จากทั้งฟาร์มแบบก้อนและแบบขวด รองรับตลาดค้าปลีกและค้าส่ง",
          hi: "बैग और बॉटल दोनों फार्मों से प्राप्त ताज़ा मशरूम की कटाई-उपरांत पैकेजिंग के लिए उपयुक्त, खुदरा और थोक वितरण में सहायक।",
          vi: "Ứng dụng tại công đoạn đóng gói sau thu hoạch cho nấm tươi thương mại từ cả trang trại trồng bịch và trồng chai.",
          es: "Opera en la etapa de empaque poscosecha para hongos frescos comerciales procedentes de granjas de cultivo en bolsa o botella.",
        },
        relatedProducts: [],
      },
      supportHighlights: sharedSupportHighlights,
    },
  },
];

const tx = client.transaction();
for (const u of updates) {
  const exists = await client.fetch(`defined(*[_id == $id][0]._id)`, { id: u.id });
  if (!exists) {
    console.warn(`Skipped missing document: ${u.id}`);
    continue;
  }
  tx.patch(u.id, (p) => p.set(u.data));
}
await tx.commit();
console.log("✓ Standardized EQ-02 and EQ-03 cleanly in Sanity!");
