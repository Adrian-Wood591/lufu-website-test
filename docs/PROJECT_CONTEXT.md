# LUFU Project Context & Business Requirements

This document captures LUFU's commercial positioning, real-world operating model, target international B2B customer personas, product and mushroom variety taxonomy, and editorial integrity standards.

---

## 1. Brand & Commercial Positioning

- **Brand Name**: **LUFU** (`LUFU — Mushroom Technology`)
- **Market Segment**: International B2B commercial mushroom farming equipment, production line integration, and turnkey mushroom farm engineering coordination.
- **Geographic Supply Base**: China (leveraging China's mature commercial edible mushroom machinery supply chain for global export buyers).
- **Primary Export Regions & Launch Languages**:
  - Global English-speaking B2B markets (`en`, root `/`)
  - Southeast Asia — Thailand (`th`, `/th/`) and Vietnam (`vi`, `/vi/`)
  - South Asia — India (`hi`, `/hi/`)
  - Latin America & Spain — Spanish-speaking markets (`es`, `/es/`)
  - *Future expansion prepared in CMS*: Chinese (`zh`), Indonesian (`id`), Portuguese (`pt`), Russian (`ru`), French (`fr`), German (`de`), Arabic (`ar`), Japanese (`ja`), Korean (`ko`).

---

## 2. Real Operating Model (The Four-Pillar Integration Architecture)

A foundational requirement of the LUFU website (established in `AboutView.astro` and `TurnkeyView.astro`) is **commercial and engineering honesty** about how commercial mushroom projects are delivered:

> Commercial mushroom production spans multiple distinct engineering disciplines—substrate crushing/mixing, precision bagging or bottle filling, high-pressure autoclave or atmospheric sterilization, clean inoculation, climate-controlled incubation/fruiting, and post-harvest drying/processing. Rather than falsely claiming to fabricate every machine category inside one isolated workshop, **LUFU operates as an accountable single-point engineering and integration partner**.

Every corporate narrative, solution page, and turnkey scope statement must align with these **4 Pillars**:

1. **Specialized Manufacturing Partners**: Working directly with vetted Chinese mushroom machinery manufacturers across substrate preparation, bagging/bottling, sterilization, inoculation, and post-harvest handling.
2. **Equipment & Process Integration**: Matching capacities, upstream/downstream mechanical interfaces, and container formats (`bag`, `bottle`, or `shelf`) to the buyer's specific mushroom variety and local raw materials (sawdust, corncob, cottonseed hull, straw).
3. **Engineering Coordination**: Consolidating technical specifications, local electrical standards (`380V/50Hz`, `220V/60Hz`, `415V/50Hz`, `480V/60Hz`, etc.), pre-shipment factory inspection, export crating, and multi-supplier container logistics under one accountable contract.
4. **Project-Based Technical Support**: Providing plant layout and workflow guidance, installation and commissioning coordination, operator training, and spare parts planning—while **explicitly delineating scope boundaries** (civil building construction, boilers/steam piping, primary utilities, HVAC/climate rooms, permits, and local labor are defined per project agreement rather than overpromised as blanket defaults).

---

## 3. Target Customers & Dual Conversion Pathways

LUFU serves two distinct B2B buyer profiles, reflected directly in the website's navigation, CTAs, and dual-mode inquiry architecture (`src/components/InquiryForm.astro` + `worker/inquiry.js`):

### Pathway A — Equipment Buyers (`inquiryType = "equipment"`)
- **Who They Are**: Existing commercial mushroom farms, spawn/substrate producers, or agricultural distributors seeking standalone machines, replacements, or single-stage capacity bottlenecks.
- **What They Care About**: Machine suitability for their container type (bag vs. bottle), hourly output capacity, physical footprint, electrical voltage/frequency compatibility, durability, and export lead time.
- **Key Form Fields**: `selectedProduct`, `quantity`, `targetCapacity`, `voltageStandard`, plus contact/country details.
- **Entry Points**: Product catalog (`/products/`), Product Detail Pages (`/products/[slug]/`, which prefill `?type=equipment&product=...`), and Header "Products" Mega-Menu.

### Pathway B — Project & Turnkey Investors (`inquiryType = "project"`)
- **Who They Are**: Agricultural investors, food/agribusiness groups, and expanding farm operators planning a new mushroom facility, scaling from manual to semi-automatic/automated lines, or building a complete bag/bottle plant.
- **What They Care About**: End-to-end process flow (`ST-01` Raw Material Handling through `ST-08` Harvesting & Processing), stage-by-stage capacity matching, facility layout, cultivation system choice (bag vs. bottle vs. shelf), and commissioning support.
- **Key Form Fields**: `mushroomVariety`, `cultivationSystem`, `dailyTargetOutput`, `projectStage` (planning, feasibility, ready to procure, expansion), `existingFacility` (greenfield vs. existing building), plus project notes.
- **Entry Points**: Mushroom Solutions (`/solutions/[slug]/`), Turnkey Solutions (`/turnkey-projects/`), Projects (`/projects/`), and Homepage Hero "Discuss Your Project" CTA (`/contact/?type=project`).

---

## 4. Product & Solution Domain Taxonomy

### A. 6 Process-Based Equipment Categories (`productCategory`)
Products are organized along the real commercial mushroom production workflow. Empty categories automatically hide their filter tabs on `/products/` until populated in Sanity:

1. **Substrate Preparation Equipment** (`substrate-preparation`) — Crushing, grinding, wetting, and ribbon/paddle mixing (`Mushroom Substrate Mixer`, internal code `EQ-02`).
2. **Bagging & Sealing Equipment** (`bagging-sealing`) — Precision substrate bagging, sleeve/collar handling, and sealing (`Mushroom Bagging Machine`, internal code `EQ-01`; `Bag Neck Ring & Cap Pressing Machine`, internal code `EQ-03`).
3. **Sterilization & Cooling Equipment** (`sterilization-cooling`) — Atmospheric steamers, pressure autoclaves, cooling transfer equipment *(category pre-configured in Sanity, awaiting published models)*.
4. **Inoculation & Spawn Handling** (`inoculation-spawn`) — Cleanroom liquid/solid inoculation machines and laminar workstations *(category pre-configured, awaiting published models)*.
5. **Growing Room & Handling Systems** (`growing-handling`) — Racks, conveyors, basket/tray loaders, environmental support equipment *(category pre-configured, awaiting published models)*.
6. **Harvesting, Drying & Packaging** (`post-harvest-processing`) — Trimmers, dryers, vacuum/freshness sealers *(category pre-configured, awaiting published models)*.

### B. 6 Core Mushroom Variety Solutions + Custom Varieties (`solution`)
Following market alignment iterations in December 2026 (replacing White Button, Tremella, and Antler/Velvet with higher-demand export varieties), LUFU's canonical solution lineup is:

| Order | Variety Name | Slug | Latin Name | Primary Cultivation System |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Shiitake** | `shiitake` | *Lentinula edodes* | Bag cultivation (sawdust/hardwood logs) |
| 2 | **Oyster Mushroom** | `oyster` | *Pleurotus ostreatus* | Bag / hanging-bag / shelf substrate systems |
| 3 | **Wood Ear Mushroom** | `wood-ear` | *Auricularia auricula-judae* | Sterilized sawdust bag cultivation |
| 4 | **Enoki Mushroom** | `enoki` | *Flammulina velutipes* | Automated polypropylene **bottle** cultivation |
| 5 | **King Oyster Mushroom** | `king-oyster` | *Pleurotus eryngii* | Commercial **bottle** or precision bag cultivation |
| 6 | **Lion's Mane Mushroom** | `lions-mane` | *Hericium erinaceus* | Sterilized sawdust bag cultivation (culinary & functional market) |
| 7 | **Other Mushroom Varieties** | `other-varieties` | *Custom Commercial Species* | Custom-configured around local substrates & target species |

*(Note: Legacy slugs `tremella`, `antler`, `velvet`, `white-button`, and `turnkey` are permanently redirected via `301` rules in `public/_redirects`.)*

### C. 3 Turnkey System Tiers (`turnkeySolution`) & 3 Project Case Categories (`projectCase`)
- **Turnkey Tiers (`/turnkey-projects/`)**:
  1. `bag` — Bag Cultivation Line (flexible, widely adopted for Shiitake, Oyster, Wood Ear, Lion's Mane)
  2. `bottle` — Bottle Cultivation Line (high-automation continuous cycling for Enoki, King Oyster, Hypsizygus)
  3. `turnkey` — Complete Farm Project Coordination (end-to-end engineering, layout, equipment integration, and commissioning)
- **Project Reference Categories (`/projects/`)**:
  - `turnkey` (Turnkey Farm Projects)
  - `production-line` (Integrated Production Lines)
  - `equipment` (Key Equipment Supply)
  *(Like Product Categories, filter tabs for Project Categories with zero published items automatically hide on the frontend.)*

---

## 5. Brand Assets Archive

The official master brand package resides in the sibling workspace folder `../5LUFU_Brand_Production_Delivery_Pack_465947/`:
- **Official Brand Color**: `#465947` (LUFU Moss Green)
- **Production Web Assets Copied into `lufu-astro/public/`**:
  - `public/assets/lufu-logo-horizontal.svg` (Standard horizontal mark for white/light backgrounds)
  - `public/assets/lufu-logo-horizontal-white.svg` (Pure white mark for dark-forest Footer and transparent Homepage Hero header)
  - `public/assets/favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon-180x180.png`, `favicon.svg`
- Additional print (CMYK PDF/EPS), social avatar, and factory machine nameplate (DXF/SVG) files remain archived in `5LUFU_Brand_Production_Delivery_Pack_465947/` for offline manufacturing and marketing use.

---

## 6. Content Honesty & Placeholder Hygiene Policy

Because LUFU is actively verifying final factory specifications, machine photos, and real customer project authorizations prior to official domain launch:
- Unconfirmed specs in Sanity (`To be confirmed`, `TBC`, `CMS Test`, `Placeholder`, `[to be added]`) are **never displayed to buyers** (`isPublicValue()` in `src/lib/format.ts`).
- Internal catalog tracking codes (`EQ-01`, `EQ-02`, `EQ-03`) are **never shown as public model numbers** (`isInternalCode()` / `getPublicModel()`).
- When `projectCase` or `article` collections have zero published documents in Sanity, the frontend renders clean, honest B2B empty/request states ("Project references available upon direct engineering inquiry") rather than leaking unfinished drafts or fabricated stories.
