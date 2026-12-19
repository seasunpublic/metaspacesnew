# Metaspaces website — guide for Claude

Website for **Metaspaces** (premium home interiors, Bangalore), live at **https://metaspaces.in**.
React 18 + Vite + TypeScript + Tailwind 3, **prerendered to static `.html` files** at the same URLs
as the original site. Hosted on Hostinger (PHP available, no Node on the server).

## Commands

```bash
npm install
npm run dev        # http://localhost:5173 — forms post to a local dev API, saved in .dev-leads/
npm test           # vitest — estimator pricing engine + lead validation (must pass)
npm run build      # typecheck → client → SSR → prerender 27 pages + sitemap → dist/
npm run images     # only after changing photos in assets-src/ (writes public/images + manifest)
```

Always run `npm test` and `npm run build` before committing. Both must succeed.

## How changes go live (do not bypass)

1. Commit to **`main`** and push.
2. GitHub Actions (`.github/workflows/release.yml`) builds production and pushes the result to the
   **`production`** branch, and attaches `metaspaces-upload-to-public_html.zip` to the
   `website-upload` release.
3. Hostinger (hPanel → Git, auto-deployment) deploys branch `production` into `public_html`.
4. `.github/workflows/pages.yml` also builds a **preview** to the `gh-pages` branch:
   https://jishnuevolve-create.github.io/metaspacesnew/ (noindex, preview banner, Web3Forms relay).

Never edit or push to `production` or `gh-pages` by hand — they are generated. Change `main` only.

## Where things live

| What | File |
|---|---|
| Phone, email, address, hours, Google rating, offer | `src/config/site.ts` |
| Page titles & meta descriptions (SEO — keep wording unless asked) | `src/data/pages.ts` |
| Services, packages & published prices | `src/data/services.ts` |
| Projects (portfolio + project pages) | `src/data/projects.ts` |
| Testimonials, process, strengths | `src/data/content.ts` |
| FAQs | `src/data/faqs.ts` |
| Bangalore localities | `src/data/locations.ts` |
| Navigation & footer links | `src/data/navigation.ts` |
| **Estimator prices (only place to change rates)** | `src/config/pricing.ts` |
| Estimator maths (pure, tested) | `src/utils/estimator.ts` + `estimator.test.ts` |
| **Estimator wording** (checklist step names, questions, hints, buttons, trust points) | `src/config/estimatorFlow.ts` |
| Tracking IDs for the live site | Meta Pixel (dataset "Metaspaces Website") is set in `.github/workflows/release.yml`; GA4 / GTM come from GitHub repo → Settings → Secrets and variables → Actions → **Variables** `GA4_ID`, `GTM_ID` |
| Homepage section order | `src/pages/HomePage.tsx` |
| Colours, spacing tokens | `src/styles/tokens.css`, `tailwind.config.js` |
| Fonts (rounded: Quicksand headings, Nunito text) | `index.html` (Google Fonts link), `tailwind.config.js` |
| 3D apartment model (Three.js) | `src/three/apartmentModel.ts`, `src/sections/home/ProcessModel3D.tsx` |
| Lead email backend (Hostinger) | `public/api/lead.php`, `public/api/estimate-email.php` |
| Lead email settings (recipient = seasun.public@gmail.com) | `public/api/config.sample.php` |
| Preview email relay (Web3Forms, preview only) | `src/services/formRelay.ts`, key in `.github/workflows/pages.yml` |

Images: put originals in `assets-src/`, register them in `scripts/optimize-images.mjs`, run
`npm run images`, then reference the key (e.g. `'kitchen-sage-lshape'`) via `<Picture image=… />`.

## Rules

- **Keep existing URLs** (`/about.html`, `/modular-kitchen.html`, …). Renaming a page breaks Google
  rankings; if a URL must change, add a 301 in `public/.htaccess` and update links + `src/data/pages.ts`.
- **Never invent business facts** — prices, reviews, ratings, awards, addresses, project details. Use
  only what the client provides. Mark unknowns `TODO(client)`.
- **Estimator rates are samples** until the client confirms real ones (`isSample: true` in
  `pricing.ts` shows "indicative sample estimate"). After changing rates, run `npm test`; the
  "lands near published ranges" test may need its bounds updated if the change is intentional.
- **Forms must never show success unless the server/relay confirmed it** (see `src/services/leads.ts`).
- Estimator = 6 steps (client spec, estimation.xlsx): Property → Home size → Finish → Spaces →
  Your details → Estimate. Keep it compact: one card at the top of the page, each step swaps in place,
  no scrolling. Lead-gated: full name, phone, property location, "how soon do you need to start"
  and consent before the estimate is shown; email is optional (when given, the estimate is emailed).
  Layout: checklist of steps on the left (tick + answer + Edit), question on the right; single-choice
  steps auto-advance on tap. Funnel events: `estimator_view` → `estimator_start` → `estimator_step`
  (`step_number` 2–5) → `estimator_form_error` / `estimate_enquiry_submit` (Meta `Lead`).
- Accessibility: every image needs meaningful `alt`; keep keyboard/focus behaviour; respect
  reduced motion (animations go through framer-motion `MotionConfig reducedMotion="user"`).
- Performance: hero image stays the first thing loaded; heavy code (Three.js, Lenis) stays lazy.
- Secrets never go in the repo. `VITE_*` variables are public. Server settings belong in
  `public_html/api/config.php` on Hostinger (not committed).
- Commit messages: short summary line, then a blank line and the details.

## Open client items

- Real project names/localities for the 9 projects (`src/data/projects.ts`, marked `TODO(client)`).
- Official estimator rates (`src/config/pricing.ts`).
- Whether the "Full Home Interiors Starting ₹3.99 Lakh*" offer is still running (`src/config/site.ts`).
- Legal review of `src/pages/LegalPage.tsx` (privacy policy & terms).
