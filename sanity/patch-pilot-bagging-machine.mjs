/**
 * Pilot Content Migration: Mushroom Bagging Machine (EQ-01) ONLY
 *
 * Run via:
 *   cd lufu-astro/sanity
 *   npx sanity exec patch-pilot-bagging-machine.mjs --with-user-token
 *
 * Scope guard:
 * - Touches ONLY `product-mushroom-bagging-machine` (preserves all other products untouched).
 * - Uses ONLY verified existing 5-language data (zero fabricated specs, prices, ratings, or certifications).
 * - Preserves existing uploaded `mainImage` and edited fields.
 */
import sanityCli from "sanity/cli";

const client = sanityCli.getCliClient({ apiVersion: "2025-01-01" });
const ref = (id) => ({ _type: "reference", _ref: id });

const docId = "product-mushroom-bagging-machine";
const exists = await client.fetch(`defined(*[_id == $id][0]._id)`, { id: docId });
if (!exists) {
  console.error(`Document ${docId} not found.`);
  process.exit(1);
}

await client
  .patch(docId)
  .set({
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
        en: "Sawdust & Substrate Mixing",
        th: "การผสมขี้เลื่อยและวัสดุเพาะ",
        hi: "बुरादा और सब्सट्रेट मिश्रण",
        vi: "Phối trộn mùn cưa và giá thể",
        es: "Mezclado de aserrín y sustrato",
      },
      currentProcess: {
        en: "Automatic Bag Filling (EQ-01)",
        th: "การอัดก้อนอัตโนมัติ (EQ-01)",
        hi: "स्वचालित बैग भरना (EQ-01)",
        vi: "Đóng bịch tự động (EQ-01)",
        es: "Embolsado automático (EQ-01)",
      },
      downstreamProcess: {
        en: "Ring & Cap Sealing → Autoclave Sterilization",
        th: "สวมคอปิดฝา → นึ่งฆ่าเชื้อแรงดันสูง",
        hi: "रिंग व कैप सीलिंग → ऑटोक्लेव स्टरलाइज़ेशन",
        vi: "Lồng cổ đóng nắp → Hấp thanh trùng áp suất cao",
        es: "Sellado con anillo y tapa → Esterilización en autoclave",
      },
      integrationSummary: {
        en: "Operates either as a standalone bag filling machine or integrated between substrate mixing and ring & cap sealing in commercial bag-cultivation lines.",
        th: "สามารถใช้งานแบบเครื่องเดี่ยวหรือเชื่อมต่อระหว่างเครื่องผสมวัสดุเพาะและเครื่องสวมคอปิดฝาในสายการผลิตก้อนเห็ดเชิงพาณิชย์",
        hi: "व्यावसायिक बैग-खेती लाइनों में स्वतंत्र मशीन के रूप में या सब्सट्रेट मिक्सिंग और रिंग-कैप सीलिंग के बीच एकीकृत होकर काम करती है।",
        vi: "Có thể vận hành độc lập hoặc kết nối trực tiếp giữa công đoạn phối trộn giá thể và lồng cổ đóng nắp trong dây chuyền trồng bịch thương mại.",
        es: "Funciona como máquina independiente o integrada entre el mezclado de sustrato y el sellado con anillo y tapa en líneas comerciales de cultivo en bolsa.",
      },
      relatedProducts: [
        { _key: "rp-1", ...ref("product-ring-and-cap-pressing-machine") },
      ],
    },
    supportHighlights: [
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
    ],
  })
  .commit();

console.log("✓ Pilot Mushroom Bagging Machine (EQ-01) updated cleanly in Sanity!");
