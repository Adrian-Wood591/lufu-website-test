# LUFU Official Website — Design System Documentation (Phase 1, Phase 2 & Phase 3)

**Design Concept:** Modern Agricultural Engineering  
**Single Source of Truth:** `src/styles/design-tokens.css` & `src/styles/inner-pages.css`  
**Completed Scope:**  
- **Phase 1:** Global Design System Foundation, Full-Width Corporate Header & Visual Mega-Menu, Asymmetric Homepage Hero  
- **Phase 2:** Full Homepage Visual Reconstruction (Sections 01–06) & Global Corporate Footer  
- **Phase 3:** Full Website Inner-Page Visual Unification, Data Hygiene & Multi-Viewport Responsive Optimization (14 templates across 5 languages)

---

## 1. Brand & Color System

LUFU combines **Japanese industrial design discipline** (clean white space, editorial typography, geometric precision, restrained motion) with **natural agricultural vitality** (layered forest and botanical greens).

| Token | Hex | Role |
| :--- | :---: | :--- |
| `--lufu-moss` | `#465947` | Official LUFU logo color (preserved strictly) |
| `--lufu-forest` | `#24564B` | Primary corporate color — major headings, primary CTAs, dark brand bands (`How LUFU Works`, `Turnkey Workflow`, `InnerCtaBand`) |
| `--lufu-forest-dark` | `#183F36` | Hover states, Global Footer surface, high-contrast dark accents |
| `--lufu-natural` | `#568D75` | Secondary accents, eyebrows, scientific nomenclature, metadata |
| `--lufu-botanical` | `#A8C8B5` | Subtle highlights, dark-section numbering, architectural diagonal layers |
| `--lufu-mist` | `#E8F0EA` | Light botanical green band (`Mushroom Farming Solutions` overview & homepage), active form/filter states |
| `--lufu-warm-white` | `#F7F8F5` | Warm light canvas (`FAQ`, equipment studio frames, alternating inner sections, compact heroes) |
| `--lufu-white` | `#FFFFFF` | Clean primary canvas (`Core Equipment`, `Project Workflow`, scrolled Header, form surface) |
| `--lufu-graphite` | `#232C28` | Primary body text & dark headings |
| `--lufu-secondary` | `#58665F` | Supporting copy, subtitles, secondary descriptions |
| `--lufu-border` | `#DCE5DF` | Hairline structural separators & restrained borders |

---

## 2. Typography & Reading Columns

- **Primary Latin Typeface:** `Manrope` (`300`, `400`, `500`, `600`, `700`)
- **Multilingual Companion Fonts:** `Noto Sans Thai` (`300–700`), `Noto Sans Devanagari`, `IBM Plex Mono` (`400–600`)
- **Layout Widths:**
  - General container (`.p3-wrap`): `max-width: 1360px`, desktop horizontal padding `clamp(28px, 5vw, 72px)`, mobile `20px`
  - Technical article reading column (`.p3-wrap--reading` / `.ad-narrow`): `max-width: 840px`
  - Legal reading column (`.p3-wrap--legal`): `max-width: 900px` (`max-width: 74ch` paragraphs)
- **Sticky Header Anchor Offset:** All `[id]` elements use `scroll-margin-top: 102px` so in-page TOC and anchor links never land behind the sticky header.

---

## 3. Reusable Phase 3 Inner-Page Components

### 3.1 `InnerPageHero.astro`
Provides two standardized inner-page introductions without bulky legacy dark banners:
- **`variant="corporate"` (Variant A):** Used on `/products/`, `/solutions/` (`tone="mist"`), `/turnkey-projects/`, `/projects/`, and `/about/`. Features subtle diagonal forest-botanical geometry, integrated breadcrumbs, uppercase monospace eyebrow, strong left-aligned `H1`, lead copy, and optional right-hand `actions` slot.
- **`variant="compact"` (Variant B):** Used on `/resources/`, `/faqs/`, `/contact/`, and Legal pages. Clean warm-white `#F7F8F5` surface with bottom `#DCE5DF` hairline.

### 3.2 `Breadcrumbs.astro`
- **`variant="inline"`:** Embedded inside `InnerPageHero`.
- **`variant="bar"`:** Full-width `#F7F8F5` top strip with right-aligned back link (hidden on mobile `<= 900px`), used on detail templates (`ProductDetailView`, `SolutionDetailView`, `ProjectDetailView`, `ArticleDetailView`). Synchronized with localized routes and `BreadcrumbList` JSON-LD.

### 3.3 `InnerCtaBand.astro`
Consistent deep forest green (`#24564B`) conversion band at the bottom of inner pages with pure white primary CTA (`#FFFFFF` bg / `#24564B` text) and optional ghost secondary CTA.

### 3.4 Public Data Hygiene (`src/lib/format.ts`)
Shared helper module used across `ProductsView`, `ProductDetailView`, and `InquiryForm`:
- `isPublicValue(value)`: Returns `false` for empty strings or staging/unapproved placeholders (`To be confirmed`, `TBC`, `CMS Test`, `Placeholder`, `[to be added]`, `Coming soon`).
- `isInternalCode(value)`: Detects internal sequence labels (`EQ-01`, `EQ-02`, `EQ-03`, `EQUIPMENT 01`) so they are omitted from public badges and `<select>` labels while preserving CMS fields and real confirmed model numbers.

---

## 4. Template Architecture Summary (All 14 Inner Templates)

| Template | Routes (`en`, `th`, `hi`, `vi`, `es`) | Key Visual & Functional Pattern |
| :--- | :--- | :--- |
| `ProductsView.astro` | `/products/` | Corporate Hero + category filter (`?cat=`) + 3-col open industrial catalogue (`4:3` `object-fit: contain`) + placeholder hygiene |
| `ProductDetailView.astro` | `/products/[slug]/` | Breadcrumb bar + 55%/45% gallery (`object-fit: contain` + native `<dialog>` lightbox) + 6 conditional modules + `Product` JSON-LD |
| `SolutionsView.astro` | `/solutions/` | Mist Corporate Hero + `#E8F0EA` 3-col photographic variety grid + integrated full-width `Other Mushroom Varieties` bar |
| `SolutionDetailView.astro` | `/solutions/[slug]/` | Breadcrumb bar + deep-forest process flow blueprint + stage-by-stage compatible equipment matrix (`object-fit: contain`) |
| `TurnkeyView.astro` | `/turnkey-projects/` | Corporate Hero + `#24564B` 6-stage engineering workflow + 2-col Scope of Supply matrix + Turnkey systems |
| `ProjectsView.astro` | `/projects/` | Corporate Hero + conditional case filter (`?type=`) + Turnkey callout + 3-col application scenarios |
| `ProjectDetailView.astro` | `/projects/[slug]/` | Breadcrumb bar + split case hero + highlights/equipment/solutions panels |
| `AboutView.astro` | `/about/` | Corporate Hero + 6-module editorial narrative + transparent 4-pillar partner Operating Model + Mission CTA |
| `ResourcesView.astro` | `/resources/` | Compact Hero + dynamic category filter + 3-col article cards + Load More + clean Knowledge Center empty state |
| `ArticleDetailView.astro` | `/resources/[slug]/` | Breadcrumb bar + 840px reading header + sticky TOC + Portable Text tables/callouts/diagrams + `Article`/`FAQPage` JSON-LD |
| `FaqsView.astro` | `/faqs/` | Compact Hero + category filter + Phase 2 hairline accordion (`Q01`–`Qxx`) with animated `+`/`−` + `FAQPage` JSON-LD |
| `ContactView.astro` + `InquiryForm.astro` | `/contact/` | Compact Hero + 35%/65% sidebar & dual-mode Equipment/Project Inquiry form (`48px` inputs, URL prefill, Resend `/api/inquiry`) |
| `LegalView.astro` | `/privacy-policy/`, `/cookie-policy/`, `/terms-of-use/` | Compact Hero + 900px legal reading column (`74ch`) |
| `404.astro` | `/404` | Branded recovery page with direct links to Home, Products, Solutions, and Contact |

---

## 5. Accessibility & Motion Rules
- All Phase 1–3 sections render at `opacity: 1` immediately in static HTML (no `IntersectionObserver` opacity blanking).
- Focus rings (`2px solid #24564B`), `aria-pressed`, `aria-checked`, `aria-current="page"`, and `prefers-reduced-motion: reduce` are enforced across all interactive controls.
