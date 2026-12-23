/**
 * Phase 1 Pilot Seed Script: Imports ONLY the single pilot product
 * (mushroom-bagging-machine) with all 5 launch languages into Sanity CMS.
 *
 * Usage (PowerShell):
 *   $env:SANITY_WRITE_TOKEN = "<your-editor-token>"
 *   node sanity/seed-pilot-product.mjs
 *
 * Never commit SANITY_WRITE_TOKEN to Git!
 */
import { createClient } from "@sanity/client";

const projectId = process.env.SANITY_PROJECT_ID || "s91vrqab";
const dataset = process.env.SANITY_DATASET || "production";
const token = process.env.SANITY_WRITE_TOKEN || "";

if (!token) {
  console.error("ERROR: Please set SANITY_WRITE_TOKEN in your terminal environment before running this script.");
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2025-01-01",
  useCdn: false,
  token,
});

const pilotProduct = {
  _id: "product-mushroom-bagging-machine",
  _type: "product",
  code: "EQ-01",
  slug: { _type: "slug", current: "mushroom-bagging-machine" },
  order: 10,
  model: "Equipment 01 · Model: To be confirmed",
  capacity: "To be confirmed",
  power: "To be confirmed",
  dimensions: "To be confirmed",
  stage: {
    en: "Substrate Filling",
    th: "การบรรจุวัสดุเพาะ",
    hi: "सब्सट्रेट भरना",
    vi: "Đóng bịch giá thể",
    es: "Llenado de Sustrato",
  },
  name: {
    en: "Mushroom Bagging Machine",
    th: "เครื่องอัดก้อนเห็ด",
    hi: "मशरूम बैगिंग मशीन",
    vi: "Máy đóng bịch nấm",
    es: "Embolsadora de Sustrato para Hongos",
  },
  summary: {
    en: "Substrate bag filling during cultivation preparation — fills prepared substrate into mushroom cultivation bags ahead of ring & cap fitting and sterilization.",
    th: "เครื่องอัดวัสดุเพาะลงถุงเห็ดในขั้นตอนเตรียมก้อน ก่อนเข้าสู่ขั้นตอนสวมคอปิดฝาและนึ่งฆ่าเชื้อ",
    hi: "खेती की तैयारी के दौरान तैयार सब्सट्रेट को मशरूम कल्टिवेशन बैग में समान रूप से भरने की मशीन।",
    vi: "Đóng giá thể đã phối trộn vào bịch trồng nấm trước công đoạn lồng cổ đóng nắp và thanh trùng.",
    es: "Llena sustrato preparado en bolsas de cultivo de forma uniforme antes de la colocación de anillo y tapa y la esterilización.",
  },
  keyFunctions: [
    {
      _key: "kf1",
      en: "Meters and fills substrate into cultivation bags",
      th: "ตวงและอัดวัสดุเพาะลงถุงเห็ดอย่างสม่ำเสมอ",
      hi: "कल्टिवेशन बैग में सब्सट्रेट को सटीक रूप से भरती है",
      vi: "Định lượng và đóng giá thể vào bịch trồng nấm đồng đều",
      es: "Dosifica y llena el sustrato de manera uniforme",
    },
    {
      _key: "kf2",
      en: "Supports consistent bag filling for the next process stage",
      th: "รองรับความสม่ำเสมอของน้ำหนักก้อนสำหรับขั้นตอนถัดไป",
      hi: "अगले चरण के लिए बैग की एकसमान गुणवत्ता सुनिश्चित करती है",
      vi: "Đảm bảo độ chặt ổn định cho công đoạn tiếp theo",
      es: "Garantiza consistencia para la siguiente etapa del proceso",
    },
  ],
  application: {
    en: "Bag cultivation — substrate preparation and bag filling",
    th: "ระบบเพาะแบบก้อน — การเตรียมวัสดุและอัดก้อนถุงเห็ด",
    hi: "बैग खेती — सब्सट्रेट तैयारी और बैग भरना",
    vi: "Trồng bịch — chuẩn bị giá thể và đóng bịch nấm",
    es: "Cultivo en bolsa — preparación y llenado de bolsas",
  },
  input: {
    en: "Prepared substrate and cultivation bags",
    th: "วัสดุเพาะที่ผสมแล้วและถุงเพาะเห็ด",
    hi: "तैयार सब्सट्रेट और मशरूम कल्टिवेशन बैग",
    vi: "Giá thể đã trộn và túi bịch trồng nấm",
    es: "Sustrato preparado y bolsas de cultivo",
  },
  output: {
    en: "Filled bags for ring/cap fitting and sterilization",
    th: "ก้อนเห็ดที่อัดแน่นพร้อมสวมคอปิดฝาและนึ่งฆ่าเชื้อ",
    hi: "रिंग/कैप सीलिंग और स्टरलाइज़ेशन के लिए भरे हुए बैग",
    vi: "Bịch nấm đã đóng sẵn sàng lồng cổ nắp và thanh trùng",
    es: "Bolsas llenas listas para anillo/tapa y esterilización",
  },
  seoTitle: {
    en: "Mushroom Bagging Machine — Substrate Filling Machine | LUFU",
    th: "เครื่องอัดก้อนเห็ด — เครื่องบรรจุวัสดุเพาะเห็ด | LUFU",
    hi: "मशरूम बैगिंग मशीन — सब्सट्रेट फिलिंग मशीन | LUFU",
    vi: "Máy đóng bịch nấm thương mại | LUFU",
    es: "Embolsadora de Sustrato para Hongos | LUFU",
  },
  seoDescription: {
    en: "Commercial mushroom bagging machine for consistent substrate filling into cultivation bags prior to sealing and sterilization.",
    th: "เครื่องอัดก้อนเห็ดเชิงพาณิชย์สำหรับการบรรจุวัสดุเพาะลงถุงเห็ดอย่างสม่ำเสมอก่อนปิดฝาและนึ่งฆ่าเชื้อ",
    hi: "व्यावसायिक मशरूम फार्मों के लिए एकसमान सब्सट्रेट बैग भरने वाली मशरूम बैगिंग मशीन।",
    vi: "Máy đóng bịch giá thể nấm giúp đóng bịch đều, nhanh và ổn định trước khi thanh trùng.",
    es: "Máquina embolsadora comercial para llenar sustrato de hongos de forma uniforme y eficiente.",
  },
};

try {
  const result = await client.createOrReplace(pilotProduct);
  console.log(`SUCCESS: Seeded pilot product "${result._id}" into ${projectId}/${dataset}`);
} catch (err) {
  console.error("FAILED to seed pilot product:", err?.message || err);
  process.exit(1);
}
