# LUFU Architectural & Design Decision Log (ADR)

> Historical record. For current paths and identifiers use the [file map](../README.md#map) and [architecture](ARCHITECTURE.md).

This log preserves the verified historical decisions made between December 2026's initial Phase 2 prototype and the current production-ready `lufu-astro` repository, reconstructed from conversation history and the 67-commit Git log (`4c31fb3` through `4406101`).

---

## ADR-01: Botanical Forest Palette Inspired by HEARTS (`hearts.co.jp`) + Official `#465947` Brand Mark
- **Context**: Early static B2B drafts felt rigid and visually harsh. The project owner selected `https://hearts.co.jp/` for its calm, breathable green palette and supplied the official LUFU Brand Production Delivery Pack (`#465947`).
- **Decision**: Preserve `--lufu-moss: #465947` strictly for the official LUFU horizontal SVG logos while building the surrounding UI system around harmonious forest/botanical tokens (`--lufu-forest: #24564B`, `--lufu-forest-dark: #183F36`, `--lufu-natural: #568D75`, `--lufu-mist: #E8F0EA`, `--lufu-warm-white: #F7F8F5`).
- **Consequence**: Never revert the site to dark industrial black/orange themes, and never alter the `#465947` fill inside `lufu-logo-horizontal.svg`.

## ADR-02: Migration from Legacy Single-Shell HTML Prototype (`site/`) to Astro 5 Static SSG (`lufu-astro/`)
- **Context**: The earlier `lufu-website-phase2-package/site/` prototype relied on client-side JSON/JS language switching inside heavy ~220 KB HTML shells, limiting multilingual Google indexing, canonical URLs, and CMS management.
- **Decision** (`4c31fb3`): Rebuild on **Astro 5** (`output: "static"`, `trailingSlash: "always"`, `build.format: "directory"`) so every route in every active language compiles to a standalone ~20–45 KB pre-rendered HTML document with native `<head>` SEO metadata.
- **Consequence**: `lufu-astro/` is the sole active codebase; the parent `lufu-website-phase2-package/site/` directory is archived read-only history.

## ADR-03: Two-Tier Multilingual Rollout (5 Active Launch Languages / 14 CMS-Reserved Languages)
- **Context**: The legacy prototype experimented with 14 UI languages, but machine-unverified B2B technical copy across 14 languages risked engineering inaccuracies.
- **Decision** (`4c31fb3`, `src/lib/i18n.ts`, `sanity/schemas/localized.ts`):
  - Launch publicly with **5 fully translated target export languages**: English (`en`, `/`), Thai (`th`, `/th/`), Hindi (`hi`, `/hi/`), Vietnamese (`vi`, `/vi/`), and Spanish (`es`, `/es/`), using inline SVG country flags (`FLAG_SVG`) for instant visual scanning across Windows and macOS.
  - Pre-build **14 language slots** in Sanity schemas (tucking `zh`, `id`, `pt`, `ru`, `fr`, `de`, `ar`, `ja`, `ko` inside a collapsed `futureLangs` fieldset) so future market expansion requires zero schema migration.

## ADR-04: Cloudflare Workers with Static Assets + Dual Inquiry Providers (`formspree` / `resend`)
- **Context**: Initial plans targeted Cloudflare Pages Functions + Resend (`4c31fb3`), while staging deployments needed immediate zero-domain testing on `*.workers.dev` via Formspree (`4b0e951`, `e953b82`, `844a17f`) without losing Resend production capability.
- **Decision**:
  - Adopt `wrangler.jsonc` (`worker/index.js` + `./dist` assets, `keep_vars: true`, `run_worker_first: ["/api/*"]`) as the primary Cloudflare Worker deployment target while keeping `functions/api/inquiry.js` as a thin wrapper for Cloudflare Pages compatibility.
  - Require explicit `INQUIRY_PROVIDER` (`"formspree"` or `"resend"`) in `worker/inquiry.js`, forwarding browser `Origin`/`Referer`/`User-Agent` headers to Formspree and supporting HTML notification + buyer auto-reply + optional Turnstile under Resend.

## ADR-05: Automatic Staging `noindex` & Suppression of `example.com` Canonical/Hreflang Tags
- **Context**: Deploying test builds to `*.workers.dev` without a finalized production `SITE_URL` risked either indexing staging URLs in search engines or emitting invalid `https://www.example.com/...` canonical/hreflang links (`4b0e951`, `f8905ba`).
- **Decision**: Automatically output `noindex,nofollow`, `Disallow: /` in `/robots.txt`, an empty `/sitemap.xml`, and omit canonical/`hreflang` tags whenever `SITE_URL` is unset, contains `example.com`, contains `.workers.dev`, or `PUBLIC_NOINDEX === "true"`.

## ADR-06: Sanity CMS as Single Source of Truth + Chinese Admin UX (`adminLabelZh` & ASCII IDs)
- **Context**: Early fallback merging still displayed local products/solutions even after an editor unpublished them in Sanity, and Chinese titles in Sanity Structure Builder caused Unicode pane ID crashes (`ec21596`, `c50a143`, `574d1b1`).
- **Decision**:
  - Configure Astro's Sanity client with `useCdn: false` and `perspective: "published"`. When published docs exist in Sanity, Sanity is the Single Source of Truth (unpublishing removes items; `0` published articles/projects renders clean empty states so drafts never leak).
  - Add `adminLabelZh` Chinese internal notes across CMS schemas and enforce explicit ASCII `.id("...")` on every `sanity/structure.ts` list item.

## ADR-07: Four-Pillar Integration Operating Model & Public Placeholder Hygiene
- **Context**: Commercial mushroom lines integrate specialized machines from multiple partner factories, and several product specs/contact fields in Sanity initially held test or `To be confirmed` values (`157bf56`, `f1e56fa`, `135b8a4`).
- **Decision**:
  - Position LUFU transparently on `/about/` and `/turnkey/` around its 4 real strengths: *Specialized Manufacturing Partners*, *Equipment & Process Integration*, *Engineering Coordination*, and *Project-Based Technical Support* (with explicit civil/HVAC/utility scope boundaries).
  - Centralize `isPublicValue()`, `isInternalCode()`, and `getPublicModel()` in `src/lib/format.ts` so `TBC`, `CMS Test`, placeholder emails/phones, and internal `EQ-01..03` codes never leak onto public pages or `/llms.txt`.

## ADR-08: Mushroom Variety Lineup Alignment & Process Compatibility Guardrails
- **Context**: Product-market review showed White Button, Tremella, and Antler/Velvet were lower-priority or confusing for LUFU's core bag/bottle export buyers, and bag-only machines must never appear inside bottle-only solutions (`2cda1f0`, `6c21786`, `79c8136`, `d6a6220`, `735011e`).
- **Decision**:
  - Standardize the 6 core varieties + 1 custom solution: **Shiitake**, **Oyster**, **Wood Ear**, **Enoki** (bottle), **King Oyster**, **Lion's Mane**, and **Other Mushroom Varieties**, with `301` redirects in `public/_redirects` for all retired slugs (`tremella`, `antler`, `velvet`, `white-button`, `turnkey`).
  - Enforce bag-vs-bottle compatibility both in Sanity Studio (`sanity/schemas/solution.ts` warning) and at build time (`isCompatibleProduct()` in `src/lib/sanity.ts`), and unify `stageLineup` so top process steps and bottom stage equipment cards never drift out of sync.

## ADR-09: 6-Section Industrial PDP, Auto-Hiding Category Filters & Differentiated Dual-Mode Inquiry
- **Context**: Industrial buyers evaluating machinery vs. full plants need distinct information architectures (`6c29cf9`, `685b35d`, `0659a3a`, `ba98e64`, `9a690a0`).
- **Decision**:
  - Upgrade `ProductDetailView.astro` to a 6-section European/Japanese industrial PDP (`object-fit: contain` gallery + `<dialog>` zoom lightbox, process fit, structured spec table, compatible varieties, optional demos/sheets, prefilled inquiry CTA).
  - Introduce 6 process-based `productCategory` filters on `/products/` and 3 `projectType` filters on `/projects/` that **auto-hide empty categories** until published items exist.
  - Split `InquiryForm.astro` and `worker/inquiry.js` into **Equipment Inquiry** (`quantity`, `voltageStandard`, `selectedProduct`) vs. **Project Inquiry** (`mushroomVariety`, `cultivationSystem`, `dailyTargetOutput`, `projectStage`, `existingFacility`).

## ADR-10: Document-Level Multilingual Knowledge Center (`article` + `translationGroupId`) & `/llms.txt` GEO
- **Context**: Field-level `localizedText` is ideal for short UI/product fields, but long technical engineering guides require rich tables, diagrams, authors, independent publishing schedules per language, and accurate cross-language `hreflang` (`27d1074`, `21c3759`).
- **Decision**:
  - Implement document-level i18n on `article` (`language` + `translationGroupId`), custom Portable Text blocks (`articleTable`, `articleCallout`, `articleVideo`, `articleDiagram`, `articleDownload`), `authorProfile` E-E-A-T attribution, and sticky desktop TOC.
  - Add dynamic `/llms.txt` (`src/pages/llms.txt.ts`) for AI search/answer engine visibility.

## ADR-11: Phase 1–3 Satake-Inspired Corporate Visual Upgrade (Replacing Floating Pill Header)
- **Context**: While the early floating capsule navbar worked for the initial prototype, global agro-industrial leaders (Satake, Priva, Tanaka-Giken) project stronger engineering authority through full-width architectural navigation, visual mega-menus, and uncropped industrial framing (`9303152` through `4406101`).
- **Decision**:
  - **Phase 1**: Replace the floating pill navbar with an `82px` full-width corporate `Header.astro` featuring visual photo-card Mega-Menus for Products and Mushroom Solutions, seamless transparent Header-over-Hero integration on the homepage, Ken Burns / `<video>` Hero with sticky curtain scroll reveal, and restrained `4px`–`12px` architectural radii.
  - **Phase 2**: Streamline `HomeView.astro` to 6 high-impact modules with subtle optical crosshair reticles (`+`), transparent SVG ambient lighting washes, and dark-forest global `Footer.astro`.
  - **Phase 3**: Unify all 14 inner-page templates under `src/styles/inner-pages.css` (`.p3-*` system) with immediate `opacity: 1` static rendering (eliminating `IntersectionObserver` blank-screen risks).

## ADR-12: Bounded Desktop Products Mega-Menu

- The desktop menu renders up to two rows per selection and reuses the existing localized `/products/?cat=<slug>` filter for catalog links.
- Groups with more than eight published products show up to seven eligible product cards plus a catalog card with the full count. Optional CMS fields control eligibility and order within the menu.
