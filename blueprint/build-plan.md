# Build Plan

v1 is a simple, local-only tool: no auth, no database, everything the user keeps lives in browser local storage. Core single-certificate flow first, then styles, local persistence, polish. The export API deploys to Render early (right after the first Puppeteer route works) and auto-deploys from then on - item 9 is production hardening, not first contact.

- [X] 1. **Certificate template** - rebuilt as a self-contained, themeable HTML/CSS plate over the supplied artwork, matching `blueprint/references/template.jpg`: green and gold frame, centred logo cropped from `ELM OFFICIAL LOGO H-02.png`, `SERVICE EXCELLENCE / RECOGNITION` headline, directorate bold caps over section regular caps, italic quote attribution, QR authenticity seal to `https://www.emalahleni.gov.za`, and a pale shield watermark holding the years-of-service numeral. Arial only, regular and bold.
- [X] 2. **Form + live preview** - inputs for name, id number (13 digits grouped 6-4-3), engagement date, retirement date, Directorate Name, Section name and date issued (defaulting to today), plus a derived years-of-service readout; all bound to the template and updating live in the browser
- [X] 3. **PNG export** - server route renders the plate via full Puppeteer (bundled Chromium, one shared browser instance, new page per request) and returns A4 at 300 DPI (2480 x 3508, `deviceScaleFactor: 4`)
- [X] 4. **PDF export** - same render pipeline (shared browser instance with PNG export) outputs a print-ready **A4 portrait** PDF with zero margins (`page.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true })`)
- [ ] 5. **Template/style system** - a few templates sharing one theme (CSS variables) plus a picker in the UI, structured so new styles drop in cleanly
- [ ] 6. **Brand settings (local)** - logo upload, colors, and signatory name saved in local storage and applied to the chosen template
  - [ ] 6a. **Signatory + colors** - BrandSettings type, a local-storage store, a settings panel, signatory default, and theme-color overrides applied to the preview and the export (signatories are currently fixed copy)
  - [ ] 6b. **Logo upload** - upload a logo (data URL) into brand settings, replace the placeholder mark in the templates, and carry it through the export pipeline
- [ ] 7. **Certificate history (local)** - save each generated certificate to local storage with a history list to re-open and re-download, and remember the last form values
  - Last form values already persist under `elm-certificate:last-form`; the history list and re-download remain.
- [ ] 8. **Input polish** - date picker and formatting, Zod validation, long-name auto-fit, and empty states
  - Date formatting and ID-number grouping/validation are done; Zod validation, long-name auto-fit, and empty states remain.
- [ ] 9. **Production hardening on Render** - instance sizing check under real renders, render queue behavior under concurrent requests, env config cleanup, custom domain

## Deployment notes ( Puppeteer)

Decisions settled up front so feature 3 and the deploy don't relitigate them:

- **Full `puppeteer`, not `puppeteer-core` + `@sparticuz/chromium`.
- **Chrome cache path** - `.puppeteerrc.cjs` in the repo root pointing `cacheDirectory` at `join(__dirname, '.cache', 'puppeteer')` so the build-time Chrome download ships with the deploy (fixes "Could not find Chrome"; add `.cache` to `.gitignore`)
- **Launch flags** - `--no-sandbox`, `--disable-setuid-sandbox`, `--disable-dev-shm-usage` (containers have a tiny `/dev/shm`; without the flag Chrome crashes mid-render with "Target closed")
- **One browser, many pages** - launch Chrome once at server boot, open/close a page per request, never relaunch per request; cap concurrency at 1–2 renders with a small queue
- **`puppeteer` in `dependencies`**, not `devDependencies`, or the production install skips it
- **Fonts** - Arial today, resolved from the host system. Self-host the exact font via `@font-face` before deploying, with `document.fonts.ready` awaited before capture - never rely on system fonts in the container
- **Instance** - Starter minimum, Standard (2GB) preferred; no free tier (spin-down + Chrome memory)
- If "Could not find Chrome" ever resurfaces after a Puppeteer version bump: "Clear build cache & deploy"

## Notes from the first build

- `app/print/page.tsx` renders the plate from URL params; `/api/export/[format]` drives it through Puppeteer. Both PNG and PDF come from that one page.
- `next.config.ts` sets `serverExternalPackages: ["puppeteer"]` so the browser binary is not bundled.
- The scaffold's Tailwind loader rule rewrites every `*.css`, which flattens CSS modules. Plate styles live in `app/certificate-plate.css` with `cert-` prefixed global classes.
- Object URLs for downloads are revoked after a delay; revoking immediately can abort the save.

## Later (not v1)

Only if ELM Certificate grows into a product for others. Not scheduled; revisit after v1 ships. These are also what justify the server long-term - bulk and verified certificates must render without a user's browser present.

- Accounts (Clerk) and cloud sync of settings and history
- Server-side issued certificates (Postgres + Prisma) with a unique verification slug and public verification page
- Bulk from CSV - upload recipients, generate all, download as a zip
- Billing and plans (Stripe) - free vs paid, watermark on free, feature gating