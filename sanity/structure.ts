import type { StructureResolver } from "sanity/structure";
import { CORE_LANG_FIELDS } from "./schemas/localized";

/**
 * LUFU CMS V1.0 Structure Builder
 * 7 structured top-level modules + Singleton page/settings locks + language-grouped Articles
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("LUFU 官网内容管理中心 (CMS V1.0)")
    .items([
      // 1. Products
      S.listItem()
        .title("1. Products · 产品中心")
        .child(
          S.list()
            .title("Products · 产品中心")
            .items([
              S.documentTypeListItem("product").title("产品设备 (Products)"),
              S.documentTypeListItem("productCategory").title("产品分类 (Categories)"),
            ])
        ),

      // 2. Solutions
      S.listItem()
        .title("2. Solutions · 解决方案")
        .child(
          S.list()
            .title("Solutions · 解决方案")
            .items([
              S.documentTypeListItem("solution").title("菌种解决方案 (Variety Solutions)"),
              S.documentTypeListItem("turnkeySolution").title("整厂交钥匙方案 (Turnkey Solutions)"),
              S.documentTypeListItem("mushroomVariety").title("食用菌品种库 (Mushroom Varieties)"),
            ])
        ),

      // 3. Projects & Cases
      S.documentTypeListItem("projectCase").title("3. Projects & Cases · 客户项目与案例"),

      // 4. Knowledge Center (Articles grouped by language + Categories + FAQs)
      S.listItem()
        .title("4. Knowledge Center · 知识中心")
        .child(
          S.list()
            .title("Knowledge Center · 知识中心")
            .items([
              S.listItem()
                .title("行业文章（按语种分组）")
                .child(
                  S.list()
                    .title("按语种管理文章")
                    .items([
                      ...CORE_LANG_FIELDS.map((lang) =>
                        S.listItem()
                          .title(`文章 · ${lang.title}`)
                          .child(
                            S.documentList()
                              .title(`文章 · ${lang.title}`)
                              .filter('_type == "article" && language == $lang')
                              .params({ lang: lang.name })
                          )
                      ),
                      S.divider(),
                      S.documentTypeListItem("article").title("全部行业文章 (All Languages)"),
                    ])
                ),
              S.documentTypeListItem("articleCategory").title("文章分类 (Article Categories)"),
              S.documentTypeListItem("faq").title("常见问题 (FAQ)"),
            ])
        ),

      // 5. Resources
      S.documentTypeListItem("resourceItem").title("5. Resources · 产品手册 / 资料 / 视频"),

      S.divider(),

      // 6. Website Pages (Singletons)
      S.listItem()
        .title("6. Website Pages · 固定页面配置")
        .child(
          S.list()
            .title("Website Pages (Singleton)")
            .items([
              S.listItem()
                .title("Homepage · 首页")
                .id("homePage")
                .child(S.document().schemaType("homePage").documentId("homePage")),
              S.listItem()
                .title("About Us · 关于我们")
                .id("aboutPage")
                .child(S.document().schemaType("aboutPage").documentId("aboutPage")),
              S.listItem()
                .title("Contact Us · 联系我们")
                .id("contactPage")
                .child(S.document().schemaType("contactPage").documentId("contactPage")),
              S.divider(),
              S.listItem()
                .title("Privacy Policy · 隐私政策")
                .id("legal-privacy")
                .child(S.document().schemaType("legalPage").documentId("legal-privacy")),
              S.listItem()
                .title("Cookie Policy · Cookie 政策")
                .id("legal-cookie")
                .child(S.document().schemaType("legalPage").documentId("legal-cookie")),
              S.listItem()
                .title("Terms of Use · 使用条款")
                .id("legal-terms")
                .child(S.document().schemaType("legalPage").documentId("legal-terms")),
            ])
        ),

      // 7. Global Settings (Singleton)
      S.listItem()
        .title("7. Global Settings · 全局设置")
        .id("siteSettings")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
    ]);
