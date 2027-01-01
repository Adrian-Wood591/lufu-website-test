# LUFU Visual Design System

This specification consolidates the LUFU visual language implemented across `src/styles/design-tokens.css`, `src/styles/inner-pages.css`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/views/HomeView.astro`, and all 13 inner-page templates.

*(The original Phase 1–3 redesign milestone report is also preserved verbatim at [`../DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md).)*

---

Preserve the approved full-width navigation and forest palette. Avoid floating pill navigation, black/neon-orange themes, Tailwind, React/Vue frontends, SPA routers and third-party animation libraries. Reuse `--lufu-*` tokens and `.p3-*` primitives before adding scoped CSS.

## 1. Design Philosophy: "Modern Agricultural Engineering"

LUFU's visual identity deliberately avoids two common B2B clichés:
1. Heavy, dark, aggressive "coal-and-steel machinery" templates (pure black `#000` + harsh safety orange).
2. Generic SaaS startup landing pages (floating pill navbars, exaggerated `32px` card bubbles, decorative stock icons).

Instead, it synthesizes two benchmark references chosen by the project owner:
- **Satake Group / Priva / Tanaka-Giken (Industrial Architectural Sophistication)**:
  - Full-width corporate header (`82px` desktop / `68px` mobile) with visual photo-card Mega-Menus.
  - Seamless transparent Header-over-Hero integration on the homepage (`seamlessHeader`).
  - Restrained architectural corner radii (`4px` buttons/inputs, `8px` cards, `12px` feature frames).
  - Structural hairline borders (`1px solid #DCE5DF`) with subtle optical crosshair reticles (`+`) at key grid intersections on the homepage.
  - Mixed-weight editorial typography (`font-weight: 300` light paired with `600/700` bold).
  - Uncropped technical equipment presentation (`object-fit: contain` on clean neutral stages).
- **HEARTS (`hearts.co.jp`) Botanical & Natural Color Harmony**:
  - Layered forest, moss, natural leaf, mist, and warm-white surfaces that evoke clean biological cultivation, breathability, and agricultural trust.

---

## 2. Color Tokens (`src/styles/design-tokens.css`)

| CSS Custom Property | Hex / Value | Mandatory Usage Rule |
| :--- | :--- | :--- |
| `--lufu-moss` | `#465947` | **Immutable Official LUFU Logo Color**. Preserved strictly for brand mark integrity (`lufu-logo-horizontal.svg`). |
| `--lufu-forest` | `#24564B` | Primary corporate headings, active navigation indicators, primary CTA buttons, dark brand callout bands. |
| `--lufu-forest-dark` | `#183F36` | Primary button hover state, Hero dark overlay base, and global dark-forest Footer surface. |
| `--lufu-natural` | `#568D75` | Secondary botanical accents, eyebrow tags, step connectors, active form focus borders. |
| `--lufu-botanical` | `#A8C8B5` | Subtle highlights on dark forest surfaces (Hero headline Part 2, dark-band accents, footer labels). |
| `--lufu-mist` | `#E8F0EA` | Soft botanical section Tint, hover pills, badge backgrounds, process chips. |
| `--lufu-warm-white` | `#F7F8F5` | Alternating breathable section background and clean inner-page banner backdrop. |
| `--lufu-white` | `#FFFFFF` | Primary page background, Mega-Menu surface, product cards, and specification tables. |
| `--lufu-graphite` | `#232C28` | Primary body copy and high-contrast titles (never pure `#000000`). |
| `--lufu-secondary` | `#58665F` | Supporting lead paragraphs, captions, metadata, and secondary table cells. |
| `--lufu-muted` | `#7A8881` | Breadcrumb separators, muted hints, disabled/reserved states. |
| `--lufu-border` | `#DCE5DF` | Hairline `1px` architectural dividers, table borders, and card outlines. |
| `--lufu-border-strong` | `#C3D2C9` | Interactive card hover borders and form input borders. |

### Ambient SVG Lighting Assets (`public/images/`)
To enrich flat CSS surfaces without heavy raster downloads, three lightweight SVG ambient lighting overlays are used across sections:
- `public/images/lufu-hero-light.svg` — Subtle radial botanical light wash over the dark Hero stage.
- `public/images/lufu-section-forest.svg` — Depth gradient overlay for dark forest CTA and Valley bands.
- `public/images/lufu-section-mist.svg` — Soft directional mist wash for light/warm-white inner-page headers.

---

## 3. Typography & Multilingual Script Support

Loaded via Google Fonts in `src/layouts/BaseLayout.astro`:
- **Primary Latin & Vietnamese Sans (`--font-sans`)**: `'Manrope'` (`300, 400, 500, 600, 700`) — clean geometric-humanist proportions suited for engineering headings and dense specification tables.
- **Thai Fallback**: `'Noto Sans Thai'` (`400, 500, 600, 700`) — prevents clipped tone marks in `/th/`.
- **Devanagari (Hindi) Fallback**: `'Noto Sans Devanagari'` (`400, 500, 600, 700`) — ensures legible conjuncts in `/hi/`.
- **Technical Monospace (`--font-mono`)**: `'IBM Plex Mono'` (`400, 500`) — used for step indices (`01`, `02`, `ST-01`), reading-time badges, voltage/capacity tags, and optical coordinate labels.

### Typographic Hierarchy
- **Homepage Hero `h1`**: `clamp(2.35rem, 4.4vw, 3.85rem)`, line-height `1.12`, tracking `-0.025em`. Uses mixed-weight contrast (`heroTitlePart1` bold white + `heroTitlePart2` light/regular `--lufu-botanical`).
- **Inner-Page Banner `h1` (`.p3-banner__title`)**: `clamp(2rem, 3.4vw, 3rem)`, tracking `-0.02em`, color `--lufu-graphite`.
- **Section `h2` (`.p3-h2`)**: `clamp(1.65rem, 2.6vw, 2.35rem)`, weight `600`, tracking `-0.02em`.
- **Eyebrow / Section Kicker (`.p3-tag`)**: `0.75rem` (`12px`), uppercase, letter-spacing `0.14em`, weight `600`, color `--lufu-forest` or `--lufu-natural`.
- **Long-Form Reading Measure**: `68ch`–`74ch` (`840px` container on `ArticleDetailView`, `900px` on `LegalView`), line-height `1.75`.

---

## 4. Layout Grid, Spacing & Geometry

- **Primary Container (`--container-max` / `.p3-wrap`)**: `1360px` max-width with responsive horizontal padding (`clamp(20px, 4vw, 48px)`).
- **Reading Containers**: `.p3-wrap--reading` (`840px` + sticky `240px` TOC rail on desktop articles), `.p3-wrap--legal` (`900px`).
- **Header Height**: `--header-height: 82px` (desktop), `--header-height-mobile: 68px` (`<= 1024px`).
- **Anchor Offset**: Global `[id] { scroll-margin-top: 102px; }` so sticky header never covers in-page anchor targets (`#specs`, `#inquiry`, `#stage-01`, TOC headings).
- **Radii Scale**:
  - `--radius-xs: 4px` (buttons, inputs, filter pills, tags)
  - `--radius-sm: 6px` (thumbnails, small callouts)
  - `--radius-md: 8px` (standard equipment/solution/article cards)
  - `--radius-lg: 12px` (featured banners, PDP gallery frame, inquiry container)
- **Shadow Restraint**: Default cards rely on `1px solid var(--lufu-border)` rather than heavy drop shadows; hover states lift gently (`translateY(-2px)`) with `--shadow-card` and `--lufu-border-strong`.

---

## 5. Global Shell & Key Component Standards

### A. Corporate Header & Visual Mega-Menus (`src/components/Header.astro`)
- **Desktop**: Full-width bar (`82px`), official horizontal LUFU logo (`152px` width) on the left, 6 primary navigation items (`Products`, `Mushroom Solutions`, `Turnkey Solutions`, `Projects`, `Resources`, `About`), inline SVG Flag Language Switcher (`EN`, `TH`, `HI`, `VI`, `ES`), and high-contrast `Send Inquiry` CTA button.
- **Seamless Homepage Mode (`seamlessHeader={true}`)**: Over the homepage Hero, the header starts transparent with white text and `lufu-logo-horizontal-white.svg`, transitioning smoothly (`--ease-industrial`) to solid white with `lufu-logo-horizontal.svg` when scrolled (`> 32px`), hovered, or when a Mega-Menu opens.
- **Visual Mega-Menus**:
  - **Products Mega-Menu**: Shares the Solutions container, split, and card geometry. The left column previews populated categories on hover or focus and links to the filtered catalog. The right grid uses four desktop columns and at most two rows. At the compact desktop breakpoint it uses two or three columns when that fits, and keeps four when seven or eight cards are visible. Thumbnails use padded `object-fit: contain` frames.
  - **Mushroom Solutions Mega-Menu**: 6 core variety photo cards (with Latin names) + custom variety / turnkey system quick links.
- **Mobile Drawer (`<= 1024px`)**: Clean full-height slide-over panel with `<details>` accordions for Products and Solutions, touch-friendly language grid (`>= 44px` tap targets), and sticky bottom Inquiry CTA. Locks `document.body` scroll while open and closes on `Escape`.

### B. Homepage 6-Module Architecture (`src/views/HomeView.astro`)
1. **Full-Bleed Cinematic Hero**: `100svh` (`min-height: 640px`, `max-height: 960px`), optional background `<video>` or multi-slide Ken Burns crossfade (`heroSlides`), dark forest directional scrim, mixed-weight `h1`, dual CTAs (`Explore Products` + `Discuss Your Project`), and sticky curtain scroll reveal (`@media (min-width: 1025px)` with `prefers-reduced-motion: no-preference`).
2. **Core Equipment Showcase**: Asymmetric editorial header + clean white machinery cards (`object-fit: contain`, process stage badge, key verified specs).
3. **Mushroom Variety Solutions Matrix**: Photo-led grid of the 6 commercial species + custom variety card with cultivation method tags.
4. **Integrated Production Systems (Turnkey Tiers)**: `01` Bag Line, `02` Bottle Line, `03` Turnkey Project Coordination process cards with clickable step pills.
5. **Engineering Capabilities & FAQ Split**: 4-pillar integration strengths paired with collapsible `<details>` buyer FAQs.
6. **Dark-Forest Project Conversion Band**: Direct dual-pathway CTA leading to `/contact/?type=project` or `/products/`.

**How LUFU Works (`#about`)** shares the Hero's light background and reuses the Core Equipment heading, architectural rail and homepage content container. On desktop four numbered capabilities with uncropped illustrations are staggered around the official logo and thin arcs. The introduction and About LUFU button sit to the right. On narrower screens the introduction follows the diagram. On phones the capabilities stack beneath the logo without offsets or arcs.

### C. Inner-Page `.p3-*` System (`src/styles/inner-pages.css` — 14 Templates)
All 13 inner views share unified `.p3-*` primitives:
- **`.p3-banner`**: Clean mist/warm-white architectural page header with breadcrumb trail, `.p3-tag` eyebrow, `.p3-banner__title`, and concise lead copy.
- **`ProductDetailView.astro` (6-Section Industrial PDP)**:
  1. Above-the-fold split: `4:3` `object-fit: contain` white stage + thumbnail switcher + native `<dialog>` zoom lightbox on the left; stage badge, `h1`, summary, key highlight pills, and dual CTAs (`Request Equipment Quote` + `Plan Complete Line`) on the right.
  2. Application & Process Integration overview (compatible cultivation systems & upstream/downstream fit).
  3. Structured Technical Specifications table (auto-filtering any unconfirmed `isPublicValue()` rows).
  4. Compatible Mushroom Solutions visual cards.
  5. Optional Equipment Demo / Technical Resource section (renders only when verified demo media or PDF sheets exist).
  6. Contextual Inquiry CTA prefilling `?type=equipment&product=<Product Name>`.
- **`SolutionDetailView.astro`**: Cultivation overview + numbered horizontal/vertical Process Flow (`steps`) + Stage-by-Stage Equipment Configuration blocks (`stageLineup` / `equipmentStages`, automatically filtered for bag-vs-bottle compatibility).
- **`ArticleDetailView.astro`**: Breadcrumbs, category & reading-time badge, `authorProfile` & `technicalReviewer` attribution bar, Executive Summary & Key Takeaways box, desktop sticky Table of Contents (`h2`/`h3` anchors), rich Portable Text components (tables, callouts, process diagrams, embedded videos, downloadable files), article FAQ accordion, references list, related equipment/solutions, and contextual inquiry CTA.

### D. Corporate Dark-Forest Footer (`src/components/Footer.astro`)
- Full-bleed `--lufu-forest-dark` (`#183F36`) surface using `lufu-logo-horizontal-white.svg`.
- 4-column desktop grid: Brand & verified contact summary | Core Equipment & Systems | Mushroom Varieties | Company, Resources & Legal (`/privacy-policy/`, `/cookie-policy/`, `/terms-of-use/`).
- Social icon row (Facebook, YouTube, Instagram, LinkedIn, TikTok): renders live external links when configured in Sanity `siteSettings`, or clean non-navigating "Channel coming soon" reserved icons when placeholder/empty.

---

## 6. Accessibility, Performance & Motion Rules

1. **Immediate Content Visibility**: Never hide page sections with `opacity: 0` waiting for JavaScript scroll observers. Every `.p3-section` and homepage block must be 100% readable if JS fails or during automated screenshots/crawling.
2. **Reduced Motion**: Respect `@media (prefers-reduced-motion: reduce)` across Ken Burns slides, sticky Hero curtain, and smooth scroll transitions.
3. **Image Integrity**:
   - Equipment photos on listings, galleries and mega-menus: `object-fit: contain` on `#FFFFFF` or `--lufu-warm-white` frame; **no watermarks, no third-party Chinese factory banners/logos in backgrounds**.
   - Hero, variety, and editorial photos: `object-fit: cover` with explicit `aspect-ratio` (`16/10` or `4/3`) and `loading="lazy"` below the fold (`loading="eager"` + `fetchpriority="high"` only on primary Hero/PDP image).
4. **Contrast & Focus**: Maintain WCAG AA contrast (`>= 4.5:1` body text) and visible `:focus-visible` outlines (`2px solid var(--lufu-forest)`).
