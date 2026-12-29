/**
 * Sync the rebuilt 6-module About Us copy (5 languages) to Sanity `aboutPage` singleton.
 * Preserves any uploaded photos and SEO fields.
 */
import sanityCli from "sanity/cli";

const client = sanityCli.getCliClient({ apiVersion: "2025-01-01" });

const payload = {
  tag: {
    en: "ABOUT LUFU",
    th: "เกี่ยวกับ LUFU",
    hi: "LUFU के बारे में",
    vi: "VỀ LUFU",
    es: "ACERCA DE LUFU",
  },
  heading: {
    en: "Your Partner in Modern Mushroom Production",
    th: "พันธมิตรของคุณในการผลิตเห็ดสมัยใหม่",
    hi: "आधुनिक मशरूम उत्पादन में आपका विश्वसनीय भागीदार",
    vi: "Đối tác của bạn trong sản xuất nấm hiện đại",
    es: "Su socio en la producción moderna de hongos",
  },
  lead: {
    en: "From standalone machinery to integrated commercial mushroom production systems",
    th: "ตั้งแต่เครื่องจักรเดี่ยวไปจนถึงระบบการผลิตเห็ดเชิงพาณิชย์แบบครบวงจร",
    hi: "एकल मशीनों से लेकर एकीकृत व्यावसायिक मशरूम उत्पादन प्रणालियों तक",
    vi: "Từ máy móc đơn lẻ đến hệ thống sản xuất nấm thương mại tích hợp",
    es: "Desde maquinaria individual hasta sistemas integrados de producción comercial de hongos",
  },
  companyStory: {
    en: [
      "LUFU is a China-based provider of integrated mushroom production equipment and solutions, serving commercial mushroom growers, farm operators and project developers.",
      "Drawing on China's established mushroom industry and equipment manufacturing capabilities, we focus on equipment supply, production line integration and project coordination, from individual machines to complete mushroom cultivation systems.",
      "Our approach is to develop practical solutions based on each customer's mushroom varieties, cultivation methods, production capacity, facility conditions and automation requirements.",
    ].join("\n\n"),
    th: [
      "LUFU เป็นผู้ให้บริการเครื่องจักรและโซลูชันการผลิตเห็ดแบบครบวงจรจากประเทศจีน เพื่อรองรับผู้เพาะเห็ดเชิงพาณิชย์ ผู้ประกอบการฟาร์ม และผู้พัฒนาโครงการ",
      "ด้วยความแข็งแกร่งของอุตสาหกรรมเห็ดและฐานการผลิตเครื่องจักรที่พัฒนาแล้วของจีน เรามุ่งเน้นการจัดหาเครื่องจักร การบูรณาการสายการผลิต และการประสานงานโครงการ ตั้งแต่เครื่องจักรเดี่ยวไปจนถึงระบบการเพาะเห็ดครบวงจร",
      "แนวทางของเราคือการออกแบบโซลูชันที่ใช้งานได้จริง โดยอิงจากสายพันธุ์เห็ด วิธีการเพาะปลูก กำลังการผลิต สภาพพื้นที่โรงเรือน และระดับระบบอัตโนมัติของลูกค้าแต่ละราย",
    ].join("\n\n"),
    hi: [
      "LUFU चीन-आधारित एकीकृत मशरूम उत्पादन उपकरण और समाधान प्रदाता है, जो व्यावसायिक मशरूम उत्पादकों, फार्म संचालकों और प्रोजेक्ट डेवलपर्स को सेवा प्रदान करता है।",
      "चीन के स्थापित मशरूम उद्योग और उपकरण निर्माण क्षमताओं के आधार पर, हम व्यक्तिगत मशीनों से लेकर पूर्ण मशरूम खेती प्रणालियों तक उपकरण आपूर्ति, प्रोडक्शन लाइन इंटीग्रेशन और प्रोजेक्ट समन्वय पर ध्यान केंद्रित करते हैं।",
      "हमारा दृष्टिकोण प्रत्येक ग्राहक की मशरूम किस्मों, खेती के तरीकों, उत्पादन क्षमता, सुविधा स्थितियों और ऑटोमेशन आवश्यकताओं के आधार पर व्यावहारिक समाधान विकसित करना है।",
    ].join("\n\n"),
    vi: [
      "LUFU là nhà cung cấp thiết bị và giải pháp sản xuất nấm tích hợp có trụ sở tại Trung Quốc, phục vụ các trang trại trồng nấm thương mại, đơn vị vận hành và chủ đầu tư dự án.",
      "Kế thừa nền tảng ngành nấm phát triển và năng lực chế tạo thiết bị tại Trung Quốc, chúng tôi tập trung vào cung cấp máy móc, tích hợp dây chuyền sản xuất và điều phối dự án, từ thiết bị đơn lẻ đến hệ thống trồng nấm hoàn chỉnh.",
      "Phương pháp của chúng tôi là xây dựng giải pháp thực tiễn dựa trên từng giống nấm, phương thức canh tác, quy mô công suất, điều kiện nhà xưởng và mức độ tự động hóa của mỗi khách hàng.",
    ].join("\n\n"),
    es: [
      "LUFU es un proveedor con sede en China de equipos y soluciones integradas para la producción de hongos, al servicio de productores comerciales, operadores de plantas y desarrolladores de proyectos.",
      "Apoyándonos en la consolidada industria de hongos y la capacidad de fabricación de maquinaria de China, nos enfocamos en el suministro de equipos, la integración de líneas de producción y la coordinación de proyectos, desde máquinas individuales hasta sistemas completos de cultivo.",
      "Nuestro enfoque consiste en desarrollar soluciones prácticas basadas en las variedades de hongos, métodos de cultivo, capacidad productiva, condiciones de planta y requisitos de automatización de cada cliente.",
    ].join("\n\n"),
  },
  missionText: {
    en: "Advancing the practical application of proven mushroom production technologies worldwide.",
    th: "ผลักดันการนำเทคโนโลยีการผลิตเห็ดที่พิสูจน์แล้วไปประยุกต์ใช้จริงทั่วโลก",
    hi: "दुनिया भर में प्रमाणित मशरूम उत्पादन तकनीकों के व्यावहारिक उपयोग को आगे बढ़ाना।",
    vi: "Thúc đẩy ứng dụng thực tiễn các công nghệ sản xuất nấm đã được kiểm chứng trên toàn cầu.",
    es: "Impulsar la aplicación práctica de tecnologías probadas de producción de hongos en todo el mundo.",
  },
};

await client
  .transaction()
  .createIfNotExists({ _id: "aboutPage", _type: "aboutPage" })
  .patch("aboutPage", (p) => p.set(payload))
  .commit();

console.log("✓ Sanity `aboutPage` updated with 6-module About Us content across all 5 languages.");
