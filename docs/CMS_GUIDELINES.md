# LUFU Sanity CMS Architecture & Editorial Guidelines

This document is the technical reference for developers and AI coding agents maintaining `lufu-astro/sanity/` and `lufu-astro/src/lib/sanity.ts`.

*(For non-technical content staff operating the CMS day-to-day, see the preserved Chinese editorial manual: [`../LUFU_WEBSITE_MAINTENANCE.md`](../LUFU_WEBSITE_MAINTENANCE.md).)*

---

## 1. Sanity Project Metadata

| Parameter | Value | Location |
| :--- | :--- | :--- |
| **Project ID** | `s91vrqab` | `sanity/sanity.config.ts`, `sanity/sanity.cli.ts` |
| **Dataset** | `production` | `sanity/sanity.config.ts`, `.env.example` |
| **API Version** | `2025-01-01` | `src/lib/sanity.ts` |
| **Hosted Studio URL** | `https://lufu-cms-test.sanity.studio/` | `studioHost: "lufu-cms-test"` in `sanity/sanity.cli.ts` |
| **Studio Framework** | Sanity Studio v3 (`^3.68.0`, React 18) | `sanity/package.json` |

---

## 2. Desk Structure & Chinese Admin UX Rules

1. **Explicit ASCII IDs in `sanity/structure.ts` (CRITICAL)**:
   - Sanity Structure Builder throws runtime routing errors if a `.title("中文名称")` is allowed to auto-derive a non-ASCII pane ID.
   - **Rule**: Every `S.listItem()`, `S.list()`, and `S.documentTypeListItem()` in `sanity/structure.ts` MUST declare an explicit ASCII `.id("ascii-kebab-id")`.
2. **Chinese Internal Helper Label (`adminLabelZh`)**:
   - Content administrators at LUFU primarily read Chinese while editing 5-language international content.
   - `sanity/schemas/adminZh.ts` exports `adminLabelField()` (`adminLabelZh`) and `formatAdminTitle(zh, en, fallback)`.
   - All major collection documents prepend `adminLabelField()` so Studio list views display `"中文后台备注 · English Public Title"`. `adminLabelZh` is **strictly internal** and is never rendered on the public website.

### Desk Sidebar Grouping (`sanity/structure.ts`)
1. **全局与页面文案 (Global & Singletons)**: `siteSettings`, `homePage`, `productsPage`, `solutionsPage`, `turnkeyPage`, `projectsPage`, `aboutPage`, `resourcesPage`, `contactPage`, plus the 3 `legalPage` singletons (`legal-privacy`, `legal-cookie`, `legal-terms`).
2. **产品与工艺体系 (Products & Process Taxonomy)**: `product`, `productCategory`, `equipmentDemo`, `processStage`, `cultivationSystem`.
3. **菌种与整厂方案 (Mushroom & Turnkey Solutions)**: `solution`, `mushroomVariety`, `turnkeySolution`.
4. **项目案例库 (Project References)**: `projectCase`.
5. **知识中心与资料 (Knowledge Center, FAQs & Downloads)**: `article`, `articleCategory`, `authorProfile`, `faq`, `resourceItem`.

---

## 3. Complete Schema Registry (32 Types in `sanity/schemas/index.ts`)

### A. Reusable Object Schemas (8)
- `localizedString` (`localized.ts`) — Single-line text with 5 active languages (`en`, `th`, `hi`, `vi`, `es`) visible + 9 future languages (`zh`, `id`, `pt`, `ru`, `fr`, `de`, `ar`, `ja`, `ko`) in a collapsed fieldset.
- `localizedText` (`localized.ts`) — Multi-line textarea using the same 5 + 9 tier structure.
- `mediaImage` (`objects.ts`) — Image with `hotspot: true` + `alt` (`localizedString`) + `caption` (`localizedString`).
- `seoFields` (`objects.ts`) — Reusable `seoTitle` (`localizedString`), `seoDescription` (`localizedText`), `ogImage` (`mediaImage`), and `noindex` (`boolean`).
- `technicalSpec` (`objects.ts`) — Custom key-value spec row (`label: localizedString`, `value: localizedString`, `unit: string`) appended to product specification tables.
- `navItem`, `socialLink` (`objects.ts`) — Navigation and social channel entries inside `siteSettings`.
- `editorialControl` (`objects.ts`) — Internal workflow tracking (`editorialStatus`: `draft` / `in_review` / `approved`; `translationStatus`: `en_only` / `machine_draft` / `human_verified`; `internalNotes`).

### B. Page Singletons & Legal Documents (9 Singletons + `legalPage`)
- `siteSettings` (`siteSettings.ts`) — Brand names, default SEO, contact email/phone/WhatsApp/address/hours, inquiry routing email note, header/footer nav overrides, and social media URLs.
- `homePage` (`pages.ts`) — Hero eyebrow, mixed-weight `heroTitlePart1` & `heroTitlePart2`, `heroSubtitle`, `heroIntro`, `heroSlides` (Ken Burns gallery), optional `heroVideoUrl`, section headings, banner images, and SEO.
  - The How LUFU Works tab contains four independent `mediaImage` fields with localized alt text. Each published image replaces only its matching local illustration and is rendered without cropping.
- `aboutPage` (`pages.ts`) — Corporate story, mission text, facility/pillar photography (`factoryImage`, `equipmentSupplyImage`, `systemIntegrationImage`, `turnkeySolutionsImage`, `supportImage`), and SEO.
- `contactPage` (`pages.ts`) — Inquiry page heading, lead copy, helpful pre-submission note, and SEO.
- `productsPage`, `solutionsPage`, `turnkeyPage`, `projectsPage`, `resourcesPage` (`pages.ts`) — Listing page banner tags, headings, lead paragraphs, scope notes, and SEO.
- `legalPage` (`pages.ts`) — Fixed-ID documents (`legal-privacy`, `legal-cookie`, `legal-terms`) storing localized legal policy titles and paragraph arrays.

### C. Core Domain Collections (14 Document Types)
1. `productCategory` (`product.ts`) — 6 process-based equipment categories (`order`, `slug`, `name`, `description`). Categories with `0` published referencing products auto-hide their filter pill on `/products/`.
2. `product` (`product.ts`) — Commercial machinery item:
   - Identity & taxonomy: `code` (internal tracking e.g. `EQ-01`, hidden publicly), `modelNumber` (real public model when confirmed), `slug`, `order`, `featured`, `category` (`-> productCategory`), `processStages` (`-> processStage[]`), `cultivationSystems` (`bag` / `bottle` / `shelf` / `general`).
   - Desktop Products menu: Optional `featuredInMenu` prioritizes a product when true and excludes its card when false. Unset products remain eligible. Within a priority tier, configured `menuOrder` values sort first in ascending order, with ties and unset values retaining catalog order.
   - Content & media: `name`, `stage` label, `shortSummary`, `overview`, `highlights[]`, `mainImage`, `gallery[]`.
   - Core & custom specs: `capacity`, `power`, `dimensions`, `weight`, `voltage`, `applicableContainer`, plus custom `specifications[]` (`technicalSpec`).
   - Cross-links: `compatibleVarieties` (`-> mushroomVariety[]`), `compatibleSolutions` (`-> solution[]`), `relatedDemos` (`-> equipmentDemo[]`), `downloads` (`-> resourceItem[]`), `editorial`, `seo`.
3. `equipmentDemo` (`equipmentDemo.ts`) — Operational machine video / factory test run showcase linked to products.
4. `cultivationSystem` (`cultivationSystem.ts`) — Reference taxonomy for `bag`, `bottle`, `shelf`, `general`.
5. `processStage` (`processStage.ts`) — Standardized 8-stage cultivation workflow (`ST-01` Raw Material Preparation through `ST-08` Harvesting, Drying & Packaging).
6. `mushroomVariety` (`solution.ts`) — Biological species master record (`latinName`, `coverImage`, `commonSubstrates`).
7. `solution` (`solution.ts`) — Mushroom variety solution page (`/solutions/[slug]/`):
   - Links to `variety` (`-> mushroomVariety`), `cultivationSystem` (`bag` / `bottle` / `shelf` / `custom`), `latinName`, `summary`, `cultivationMethod`.
   - **Unified `stageLineup`**: Ordered array referencing `processStage` + optional `customTitle`/`customNote` + compatible `products[]`. Drives BOTH the top numbered process flow bar and the bottom stage-by-stage equipment cards on `SolutionDetailView.astro`.
   - **Async Compatibility Validation**: Keep aligned with `isCompatibleProduct()` in `src/lib/sanity.ts`. Warns editors in Sanity Studio if a bag-only machine is linked inside a `bottle` or `shelf` solution.
8. `turnkeySolution` (`solution.ts`) — 3 turnkey system tiers (`bag`, `bottle`, `turnkey`) displayed on `/turnkey-projects/` and Homepage Systems section.
9. `projectCase` (`contentTypes.ts`) — Verified engineering references (`/projects/[slug]/`) categorized into `turnkey`, `production-line`, or `equipment`, with `country`, `capacityScale`, `year`, `highlights[]`, `productsUsed[]`, `solutions[]`, and `isPlaceholder` flag.
10. `articleCategory` (`contentTypes.ts`) — Topic categories for the Knowledge Center (`/resources/`).
11. `authorProfile` (`authorProfile.ts`) — E-E-A-T author and technical reviewer profiles (`fullName`, `role`, `bio`, `avatar`, `expertise[]`).
12. `article` (`contentTypes.ts`) — **Document-level localized** technical guide:
    - `language` (`en` / `th` / `hi` / `vi` / `es`), `translationGroupId` (shared key across translated versions of the same article), `slug`, `category`, `featured`, `publishedAt`, `updatedAt`, `readingTimeMinutes`.
    - `author` & `technicalReviewer` (`-> authorProfile`), `executiveSummary`, `keyTakeaways[]`.
    - Rich Portable Text `body` supporting headings (`h2`/`h3`/`h4`), `internalLink` references, `articleImage`, `articleTable`, `articleCallout`, `articleVideo`, `articleDiagram`, and `articleDownload`.
    - `faqs[]`, `references[]`, `relatedArticles[]`, `relatedProducts[]`, `relatedSolutions[]`, contextual `cta`, and flat SEO fields.
13. `faq` (`contentTypes.ts`) — Global Q&A items categorized into `planning`, `equipment`, `delivery`, `support`, with `showOnHome` toggle.
14. `resourceItem` (`contentTypes.ts`) — Public brochures (`brochure`), technical sheets (`technical_sheet`), and videos (`video`).

---

## 4. Publishing, Rebuild Behavior & Safe Migration Scripts

- **Static Build Coupling**: Because Astro builds static HTML (`output: "static"`), changes clicked as **Publish** in Sanity Studio take effect on the live website **after the next Cloudflare build runs** (either triggered automatically via a Sanity Deploy Hook URL or manually in Cloudflare / Git). Saving a draft without clicking **Publish** never alters the public site.
- **Migration Scripts (`sanity/*.mjs`)**:
  - Existing scripts: `sanity/setup-6-product-categories.mjs` (creates the 6 standard equipment categories and maps `EQ-01..03`) and `sanity/migrate-v2-stages.mjs` (seeds `cultivationSystem` and `processStage` `ST-01..08`).
  - **Safety Rule**: Keep migrations idempotent with deterministic IDs and `createOrReplace`. Never hardcode tokens inside `.mjs` scripts; always read `process.env.SANITY_WRITE_TOKEN` and obtain user confirmation before running writes against `production`.
