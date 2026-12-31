# LUFU Technical Architecture

This document explains how `lufu-astro/` is structured end-to-end: static site generation, multilingual routing, Sanity CMS data fetching and fallbacks, public data hygiene, and the Cloudflare Worker inquiry API.

---

## 1. System Topology

```mermaid
flowchart LR
  Editors["Content Editors (Chinese UI)"] --> Studio["Sanity Studio v3 (s91vrqab / production)"]
  Studio -->|"GROQ (useCdn: false, published only)"| AstroBuild["Astro 5 Static Build (npm run build)"]
  LocalFallback["Local 5-Lang Fallback (src/lib/content.ts + locales/*)"] -.->|"Used only when Sanity unset / empty"| AstroBuild
  AstroBuild -->|"Pre-rendered HTML + sitemap + llms.txt"| Dist["./dist Static Assets"]
  Dist --> CFWorker["Cloudflare Worker + Static Assets (wrangler.jsonc)"]
  Buyer["Global B2B Buyer Browser"] -->|"GET /* (Static HTML/CSS/SVG)"| CFWorker
  Buyer -->|"POST /api/inquiry"| WorkerAPI["worker/inquiry.js (also wrapped by functions/api/inquiry.js)"]
  WorkerAPI -->|"Optional verification"| Turnstile["Cloudflare Turnstile API"]
  WorkerAPI -->|"INQUIRY_PROVIDER=resend"| Resend["Resend API (Sales Email + Buyer Auto-Reply)"]
  WorkerAPI -->|"INQUIRY_PROVIDER=formspree"| Formspree["Formspree Endpoint (Header-Forwarded)"]
```

---

## 2. Frontend Build & Routing Architecture (Astro 5)

### Build Configuration (`astro.config.mjs`)
- `output: "static"` — Every page across all active languages is pre-rendered at build time into clean, crawlable HTML (~20–45 KB per page, zero SPA hydration framework overhead).
- `trailingSlash: "always"` and `build.format: "directory"` — Every route compiles to `dist/<path>/index.html` (e.g., `dist/products/mushroom-bagging-machine/index.html`, `dist/th/solutions/shiitake/index.html`), ensuring clean canonical URLs without `.html` suffixes.
- `site` — Reads `process.env.SITE_URL || "https://www.example.com"`. (`BaseLayout.astro`, `robots.txt.ts`, and `sitemap.xml.ts` inspect `SITE_URL` directly to detect staging vs. production.)

### Dual-Tree Route Wrapper Pattern (`src/pages/` -> `src/views/`)
To give English clean root URLs (`/products/`) and non-English languages prefixed URLs (`/th/products/`, `/hi/products/`, `/vi/products/`, `/es/products/`) without duplicating template markup:

1. **Root English Routes (`src/pages/*.astro`)**: Hardcode `const lang = "en"` and render the corresponding View component from `src/views/`.
2. **Localized Prefixed Routes (`src/pages/[lang]/*.astro`)**: Export `getStaticPaths()` iterating over `NON_DEFAULT_LANGS` (`["th", "hi", "vi", "es"]`) and pass `lang` to the exact same View component in `src/views/`.

Keep both wrappers synchronized when adding routes or changing props. Use `localePath()` for internal page links.

| Public Route Pattern | Root File (`en`) | Localized File (`th`, `hi`, `vi`, `es`) | Shared View Template |
| :--- | :--- | :--- | :--- |
| `/` | `src/pages/index.astro` | `src/pages/[lang]/index.astro` | `src/views/HomeView.astro` |
| `/about/` | `src/pages/about/index.astro` | `src/pages/[lang]/about/index.astro` | `src/views/AboutView.astro` |
| `/products/` | `src/pages/products/index.astro` | `src/pages/[lang]/products/index.astro` | `src/views/ProductsView.astro` |
| `/products/[slug]/` | `src/pages/products/[slug].astro` | `src/pages/[lang]/products/[slug].astro` | `src/views/ProductDetailView.astro` |
| `/solutions/` | `src/pages/solutions/index.astro` | `src/pages/[lang]/solutions/index.astro` | `src/views/SolutionsView.astro` |
| `/solutions/[slug]/` | `src/pages/solutions/[slug].astro` | `src/pages/[lang]/solutions/[slug].astro` | `src/views/SolutionDetailView.astro` |
| `/turnkey-projects/` | `src/pages/turnkey-projects/index.astro` | `src/pages/[lang]/turnkey-projects/index.astro` | `src/views/TurnkeyView.astro` |
| `/projects/` | `src/pages/projects/index.astro` | `src/pages/[lang]/projects/index.astro` | `src/views/ProjectsView.astro` |
| `/projects/[slug]/` | `src/pages/projects/[slug].astro` | `src/pages/[lang]/projects/[slug].astro` | `src/views/ProjectDetailView.astro` |
| `/resources/` | `src/pages/resources/index.astro` | `src/pages/[lang]/resources/index.astro` | `src/views/ResourcesView.astro` |
| `/resources/[slug]/` | `src/pages/resources/[slug].astro` | `src/pages/[lang]/resources/[slug].astro` | `src/views/ArticleDetailView.astro` |
| `/faqs/` | `src/pages/faqs/index.astro` | `src/pages/[lang]/faqs/index.astro` | `src/views/FaqsView.astro` |
| `/contact/` | `src/pages/contact/index.astro` | `src/pages/[lang]/contact/index.astro` | `src/views/ContactView.astro` |
| `/privacy-policy/` | `src/pages/privacy-policy/index.astro` | `src/pages/[lang]/privacy-policy/index.astro` | `src/views/LegalView.astro` |
| `/cookie-policy/` | `src/pages/cookie-policy/index.astro` | `src/pages/[lang]/cookie-policy/index.astro` | `src/views/LegalView.astro` |
| `/terms-of-use/` | `src/pages/terms-of-use/index.astro` | `src/pages/[lang]/terms-of-use/index.astro` | `src/views/LegalView.astro` |
| `/404.html` | `src/pages/404.astro` | *(Global multilingual-friendly 404)* | `src/pages/404.astro` |

### Dynamic Machine-Readable Endpoints
- `src/pages/sitemap.xml.ts` — Generates XML sitemap with `xhtml:link rel="alternate" hreflang="..."` clusters across all active languages (returns empty `<urlset>` on staging).
- `src/pages/robots.txt.ts` — Emits `Disallow: /` on staging or `Allow: /` + `Sitemap:` URL on production.
- `src/pages/llms.txt.ts` — Generates a structured Markdown summary of LUFU's business model, equipment catalog, mushroom solutions, and published articles for LLM/AI search engines (GEO).

---

## 3. Two-Tier Multilingual Architecture (`src/lib/i18n.ts`)

1. **Frontend Active Tier (`ACTIVE_LANGS`)**:
   - `ACTIVE_LANGS` stores metadata and inline SVG flags for `en`, `th`, `hi`, `vi`, `es`. `NON_DEFAULT_LANGS` supplies the four prefixes. `localePath(lang, routePath)` adds the prefix and trailing slash.
   - Before enabling a reserved language, require human review of its dictionary and `content.ts` strings, verified translations of all published Sanity content, and font, layout and direction checks across all templates (including RTL or CJK as applicable).
2. **Local UI Dictionaries (`src/lib/locales/*.ts` & `src/lib/content.ts`)**:
   - Complete static UI strings (navigation labels, form field labels, button text, accessibility labels, validation errors, fallback pages) for `en`, `th`, `hi`, `vi`, and `es`.
3. **CMS Schema Tier (`sanity/schemas/localized.ts`)**:
   - Field-level localization (`localizedString`, `localizedText`) displays the 5 launch languages prominently and tucks 9 future languages (`zh`, `id`, `pt`, `ru`, `fr`, `de`, `ar`, `ja`, `ko`) inside a collapsible `futureLangs` fieldset.
   - Document-level localization is used for long-form `article` documents (`language` field + `translationGroupId` cross-language linking) so each language version can have native slugs, rich Portable Text bodies, and localized SEO metadata.

---

## 4. Sanity CMS Data Layer & Fallback Semantics (`src/lib/sanity.ts`)

Keep `!(_id in path("drafts.**"))` in GROQ document queries.

### Client Configuration & Build-Time Caching
- Configured via environment variables: `SANITY_PROJECT_ID` (`s91vrqab`), `SANITY_DATASET` (`production`), `SANITY_API_VERSION` (`2025-01-01`), and optional `SANITY_READ_TOKEN`.
- **`useCdn: false` & `perspective: "published"`**: Guarantees build webhooks always pull fresh published content immediately (no stale edge cache) and never expose unpublished `drafts.**` documents.
- **In-Memory Build Cache (`fetchCached`)**: Deduplicates identical GROQ queries across hundreds of localized static page builds during a single `npm run build` run.
- **Graceful Degradation**: If `SANITY_PROJECT_ID` is unset (or network access is unavailable in an offline build environment), `fetchCached` logs a single warning and seamlessly falls back to `src/lib/content.ts` + `src/lib/locales/*`.

### Single-Source-of-Truth Resolution Rules per Collection
When Sanity IS connected and returns published documents:
- **`getProducts(lang)` & `getSolutions(lang)`**: Published Sanity documents are the **Single Source of Truth**. Unpublishing or deleting a product or solution in Sanity removes it on the next successful build and deployment. Local `LOCAL_PRODUCTS` / `LOCAL_SOLUTIONS` entries only assist as per-field translation fallbacks if a localized subfield is blank.
- **`getSolutions(lang)` Unified `stageLineup` & Process Compatibility**:
  - `stageLineup` drives both the top process steps (`resolvedSteps`) and bottom stage-by-stage equipment cards (`resolvedEquipmentStages`).
  - `isCompatibleProduct()` enforces domain safety: on `bottle` or `shelf` solutions, products whose `cultivationSystems` only specify `bag` (without `bottle`, `shelf`, or `general`) are automatically filtered out.
- **`getProjectCases(lang)`, `getArticles(lang)`, `getResources(lang)`**: Return `[]` when zero published documents exist in Sanity so draft outlines or placeholder cases never leak publicly.
- **`getArticles(lang)` Bidirectional `hreflang` Map**: Groups published articles by `translationGroupId` (falling back to `slug`) and computes `alternates: Partial<Record<LangCode, string>>`, passed directly into `BaseLayout.astro` so translated articles with different language-specific slugs cross-link accurately.
- **Portable Text Renderer (`src/lib/portableText.ts`)**: Converts Sanity Portable Text blocks into semantic HTML with deterministic heading anchor IDs (for sticky TOC generation) and renders custom blocks: `articleImage` / `mediaImage`, `articleTable`, `articleCallout` (`tip` / `note` / `warning`), `articleVideo` (privacy-enhanced YouTube/Vimeo embed or MP4), `articleDiagram` (numbered process flow steps or diagram image), and `articleDownload` (direct file download card), plus `internalLink` resolution across localized routes.

---

## 5. Public Data Hygiene Layer (`src/lib/format.ts`)

Keep placeholders and internal codes out of public HTML, inquiry prefills and `/llms.txt`. Suppress unverified contact details and disable placeholder social links in `Footer.astro` and `ContactView.astro`.

All views filter CMS strings through `src/lib/format.ts` before rendering:
- `isPublicValue(val)`: Rejects empty strings and internal/placeholder markers (`to be confirmed`, `tbc`, `tbd`, `n/a`, `pending`, `placeholder`, `coming soon`, `cms test`, `[to be added]`, `-`, `—`).
- `isInternalCode(val)` & `getPublicModel(modelNumber, code)`: Suppresses internal tracking IDs matching `/^(EQ|PR|SL|CAT|TMP|TEST)-\d+$/i` (such as `EQ-01`) while permitting genuine industrial model numbers once entered in Sanity.

---

## 6. Edge Runtime & Differentiated Inquiry Delivery (`worker/` & `functions/`)

Keep both [buyer field sets](PROJECT_CONTEXT.md) distinct. Centralize validation, `escapeHtml` and delivery in `worker/inquiry.js` for both targets.

### Routing Entrypoints
1. **Cloudflare Workers with Static Assets (`wrangler.jsonc` + `worker/index.js`)**:
   - `run_worker_first: ["/api/*"]` intercepts `/api/inquiry` (`POST` and `OPTIONS`) and returns JSON responses.
   - All other requests delegate to `env.ASSETS.fetch(request)` serving pre-rendered files from `./dist` with `not_found_handling: "404-page"`.
2. **Cloudflare Pages Functions Wrapper (`functions/api/inquiry.js`)**:
   - Thin 12-line adapter mapping `onRequestPost` -> `handleInquiryPost(context.request, context.env)` and `onRequestOptions` -> `handleInquiryOptions()`.

### Inquiry Processing Pipeline (`worker/inquiry.js`)
1. **Payload Normalization & Mode Detection**:
   - Distinguishes `inquiryType === "project"` (Turnkey / Production Line Inquiry) vs. `"equipment"` (Equipment Quote Inquiry).
2. **Anti-Spam & Input Validation**:
   - **Honeypot**: If hidden field `data.website` is non-empty, returns fake `200 { ok: true }` silently without sending email.
   - **Field Validation**: Checks required fields (`name`, `email` regex, `country`, `message`), enforces strict character limits (`120`–`5000` chars), requires `consent === true`, and validates `quantity` (`1..10000`, integer) for equipment inquiries.
   - **Optional Cloudflare Turnstile**: When `env.TURNSTILE_SECRET_KEY` is set, verifies `cf-turnstile-response` against `https://challenges.cloudflare.com/turnstile/v0/siteverify` before dispatching email.
3. **Explicit Provider Dispatch (`env.INQUIRY_PROVIDER`)**:
   - Fails loudly with `500` if `INQUIRY_PROVIDER` is unset or unsupported (prevents silent lost leads).
   - **Provider `"formspree"`**: Posts structured JSON to `env.FORMSPREE_ENDPOINT`, forwarding client `Origin`, `Referer`, `User-Agent`, and `Accept-Language` headers so Formspree's anti-abuse engine recognizes legitimate browser submissions.
   - **Provider `"resend"`**: Calls `https://api.resend.com/emails` using `env.RESEND_API_KEY` to send:
     1. **Formatted HTML Sales Lead Notification** to `env.INQUIRY_TO_EMAIL` (comma-separated recipients supported) with `reply_to` set to the buyer's email and differentiated tables for Equipment vs. Project parameters + `pageUrl` / `uiLanguage` attribution.
     2. **Best-Effort Buyer Auto-Reply Receipt** confirming LUFU received the inquiry (wrapped in `try/catch` so auto-reply failures never fail the primary lead submission).
