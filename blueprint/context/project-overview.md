# ELM Certificate - Project Overview

<!-- blueprint:source-hash ed1c8c670a79851f8f4893d55949b0ba86da3b8ccab4a59b9bcd288cd40696c4 -->

> Local-only certificate generator that turns recipient details into a branded ELM retirement certificate, exported as a high-resolution PNG and an A4 PDF.

## Problem

ELM retirement certificates are produced by hand in Canva: duplicate the design, retype every field, export. It is slow, error-prone, and cannot be handed off. This app recreates the design as a reusable HTML/CSS template and generates the same branded document from a form in seconds.

## Users

- **HR Admin (primary)** - issues retirement certificates to ELM employees and needs a repeatable branded output without a designer or Canva.
- **Municipality staff, departments, and councilors (secondary)** - need branded certificates without design skills.
- Anonymous, local use: no accounts, no sign-in, no shared server data.

## Features

Build order from `build-plan.md`. Items 1-4 are shipped. Headline feature: **2. Form + live preview**.

1. **Certificate template** (done) - self-contained HTML/CSS plate over the supplied artwork, matching `blueprint/references/template.jpg`: green and gold frame, centred logo, `SERVICE EXCELLENCE / RECOGNITION` headline, directorate bold caps over section regular caps, italic quote attribution, QR authenticity seal to `https://www.emalahleni.gov.za`, and a pale shield watermark holding the years-of-service numeral. Arial only, regular and bold.
2. **Form + live preview** (done) - name, ID number (13 digits grouped 6-4-3), engagement date, retirement date, directorate, section, date issued (defaults to today), plus a derived years-of-service readout, all bound to the plate and updating live.
3. **PNG export** (done) - `/api/export/png` renders `/print` through Puppeteer and returns A4 at 300 DPI, 2480 x 3508.
4. **PDF export** (done) - same pipeline returns a single-page A4 portrait PDF (595 x 842 pt) with zero margins.
5. **Template/style system** - a few templates sharing one theme plus a picker, structured so new styles drop in.
6. **Brand settings (local)** - logo upload, colors, and signatory name saved in local storage and applied to the chosen template. Signatories are fixed copy today.
   - 6a. **Signatory + colors** - `BrandSettings` type, store, settings panel, signatory default, theme-color overrides applied to preview and export.
   - 6b. **Logo upload** - logo as a data URL in brand settings, replacing the plate mark and carried through the export pipeline.
7. **Certificate history (local)** - history list to re-open and re-download. Last form values already persist under `elm-certificate:last-form`.
8. **Input polish** - Zod validation, long-name auto-fit, empty states. Date formatting and ID grouping/validation are done.
9. **Production hardening on Render** - instance sizing under real renders, render queue under concurrent requests, env config cleanup, custom domain.

## Data model

No server-side database. Static image assets ship in `public/`; the last-used form values live in browser local storage. Years of service is derived at render time and never stored.

### CertificateFormValues (localStorage key `elm-certificate:last-form`)

- `recipientName` (string)
- `idNumber` (string, `###### #### ###`)
- `engagementDate` (`YYYY-MM-DD`)
- `retirementDate` (`YYYY-MM-DD`)
- `directorateName` (string)
- `sectionName` (string)
- `dateIssued` (`YYYY-MM-DD`)

> Lock this shape: it is persisted per browser, so renaming a field later needs a migration or version bump.

### Derived values (not stored)

- `yearsOfService` (number | null) - whole years between engagement and retirement; null when either date is missing, equal, or reversed.

### Static assets (`public/`)

- `certificate-bg.png` - cleaned plate background at 3712 x 5250
- `elm-logo.png` - logo cropped from `ELM OFFICIAL LOGO H-02.png`
- `watermark-mark.png` - semi-transparent green shield
- `verify-qr.png` - QR code for the municipality URL

### Planned, not built

- `BrandSettings` - logo, signatory name, colour overrides
- `CertificateRecord` - history entries with a form snapshot and `createdAt`
- `TemplateDefinition` - template id, label, and theme tokens once a picker exists

## Tech stack

- **Next.js (App Router) + TypeScript** - app shell, form, preview, `/print` render page, `/api/export/[format]` route.
- **Tailwind v4** - app chrome and form styling. No component library is installed.
- **Arial** (regular and bold) - no webfonts loaded today; self-hosting is required before the Render deploy.
- **Puppeteer with bundled Chromium** - renders `/print` to PNG and PDF from one shared browser instance.
- **Browser local storage** - last form values only.
- **Native `Intl.DateTimeFormat`** - date formatting; Zod is not yet used.

## Monetization

Not in v1. It is a free internal tool. Paid plans, accounts, cloud history, bulk generation, and watermarking are explicitly deferred.

## UI/UX

One focused screen: form on the left, live certificate preview on the right, with Download PNG and Download PDF buttons. Mobile stacks the form above the preview. The preview is the real plate scaled to its container.

- `/` - form, live preview, export buttons.
- `/print` - bare plate rendered from URL params, used only by the export route.
- `/api/export/png` and `/api/export/pdf` - download endpoints.

Certificate look: white A4 plate over green and gold artwork, centred ELM logo, green `SERVICE EXCELLENCE / RECOGNITION` headline, directorate in bold caps above the section in regular caps, two signature blocks, an italic quote attribution, and a QR seal above the date issued. A pale shield watermark sits behind the body copy with the years-of-service numeral outlined inside it. Layering is background, then shield, then numeral, then all text. App chrome is clean and modern light green-grey. No login anywhere in v1.

## Deployment

- **Host** - Render web service, auto-deploying. Starter instance minimum; Standard (2GB) preferred. No free tier (spin-down plus Chrome memory).
- **Chromium** - full `puppeteer` dependency, Chrome cache pinned through `.puppeteerrc.cjs` to `.cache/puppeteer`; `.cache` is gitignored. `next.config.ts` sets `serverExternalPackages: ["puppeteer"]`.
- **Launch flags** - `--no-sandbox`, `--disable-setuid-sandbox`, `--disable-dev-shm-usage`.
- **Browser lifecycle** - one Chromium instance per process, one page per request; the documented 1-2 render concurrency cap is not implemented yet.
- **Fonts** - Arial from the host system today. Self-host before deploying so the container matches the preview, with `document.fonts.ready` awaited before capture.
- **Build/start commands, env vars, health path** - `> TODO` (not stated in the plans).

## Open questions

- **Build and start commands, env vars, health path** for Render are not written down yet.
- **Font self-hosting** - Arial is a system font, so the Render container will substitute Liberation Sans or DejaVu Sans and shift text metrics until an `@font-face` asset is bundled.
- **Render concurrency cap** - the documented 1-2 render queue is not implemented; routes rely on one shared browser with no queue.
