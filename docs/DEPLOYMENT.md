# LUFU Deployment, Environment Variables & Operations Guide

This guide documents how `lufu-astro/` and `lufu-astro/sanity/` are built, configured, deployed, and rolled back safely.

> **Security Rule**: Only variable **names** and structural examples are documented here. Never commit real secret values or API keys into Git or Markdown files.

---

## 1. Environment Variable Matrix (`.env.example`)

Variables divide strictly into **Build-Time Variables** (read by Astro/Node during `npm run build`) and **Runtime Variables/Secrets** (read by Cloudflare Worker `worker/inquiry.js` on `POST /api/inquiry`).

### A. Build-Time Environment Variables (Astro Static Build)

| Variable Name | Required? | Staging Value | Production Value | Purpose |
| :--- | :---: | :--- | :--- | :--- |
| `SITE_URL` | Yes (Prod) | Leave unset or `https://<worker>.workers.dev` | `https://www.<confirmed-domain>.com` | Canonical URL base, `hreflang`, `sitemap.xml`, JSON-LD, `/llms.txt`. |
| `PUBLIC_NOINDEX` | Recommended | `"true"` | `"false"` (or unset) | Forces `noindex,nofollow`, `Disallow: /`, and empty sitemap when `"true"`. |
| `SANITY_PROJECT_ID` | Recommended | `s91vrqab` | `s91vrqab` | Connects Astro build to LUFU's Sanity CMS project (falls back to local data if unset). |
| `SANITY_DATASET` | Recommended | `production` | `production` | Sanity dataset name. |
| `SANITY_API_VERSION` | Optional | `2025-01-01` | `2025-01-01` | Sanity GROQ API version date. |
| `SANITY_READ_TOKEN` | Optional | *(Secret if private dataset)* | *(Secret if private dataset)* | Only needed if the Sanity dataset is switched from public to private visibility. |
| `PUBLIC_TURNSTILE_SITE_KEY` | Optional | *(Unset or test sitekey)* | `<Cloudflare Turnstile Site Key>` | Renders the client-side Cloudflare Turnstile widget inside `InquiryForm.astro`. |
| `PUBLIC_GA4_ID` | Optional | *(Unset on staging)* | `G-XXXXXXXXXX` | Injects Google Analytics 4 tag in `BaseLayout.astro`. |
| `PUBLIC_GSC_VERIFICATION` | Optional | *(Unset on staging)* | `<GSC verification token>` | Injects `<meta name="google-site-verification">` in `BaseLayout.astro`. |

### B. Runtime Variables & Secrets (Cloudflare Worker / Pages `/api/inquiry`)

| Variable Name | Required When | Type | Purpose |
| :--- | :--- | :---: | :--- |
| `INQUIRY_PROVIDER` | **Always Required** | Plain Text | Explicit delivery mode: `"formspree"` (current test setup) or `"resend"` (recommended production setup). |
| `FORMSPREE_ENDPOINT` | `INQUIRY_PROVIDER="formspree"` | Secret / URL | Full Formspree form endpoint (`https://formspree.io/f/xxxxxxxx`). |
| `RESEND_API_KEY` | `INQUIRY_PROVIDER="resend"` | **Secret** | Resend API key (`re_...`) with permission to send from `INQUIRY_FROM_EMAIL`. |
| `INQUIRY_TO_EMAIL` | `INQUIRY_PROVIDER="resend"` | Plain / Secret | Destination LUFU sales inbox (supports comma-separated addresses). |
| `INQUIRY_FROM_EMAIL` | `INQUIRY_PROVIDER="resend"` | Plain Text | Verified Resend sender identity, e.g., `LUFU Website <inquiry@yourdomain.com>`. |
| `TURNSTILE_SECRET_KEY` | Turnstile enabled | **Secret** | Server-side verification secret paired with `PUBLIC_TURNSTILE_SITE_KEY`. |

### C. Sanity CLI Migration Variable (Local Terminal Only — Never Deployed)
- `SANITY_WRITE_TOKEN`: Used strictly by administrative CLI scripts in `sanity/*.mjs` when explicitly authorized to seed categories or taxonomy records.

---

## 2. Deployment Architecture & Workflows

Follow [AGENTS.md](../AGENTS.md) for verified test pushes. A push may trigger a connected build. Confirm deployment separately. CLI and Studio publish commands below require explicit authorization.

### Target 1 (Primary): Cloudflare Workers with Static Assets (`wrangler.jsonc`)
Configured in `lufu-astro/wrangler.jsonc`:
- **Worker Name**: `lufu-website-test`
- **Compatibility Date**: `2025-01-01`
- **Worker Entrypoint**: `worker/index.js`
- **Static Assets Directory**: `./dist` (`not_found_handling: "404-page"`, `run_worker_first: ["/api/*"]`)
- **Dashboard Secret Safety**: `"keep_vars": true` ensures CLI/Git deployments do **not** wipe runtime secrets/variables configured in the Cloudflare dashboard.

**Git-Connected Build Settings (Cloudflare Workers Builds)**:
- **Repository**: `https://github.com/Adrian-Wood591/lufu-website-test.git` (branch `main`)
- **Root Directory**: `/` (repo root corresponds to `lufu-astro/`)
- **Build Command**: `npm run build`
- **Deploy Command**: `npx wrangler deploy`

### Target 2 (Compatible Alternative): Cloudflare Pages
Because `functions/api/inquiry.js` wraps `worker/inquiry.js` and `public/_headers` + `public/_redirects` copy automatically into `dist/`, the exact same repository works out-of-the-box on **Cloudflare Pages**:
- **Framework Preset**: `Astro`
- **Build Command**: `npm run build`
- **Build Output Directory**: `dist`

### Target 3: Sanity Studio Hosting (`lufu-astro/sanity/`)
The CMS editing interface is deployed independently to Sanity's managed Studio hosting (`https://lufu-cms-test.sanity.studio/`):
```bash
cd sanity
npm install
npm run build        # Verify TypeScript & schema validity first
npm run deploy       # Publishes Studio UI update (does NOT alter dataset documents)
```

---

## 3. Edge Headers & Redirects (`public/`)

- **`public/_headers`**:
  - Global security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, restrictive `Permissions-Policy`).
  - Long-lived immutable caching (`max-age=31536000, immutable`) on `/assets/*` and `/_astro/*`, paired with `max-age=604800` on `/images/*`.
- **`public/_redirects`**:
  - See [redirect coverage](SEO_GEO_STRATEGY.md) §5 for current rules and language checks.
  - *(Note: On Cloudflare Workers Static Assets, `public/_headers` and `public/_redirects` inside `./dist` are natively supported by Cloudflare's asset router.)*

---

## 4. Rollback & Recovery Procedures

Five milestone Git tags exist in `lufu-astro/` for rapid comparison or emergency rollback:
- `backup-pre-cms-v1` — Pre-Sanity V1 editorial alignment baseline
- `backup-pre-cms-v2-p1` — Pre-Sanity V2 process stage & variety compatibility refactor
- `backup-pre-phase1-redesign` — Pre-Satake full-width Header/Hero redesign (last floating-capsule-nav commit)
- `backup-pre-phase2-redesign` — Post-Phase 1 Header/Hero, pre-Phase 2 Homepage & Footer upgrade
- `backup-pre-phase3-redesign` — Post-Phase 2 Homepage, pre-Phase 3 14-inner-page unification

To inspect differences against a historical milestone without modifying the working tree:
```bash
git diff backup-pre-phase3-redesign..HEAD --stat
```
To revert a faulty commit on `main`, prefer `git revert <commit-sha>` followed by `npm run build` verification rather than force-pushing destructive history rewrites.
