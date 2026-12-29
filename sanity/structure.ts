import type { StructureResolver } from "sanity/structure";
import { CORE_LANG_FIELDS } from "./schemas/localized";

/**
 * LUFU CMS V1.0 Structure Builder
 * Every listItem and list has an explicit ASCII id so Chinese/Unicode titles never produce empty IDs.
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .id("root")
    .title("LUFU 官网内容管理中心 (CMS V2.0)")
    .items([
      // 1. Products & Equipment Demos
      S.listItem()
        .id("products-group")
        .title("1. Products · 产品中心")
        .child(
          S.list()
            .id("products-list")
            .title("Products · 产品中心")
            .items([
              S.documentTypeListItem("product").id("products-items").title("产品设备 (Products)"),
              S.documentTypeListItem("productCategory").id("product-categories").title("产品分类 (Categories)"),
              S.documentTypeListItem("equipmentDemo").id("equipment-demos").title("设备演示视频 (Equipment Demos)"),
            ])
        ),

      // 2. Process Stages & Solutions
      S.listItem()
        .id("solutions-group")
        .title("2. Process & Solutions · 工艺与方案")
        .child(
          S.list()
            .id("solutions-list")
            .title("Process & Solutions · 工艺与方案")
            .items([
              S.documentTypeListItem("cultivationSystem").id("cultivation-systems").title("栽培系统体系 (Cultivation Systems)"),
              S.documentTypeListItem("processStage").id("process-stages").title("标准工艺阶段库 (Process Stages)"),
              S.documentTypeListItem("mushroomVariety").id("mushroom-varieties").title("食用菌品种库 (Mushroom Varieties)"),
              S.documentTypeListItem("solution").id("variety-solutions").title("菌种解决方案 (Variety Solutions)"),
              S.documentTypeListItem("turnkeySolution").id("turnkey-solutions").title("整厂交钥匙方案 (Turnkey Solutions)"),
            ])
        ),

      // 3. Projects & Cases
      S.documentTypeListItem("projectCase")
        .id("projects-cases")
        .title("3. Projects & Cases · 客户项目与案例"),

      // 4. Knowledge Center & Resources
      S.listItem()
        .id("knowledge-center-group")
        .title("4. Knowledge Center · 知识中心")
        .child(
          S.list()
            .id("knowledge-center-list")
            .title("Knowledge Center · 知识中心")
            .items([
              S.documentTypeListItem("article")
                .id("articles-all")
                .title("All Articles · 全部文章"),
              S.listItem()
                .id("articles-drafts")
                .title("Draft Articles · 草稿文章（未公开）")
                .child(
                  S.documentList()
                    .id("articles-drafts-list")
                    .title("Draft Articles · 草稿文章")
                    .schemaType("article")
                    .filter('_type == "article" && _id in path("drafts.**")')
                ),
              S.listItem()
                .id("articles-published")
                .title("Published Articles · 已发布文章")
                .child(
                  S.documentList()
                    .id("articles-published-list")
                    .title("Published Articles · 已发布文章")
                    .schemaType("article")
                    .filter('_type == "article" && !(_id in path("drafts.**"))')
                ),
              S.listItem()
                .id("articles-by-language-group")
                .title("By Language · 按语种查看文章")
                .child(
                  S.list()
                    .id("articles-by-language-list")
                    .title("按语种管理文章")
                    .items(
                      CORE_LANG_FIELDS.map((lang) =>
                        S.listItem()
                          .id(`articles-lang-${lang.name}`)
                          .title(`文章 · ${lang.title}`)
                          .child(
                            S.documentList()
                              .id(`articles-doclist-${lang.name}`)
                              .title(`文章 · ${lang.title}`)
                              .schemaType("article")
                              .filter('_type == "article" && language == $lang')
                              .params({ lang: lang.name })
                          )
                      )
                    )
                ),
              S.divider(),
              S.documentTypeListItem("articleCategory")
                .id("article-categories")
                .title("Categories · 文章分类"),
              S.documentTypeListItem("authorProfile")
                .id("authors-reviewers")
                .title("Authors & Reviewers · 作者与技术审核人"),
              S.divider(),
              S.documentTypeListItem("faq")
                .id("faqs")
                .title("FAQs · 全站常见问题"),
            ])
        ),

      // 5. Downloads / Resources
      S.documentTypeListItem("resourceItem")
        .id("resources-items")
        .title("5. Downloads · 产品手册 / 资料下载"),

      S.divider(),

      // 6. Website Pages (Singletons)
      S.listItem()
        .id("website-pages-group")
        .title("6. Website Pages · 固定页面配置")
        .child(
          S.list()
            .id("website-pages-list")
            .title("Website Pages (Singleton)")
            .items([
              S.listItem()
                .id("page-home")
                .title("Homepage · 首页")
                .child(S.document().schemaType("homePage").documentId("homePage")),
              S.listItem()
                .id("page-products")
                .title("Products Page · 产品列表页")
                .child(S.document().schemaType("productsPage").documentId("productsPage")),
              S.listItem()
                .id("page-solutions")
                .title("Solutions Page · 菌种方案页")
                .child(S.document().schemaType("solutionsPage").documentId("solutionsPage")),
              S.listItem()
                .id("page-turnkey")
                .title("Turnkey Page · 整厂交钥匙页")
                .child(S.document().schemaType("turnkeyPage").documentId("turnkeyPage")),
              S.listItem()
                .id("page-projects")
                .title("Projects Page · 项目案例页")
                .child(S.document().schemaType("projectsPage").documentId("projectsPage")),
              S.listItem()
                .id("page-about")
                .title("About Us · 关于我们")
                .child(S.document().schemaType("aboutPage").documentId("aboutPage")),
              S.listItem()
                .id("page-resources")
                .title("Resources Page · 知识中心页")
                .child(S.document().schemaType("resourcesPage").documentId("resourcesPage")),
              S.listItem()
                .id("page-contact")
                .title("Contact Us · 联系我们")
                .child(S.document().schemaType("contactPage").documentId("contactPage")),
              S.divider(),
              S.listItem()
                .id("page-legal-privacy")
                .title("Privacy Policy · 隐私政策")
                .child(S.document().schemaType("legalPage").documentId("legal-privacy")),
              S.listItem()
                .id("page-legal-cookie")
                .title("Cookie Policy · Cookie 政策")
                .child(S.document().schemaType("legalPage").documentId("legal-cookie")),
              S.listItem()
                .id("page-legal-terms")
                .title("Terms of Use · 使用条款")
                .child(S.document().schemaType("legalPage").documentId("legal-terms")),
            ])
        ),

      // 7. Global Settings (Singleton)
      S.listItem()
        .id("global-settings")
        .title("7. Global Settings · 全局设置")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
    ]);
