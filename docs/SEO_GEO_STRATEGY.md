# LUFU SEO & GEO (Generative Engine Optimization) Strategy

This document specifies the multilingual technical SEO, staging indexing guardrails, structured data (`JSON-LD`), and AI answer-engine (`GEO` / `/llms.txt`) architecture implemented in `lufu-astro/`.

---

## 1. Automatic Staging & Test-Domain Indexing Guardrails

Because test deployments on `*.workers.dev` or unconfigured environments must never pollute Google Search indexes or emit fake `example.com` canonical tags, three coordinated files enforce staging safety automatically:

### Staging Detection Predicate (`BaseLayout.astro`, `robots.txt.ts`, `sitemap.xml.ts`)
A build is treated as **Staging / Non-Indexable** whenever ANY of the following is true:
1. `process.env.SITE_URL` is unset or empty.
2. `SITE_URL` contains `example.com`.
3. `SITE_URL` contains `.workers.dev` (e.g., `lufu-website-test.<subdomain>.workers.dev`).
4. `process.env.PUBLIC_NOINDEX === "true"`.

### Automatic Behavior by Environment

| SEO Signal | Staging / Test Deployment (`*.workers.dev` or `PUBLIC_NOINDEX=true`) | Production Custom Domain (`SITE_URL=https://www.<domain>.com` & `PUBLIC_NOINDEX=false`) |
| :--- | :--- | :--- |
| `<meta name="robots">` | `noindex,nofollow` on every page | `index,follow` (unless per-document `seo.noindex` is checked in Sanity) |
| `<link rel="canonical">` | Suppressed if `SITE_URL` is missing/`example.com`; otherwise points to real `SITE_URL` | Emitted on every page with trailing slash |
| `<link rel="alternate" hreflang="...">` | Suppressed if `SITE_URL` is missing/`example.com` | Full bidirectional cluster across active languages + `x-default` |
| `/robots.txt` (`src/pages/robots.txt.ts`) | `User-agent: *` / `Disallow: /` | `User-agent: *` / `Allow: /` + `Sitemap: <SITE_URL>/sitemap.xml` |
| `/sitemap.xml` (`src/pages/sitemap.xml.ts`) | Returns valid empty `<urlset>` (`0` URLs) | Full localized `<url>` entries with `<xhtml:link rel="alternate">` and `<lastmod>` |

---

## 2. URL Structure & Multilingual `hreflang` Architecture

### Canonical URL Policy
- **Trailing Slashes**: Enforced site-wide (`trailingSlash: "always"` in `astro.config.mjs` and `localePath()` in `src/lib/i18n.ts`). Every indexable URL ends with `/` (e.g., `/products/mushroom-bagging-machine/`).
- **Language Subdirectories**:
  - English (`en`, default & `x-default`): Root paths (`/`, `/products/`, `/solutions/shiitake/`).
  - Localized Tier-1 languages: `/th/...`, `/hi/...`, `/vi/...`, `/es/...`.

### Two `hreflang` Modes in `src/layouts/BaseLayout.astro`
1. **Shared-Slug Pages (Default Mode)**:
   - Static pages, Product Detail Pages (`/products/[slug]/`), Solution Detail Pages (`/solutions/[slug]/`), and Project Case Pages (`/projects/[slug]/`) share deterministic slugs across all 5 active languages.
   - `BaseLayout.astro` uses `localePath` with `routePath` and emits `<link rel="alternate" hreflang="{code}" href="..." />` for every language in `ACTIVE_LANGS` plus `hreflang="x-default"` pointing to the English root URL.
2. **Document-Level Translated Articles (`alternatesMap` Mode)**:
   - Knowledge Center articles (`article` schema) are authored as separate per-language documents linked by `translationGroupId`.
   - Different languages may have distinct localized slugs, or an article may exist in only 2 of the 5 languages.
   - `getArticles()` (`src/lib/sanity.ts`) builds a bidirectional map of only the **actually published** language variants sharing `translationGroupId` and passes it as `alternatesMap` to `BaseLayout.astro` (and `sitemap.xml.ts`), preventing `404` `hreflang` links.

---

## 3. Structured Data (`JSON-LD` `@graph`)

Every page automatically includes a baseline `@graph` from `BaseLayout.astro`, extended with page-specific schema entities passed via the `jsonLd` prop:

1. **`Organization` (`#organization`)**:
   - Includes brand name (`LUFU`), site URL, official logo URL, description, and conditional `sameAs` social URLs + `ContactPoint` (`customer service` / `sales` in `ACTIVE_LANGS`) **only when real non-placeholder values are configured in Sanity `siteSettings`**.
2. **`WebSite` (`#website`)**:
   - Linked to `#organization` with `inLanguage: lang`.
3. **`BreadcrumbList`**:
   - Generated automatically whenever a View passes `breadcrumbs` (`[{ name, path }]`) to `BaseLayout.astro`.
4. **`Product` (`ProductDetailView.astro`)**:
   - Emits product name, clean description, image URL, brand (`LUFU`), category/stage, and verified `additionalProperty` (`PropertyValue`) specifications (skipping any unconfirmed placeholder specs). Does NOT emit fake prices or fake `AggregateRating` stars.
5. **`Article` / `TechArticle` (`ArticleDetailView.astro`)**:
   - Emits `headline`, `description`, `image`, `datePublished`, `dateModified`, `inLanguage`, `author` (`Person` from `authorProfile` or `Organization` fallback), and `publisher` (`#organization`).
   - When an article includes an embedded `faqs` list, `ArticleDetailView.astro` also emits a companion `FAQPage` JSON-LD block.
6. **`FAQPage` (`HomeView.astro` & `FaqsView.astro`)**:
   - Converts published `faq` Q&A pairs into schema.org `Question` / `AcceptedAnswer` entities.

---

## 4. GEO — Generative Engine Optimization (`/llms.txt` & AI Citations)

B2B buyers increasingly research agricultural machinery and turnkey plant requirements via AI assistants (ChatGPT, Perplexity, Google AI Overviews, Claude). LUFU optimizes for accurate AI retrieval through three mechanisms:

### A. Dynamic `/llms.txt` Endpoint (`src/pages/llms.txt.ts`)
Generated at build time from live published Sanity data (with local fallback), `/llms.txt` provides LLM crawlers a concise, hallucination-resistant Markdown dossier covering:
- LUFU's accurate 4-pillar integration positioning (commercial mushroom equipment, line integration, turnkey farm coordination).
- Active multilingual directory entry points (`/`, `/th/`, `/hi/`, `/vi/`, `/es/`).
- Core commercial equipment URLs, summaries, and **only verified public specs** (`isPublicValue()` filtered).
- Commercial mushroom variety solution URLs (`shiitake`, `oyster`, `wood-ear`, `enoki`, `king-oyster`, `lions-mane`, `other-varieties`) with Latin names and cultivation methods.
- Turnkey & Project pathway URLs (`/turnkey-projects/`, `/projects/`, `/contact/`).
- Published Knowledge Center engineering articles (when present).

### B. Citability Structure on Detail & Knowledge Pages
- **Product & Solution Pages**: Explicit process stage tags (`ST-01`..`ST-08`), Latin species names (*Lentinula edodes*, *Flammulina velutipes*, *Pleurotus eryngii*, *Hericium erinaceus*), container systems (`bag` vs. `bottle`), and structured HTML `<table>` specifications rather than text trapped inside images.
- **Knowledge Center Articles (`ArticleDetailView.astro`)**: Dedicated **Executive Summary** (`executiveSummary`), bulleted **Key Takeaways** (`keyTakeaways`), structured comparison/technical tables (`articleTable`), E-E-A-T **Author & Technical Reviewer** cards (`authorProfile`), external **References**, and article-end **FAQs**.

---

## 5. Legacy Slug Redirects (`public/_redirects`)

[Current rules](../public/_redirects) list individual English paths, including `/turnkey/` → `/turnkey-projects/` and legacy equipment and variety slugs. Do not assume wildcard or language-prefixed coverage.

Whenever a published product, solution, or article slug is renamed in Sanity, add a corresponding `301` rule (covering root and `/{lang}` prefixes) to `public/_redirects`.
