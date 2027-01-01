# LUFU Development Roadmap & Outstanding Tasks

**当前阶段：测试站上线前准备。** 内容、图片与联系方式核实见 §2，正式域名切换见 §3，后续扩展见 §4。远端发布状态需另行核实。

---

## 1. Completed Engineering Milestones (Done)

- [x] **Astro 5 Static Multilingual Architecture**: Independent pre-rendered HTML pages across 5 active languages (`en`, `th`, `hi`, `vi`, `es`) with inline SVG flag switcher and local offline build fallback.
- [x] **Phase 1–3 "Modern Agricultural Engineering" Visual System**: Full-width corporate Header with visual Mega-Menus, seamless Header-Hero integration, Ken Burns + sticky curtain Hero, 6-module Homepage, dark-forest Footer, and unified `.p3-*` system across all 13 inner-page templates.
- [x] **Sanity CMS V2.1 Content Architecture (`s91vrqab`)**: [local schema registry](CMS_GUIDELINES.md), Studio at `https://lufu-cms-test.sanity.studio/`, Chinese admin helper labels (`adminLabelZh`), explicit ASCII Structure Builder IDs, 6 process-based product categories, 8 process stages (`ST-01..08`), unified `stageLineup`, and bag-vs-bottle compatibility guardrails.
- [x] **6-Section Industrial Product Detail Page (PDP)**: Uncropped `object-fit: contain` stage, thumbnail switcher + `<dialog>` lightbox, process integration section, auto-filtered spec table, compatible varieties, and prefilled inquiry links.
- [x] **Desktop Products Mega-Menu**: Two-row category previews, filtered catalog links, and optional Sanity controls for featured equipment and menu order.
- [x] **Knowledge Center & Author E-E-A-T Engine**: Document-level multilingual `article` schema (`translationGroupId` bidirectional `hreflang`), rich Portable Text blocks (tables, callouts, process diagrams, videos, downloads), `authorProfile`, and sticky TOC.
- [x] **Differentiated Inquiry System**: Dual-mode **Equipment Inquiry** vs. **Project Inquiry** form (`InquiryForm.astro`) and edge handler (`worker/inquiry.js` + `functions/api/inquiry.js`) supporting Formspree, Resend (with buyer auto-reply), honeypot, and optional Cloudflare Turnstile.
- [x] **SEO & GEO Foundation**: Automatic staging `noindex` / `example.com` protection, dynamic `sitemap.xml`, `robots.txt`, `/llms.txt`, JSON-LD `@graph`, and `301` legacy variety/product `_redirects`.

---

## 2. Outstanding Content & Data Verification Tasks (Pre-Launch Priority)

These items do **not** require code refactoring; they are verified content/data updates pending in Sanity Studio (`https://lufu-cms-test.sanity.studio/`) as documented in [`../LUFU_WEBSITE_MAINTENANCE.md`](../LUFU_WEBSITE_MAINTENANCE.md):

1. **Clean Up `Mushroom Bagging Machine` (`EQ-01`) Test Specs in Sanity**:
   - `capacity`: Currently holds `1,200 bags/h (CMS Test)` (presently auto-hidden by `isPublicValue()` because of `(CMS Test)`). Update to the verified factory hourly capacity range without `(CMS Test)` so it displays publicly.
   - `dimensions`: Currently holds `1800 × 900 × 150`. Confirm with factory engineering whether height is `1500` and append explicit unit (`mm`).
2. **Unify Commercial Equipment Photography**:
   - Replace remaining inconsistent machinery images with clean, uniform-background industrial photos (`4:3`, `>= 1600x1200 px`, zero watermarks, zero third-party Chinese workshop banners or signage).
   - Populate real confirmed specs (`capacity`, `power`, `voltage`, `dimensions`, `weight`, and public `modelNumber`) for `Mushroom Substrate Mixer` (`EQ-02`) and `Bag Neck Ring & Cap Pressing Machine` (`EQ-03`).
3. **Complete Spanish (`/es/`) FAQ Translations**:
   - In Sanity `常见问题 (FAQ)`, translate the first 2 FAQ entries' `es` (`Español`) fields from English into Spanish so `/es/` and `/es/faqs/` are 100% Spanish.
4. **Populate Official Corporate Contact & Social Channels (`Global Settings`)**:
   - Replace placeholder contact values in `站点全局设置 (Global Settings)` with LUFU's official sales email, WhatsApp/phone number, physical business address, working hours, and real social channel URLs (Facebook, YouTube, Instagram, LinkedIn, TikTok).

Replace the [How LUFU Works placeholder illustrations](../public/images/lufu-works/) with approved cutout photography as it becomes available.

---

## 3. Production Domain Cutover Checklist

Execute in order once LUFU's official custom domain and business email are finalized:

- [ ] **Step 1 — Bind Custom Domain**: Attach the official domain (`https://www.<domain>.com`) to the Cloudflare Worker / Pages project with automatic SSL/TLS.
- [ ] **Step 2 — Switch Production Email Provider to Resend**:
  - Verify the sending domain in Resend (SPF / DKIM DNS records).
  - Set `INQUIRY_PROVIDER=resend`, `RESEND_API_KEY`, `INQUIRY_TO_EMAIL`, and `INQUIRY_FROM_EMAIL` in Cloudflare runtime secrets.
  - Submit one live Equipment Inquiry and one live Project Inquiry on `/contact/` to confirm sales delivery + buyer auto-reply receipt.
- [ ] **Step 3 — Enable Bot Protection (Optional Recommended)**:
  - Create a Cloudflare Turnstile widget for the production domain; set `PUBLIC_TURNSTILE_SITE_KEY` (build var) and `TURNSTILE_SECRET_KEY` (Worker secret).
- [ ] **Step 4 — Enable Search Engine Indexing**:
  - Set `SITE_URL=https://www.<domain>.com` and `PUBLIC_NOINDEX=false` in Cloudflare build environment variables.
  - Trigger a clean production build and verify `/robots.txt` shows `Allow: /`, `/sitemap.xml` lists all 5 language URLs, and `<meta name="robots" content="index,follow">` is active.
- [ ] **Step 5 — Configure Sanity -> Cloudflare Auto-Publish Webhook**:
  - Add a Cloudflare Deploy Hook URL to Sanity (`Manage -> API -> Webhooks`) triggered on document create/update/delete in `production` so content edits publish automatically without manual developer deploys.
- [ ] **Step 6 — Analytics & Search Console**:
  - Configure `PUBLIC_GA4_ID` and `PUBLIC_GSC_VERIFICATION` if desired, and submit `https://www.<domain>.com/sitemap.xml` in Google Search Console.

---

## 4. Phase 2+ Future Expansion Backlog

1. **Expand Equipment Catalog Across All 6 Process Categories**:
   - Publish verified equipment models in Sanity for the 4 currently empty process categories (`Sterilization & Cooling`, `Inoculation & Spawn Handling`, `Growing Room & Handling Systems`, `Harvesting, Drying & Packaging`). Their category filter pills on `/products/` will appear automatically once populated.
   - Link stage-appropriate machines into each `solution`'s `stageLineup` (`ST-01`..`ST-08`).
2. **Publish Verified Project References (`projectCase`)**:
   - Add customer-authorized export/domestic project references (`turnkey`, `production-line`, `equipment`). Avoid invented customer names; anonymized descriptors ("Commercial Shiitake Bag Line — Southeast Asia") are acceptable when factual.
3. **Publish Full Technical Articles & Brochures (`article`, `resourceItem`)**:
   - Author in-depth B2B guides (e.g., *Bag vs. Bottle Cultivation Investment Comparison*, *Autoclave vs. Atmospheric Sterilization for Hardwood Substrates*) and upload downloadable PDF spec sheets.
4. **Incremental Activation of Remaining 9 Reserved Languages**:
   - Sanity already stores fields for `zh`, `id`, `pt`, `ru`, `fr`, `de`, `ar`, `ja`, `ko`.
   - For each new target market: create `src/lib/locales/<lang>.ts`, add human-reviewed Sanity translations, verify typography/RTL layout (`ar`), and append the code to `ACTIVE_LANGS` in `src/lib/i18n.ts`.
