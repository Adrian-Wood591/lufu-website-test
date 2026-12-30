# LUFU Official Website — Design System Documentation (Phase 1 & Phase 2)

**Design Concept:** Modern Agricultural Engineering  
**Single Source of Truth:** `src/styles/design-tokens.css`  
**Completed Scope:**  
- **Phase 1:** Global Design System Foundation, Full-Width Corporate Header & Visual Mega-Menu, Asymmetric Homepage Hero  
- **Phase 2:** Full Homepage Visual Reconstruction (Sections 01–06) & Global Corporate Footer

---

## 1. Brand & Color System

LUFU combines **Japanese industrial design discipline** (clean white space, editorial typography, geometric precision, restrained motion) with **natural agricultural vitality** (layered forest and botanical greens).

| Token | Hex | Role |
| :--- | :---: | :--- |
| `--lufu-moss` | `#465947` | Official LUFU logo color (preserved strictly) |
| `--lufu-forest` | `#24564B` | Primary corporate color — major headings, primary CTAs, dark brand bands (`How LUFU Works`, `Bottom CTA`) |
| `--lufu-forest-dark` | `#183F36` | Hover states, Global Footer surface, high-contrast dark accents |
| `--lufu-natural` | `#568D75` | Secondary accents, eyebrows, scientific nomenclature, metadata |
| `--lufu-botanical` | `#A8C8B5` | Subtle highlights, dark-section numbering, architectural diagonal layers |
| `--lufu-mist` | `#E8F0EA` | Light botanical green band (`Mushroom Farming Solutions`), hover surfaces |
| `--lufu-warm-white` | `#F7F8F5` | Warm light canvas (`FAQ` section, equipment studio frames) |
| `--lufu-white` | `#FFFFFF` | Clean primary canvas (`Core Equipment`, `Project Workflow`, scrolled Header) |
| `--lufu-graphite` | `#232C28` | Primary body text & dark headings |
| `--lufu-secondary` | `#58665F` | Supporting copy, subtitles, secondary descriptions |
| `--lufu-border` | `#DCE5DF` | Hairline structural separators & restrained borders |

### Homepage Visual Rhythm (Phase 1 + Phase 2)
1. **Hero:** Luminous white + ethereal botanical mist + sweeping diagonal photography (Sticky Curtain base)
2. **Core Equipment:** Clean white (`#FFFFFF`) open industrial catalogue
3. **Mushroom Solutions:** Light botanical green (`#E8F0EA`) photographic variety grid
4. **How LUFU Works:** Deep forest green (`#24564B`) asymmetric engineering credibility band
5. **Project Implementation Process:** Clean white (`#FFFFFF`) connected 3×2 engineering workflow
6. **FAQ:** Warm white (`#F7F8F5`) hairline-ruled two-column editorial accordion
7. **Bottom Inquiry CTA:** Deep forest green (`#24564B`) band with controlled industrial photography & single white CTA
8. **Global Footer:** Dark forest green (`#183F36`) four-column corporate footer

---

## 2. Typography

- **Primary Latin Typeface:** `Manrope` (weights `300`, `400`, `500`, `600`, `700`)
- **Multilingual Companion Fonts:** `Noto Sans Thai` (`300–700`), `Noto Sans Devanagari`, `IBM Plex Mono` (`400–600`)
- **Heading Hierarchy:** Single `H1` in Hero (mixed-weight `700` + `300` editorial contrast), `H2` for primary sections, `H3` for products, varieties, capabilities, and workflow stages.

| Role | Token | Desktop Size | Weight | Line Height | Tracking |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Hero H1 | `--lufu-text-hero` | `clamp(38px, 3.9vw, 66px)` | `700` / `300` | `1.12` | `-0.026em` |
| Section H2 | `--lufu-text-h2` | `clamp(30px, 2.75vw, 44px)` | `700` | `1.18` | `-0.022em` |
| H3 | `--lufu-text-h3` | `clamp(19px, 1.55vw, 23px)` | `600` | `1.30` | `-0.015em` |
| Body | `--lufu-text-body` | `16–17px` | `400` | `1.65–1.72` | `0` |
| Navigation | `--lufu-text-nav` | `15px` | `500` | `1.2` | `0` |
| Buttons | `--lufu-text-btn` | `15px` | `600` | `1.2` | `0.01em` |

---

## 3. Phase 2 Reusable Component Patterns

### 3.1 Industrial Product Presentation (`.p2-product`)
- **Layout:** Open 3-column desktop / 2-column tablet / 1-column mobile grid; adapts dynamically to any number of CMS products.
- **Photography:** `4:3` studio frame (`#F7F8F5`, `20px` inner padding, `object-fit: contain`) so machine geometry is never cropped or distorted.
- **Data Hygiene:** Redundant sequence labels (`EQ-01`, `EQ-02`, `EQ-03`) and unconfirmed placeholders (`To be confirmed`, `TBC`, `CMS Test`, `Placeholder`) are conditionally hidden while preserving underlying CMS fields.

### 3.2 Mushroom Variety Presentation (`.p2-variety` + `.p2-var-other`)
- **Layout:** Full-width `#E8F0EA` surface; 3×2 desktop / 2-col tablet / 1-col mobile photographic grid (`4:3`, `object-fit: cover`).
- **Orphan-Cell Prevention:** `Other Mushroom Varieties` renders as a dedicated full-width integrated exploration bar below the featured grid.

### 3.3 Dark Forest Green Brand Section (`.p2-sec--forest`)
- **Composition:** Asymmetric `46%` editorial industrial photography (`6:7` aspect ratio on desktop, `16:10` on tablet/mobile) + `54%` high-contrast white editorial capability list (`01`–`04`) separated by `rgba(255,255,255,0.16)` hairlines.
- **Fallback:** If no image is configured in CMS, collapses gracefully to a clean typography-led layout without rendering empty boxes.

### 3.4 Connected Engineering Workflow (`.p2-workflow`)
- **Markup:** Semantic `<ol>` preserving `01 → 02 → 03` / `04 → 05 → 06` natural reading order.
- **Desktop:** 3-column × 2-row grid with circular numbered nodes (`40×40px`) linked by continuous horizontal hairline tracks.
- **Mobile (`<= 720px`):** Vertical connected timeline with continuous left hairline passing through each stage node.

### 3.5 Editorial FAQ Accordion (`.p2-faq-grid`)
- **Layout:** `38%` left sticky intro & CTAs / `62%` right hairline-ruled accordion list with animated `+` / `−` CSS indicator.
- **Accessibility & SEO:** All answers remain in static HTML (matching `FAQPage` JSON-LD), full keyboard navigation, `aria-expanded`, `aria-controls`, and visible `2px` focus rings.

### 3.6 Bottom Inquiry CTA (`.p2-cta-band`)
- **Visual:** Deep forest green `#24564B` band with subtle monochrome industrial photo wash (`opacity: 0.16`) and a single high-contrast pure white button (`#FFFFFF` bg / `#24564B` text).

### 3.7 Global Corporate Footer (`.lufu-footer`)
- **Visual:** Dark forest green `#183F36` with official reversed white logo (`/assets/lufu-logo-horizontal-white.svg`), 4 balanced columns, and bottom legal bar.
- **Incomplete CMS Field Protection:** Automatically hides unfinalized staging strings (`[to be added]`, `Full company introduction to be added`, `Coming soon`, empty contact rows, and unconfigured social links) while preserving all Sanity CMS fields for instant automatic display once populated.

---

## 4. Animation & Progressive Enhancement Guidelines
- **Visible by Default:** All Phase 2 homepage sections render at `opacity: 1` immediately in static HTML—never gated behind `IntersectionObserver` `opacity: 0` rules—eliminating blank sections during rapid scrolling.
- **Restrained Motion:** Subtle hover image scaling (`1.03–1.045`), arrow nudge (`+4px`), Hero Ken Burns slow drift (`8.5s`), and desktop Sticky Curtain Reveal. All motion respects `prefers-reduced-motion: reduce`.

---

## 5. Phase 3 Roadmap (Reserved for Next Phase)
- Product listing (`/products/`) & Product detail pages (`/products/[slug]/`)
- Individual mushroom solution pages (`/solutions/[slug]/`)
- Projects & case study pages (`/projects/`, `/turnkey-projects/`)
- About Us, Resources, FAQs, Contact/Inquiry forms, and Legal pages
