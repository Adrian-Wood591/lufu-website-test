# LUFU Official Website — Design System Documentation (Phase 1)

**Design Concept:** Modern Agricultural Engineering  
**Single Source of Truth:** `src/styles/design-tokens.css`  
**Phase 1 Scope:** Global Design System Foundation, Global Header & Navigation, Homepage Hero Section.

---

## 1. Brand & Color System

LUFU combines **Japanese industrial design discipline** (clean white space, geometric precision, restrained motion) with **natural agricultural vitality** (layered forest and botanical greens).

| Token | Hex | Role |
| :--- | :---: | :--- |
| `--lufu-moss` | `#465947` | Official LUFU logo color (preserved strictly) |
| `--lufu-forest` | `#24564B` | Primary corporate color — major headings, primary CTAs, active nav states |
| `--lufu-forest-dark` | `#183F36` | Hover states and high-contrast surfaces |
| `--lufu-natural` | `#568D75` | Secondary visual accents & architectural graphic layers |
| `--lufu-botanical` | `#A8C8B5` | Subtle highlights & layered geometric ribbons |
| `--lufu-mist` | `#E8F0EA` | Light botanical background washes & hover surfaces |
| `--lufu-warm-white` | `#F7F8F5` | Primary warm light canvas (Hero text zone, subtle surfaces) |
| `--lufu-white` | `#FFFFFF` | Pure white content & header surfaces |
| `--lufu-graphite` | `#232C28` | Primary body copy (WCAG AAA on light surfaces) |
| `--lufu-secondary` | `#58665F` | Supporting copy, subtitles, metadata |
| `--lufu-border` | `#DCE5DF` | Hairline dividers and restrained borders |

**Target Visual Balance (Site-wide target across Phase 1 & Phase 2):**
~65% white & warm white · ~20% forest green · ~10% light botanical green · ~5% accents.

---

## 2. Typography

- **Primary Latin Typeface:** `Manrope` (weights `400`, `500`, `600`, `700`)
- **Multilingual Companion Fonts:** `Noto Sans Thai` (TH), `Noto Sans Devanagari` (HI), `IBM Plex Mono` (technical codes)

| Role | Token | Desktop Size | Weight | Line Height | Tracking |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Hero H1 | `--lufu-text-hero` | `clamp(36px, 3.85vw, 64px)` | `700` | `1.10` | `-0.028em` |
| Section H2 | `--lufu-text-h2` | `clamp(30px, 2.75vw, 44px)` | `700` | `1.18` | `-0.02em` |
| H3 | `--lufu-text-h3` | `clamp(22px, 1.8vw, 28px)` | `600` | `1.28` | `-0.01em` |
| Body | `--lufu-text-body` | `16–17px` | `400–500` | `1.65` | `0` |
| Navigation | `--lufu-text-nav` | `15px` | `500–600` | `1.2` | `0` |
| Buttons | `--lufu-text-btn` | `15px` | `600` | `1.2` | `0.01em` |

---

## 3. Layout, Spacing & Geometry

- **Max Container Width:** `1360px` (`--lufu-container-max`)
- **Horizontal Padding:** Desktop `clamp(32px, 5vw, 72px)` · Mobile `20px`
- **Spacing Scale:** `4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 120, 144px`
- **Corner Radii:** Small `4px` · Buttons `6px` · Standard cards/images `8–12px` · No pill navbars or heavy glassmorphism.

---

## 4. Button System

- **Primary (`.lufu-btn-primary`):** Solid Deep Forest Green `#24564B`, white text, `48–52px` height, `6px` radius, hover `#183F36`.
- **Secondary (`.lufu-btn-secondary`):** Transparent/white background, `1px solid rgba(36, 86, 75, 0.34)`, `#24564B` text, hover `#E8F0EA`.
- **Accessibility:** Visible `2px solid #24564B` focus-visible ring, minimum `44px` touch targets on mobile.

---

## 5. Brand Graphic Language & Motion

- **Original LUFU Motif:** Architectural angled split seam backed by layered Forest Green (`#24564B`) and Botanical Green (`#A8C8B5`) ribbons—representing precision agricultural engineering integrated with natural growth. Decorative geometry is always marked `aria-hidden="true"` and never overlaps text.
- **Motion:** Interactive controls `200–280ms cubic-bezier(0.22, 1, 0.36, 1)`; Hero photo crossfade `750ms` every `7000ms` (with static text, pause/play control, and full `prefers-reduced-motion` support).

---

## 6. Phase 2 Roadmap (Intentionally Unchanged in Phase 1)

The following areas remain untouched in Phase 1 and will adopt these tokens in Phase 2:
- Homepage sections below the Hero (Core Equipment, Solutions, How LUFU Works, Project Process, FAQ, Bottom CTA)
- Footer
- Inner pages (Products, Solutions, Projects, About Us, Resources, FAQs, Contact)
