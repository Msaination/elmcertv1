# ELM Certificate

A local-only certificate generator for Emalahleni Local Municipality. Type the
recipient's details once, watch the certificate render live, and download a
print-ready PNG or A4 PDF in seconds. No accounts, no database, no design skills
required.

Built for HR admins who currently rebuild each retirement certificate by hand in
Canva: duplicate the design, retype seven fields, export, repeat.

## What it does

1. You fill in the recipient form on the left.
2. The certificate on the right updates as you type, using the real template, not a mockup.
3. Click **Download PNG** or **Download PDF** and the server renders that exact
   layout at print resolution.

## Features

### Certificate form

- Full name, ID number, engagement date, retirement date, directorate, section, date issued
- **ID number** accepts 13 digits only and auto-groups them `###### #### ###` (6-4-3).
  Non-numeric input and extra digits are rejected, with an inline warning until all
  13 digits are present.
- **Date issued** defaults to today and stays editable per certificate
- **Years of service** is calculated from the two dates and displayed as a number
- All values persist in `localStorage` (`elm-certificate:last-form`), so a reload does not empty the form

### Certificate design

- White A4 portrait plate over the supplied green and gold artwork
- Centred Emalahleni logo at the top
- `SERVICE EXCELLENCE` / `RECOGNITION` headline in Poppins SemiBold
- Recipient name, ID number, formatted engagement (`YYYY/MM/DD`) and retirement (`DD/MM/YYYY`) dates
- Directorate in bold caps, section in regular caps
- Two signature blocks: Municipal Manager and Executive Mayor
- Quote with italic attribution
- **QR authenticity seal** linking to `https://www.emalahleni.gov.za`, above the date issued
- Pale green shield watermark with the years-of-service numeral outlined inside it
- Layering is: background, shield, numeral, then all text

### Exports

- **PNG** at 2480 × 3508, exactly A4 at 300 DPI
- **PDF** as a single full-bleed A4 portrait page with zero margins
- Both come from the same rendered page, so preview, PNG and PDF cannot drift
- The PDF embeds the plate as an image, so macOS Preview and mobile viewers show
  identical pixels with no shadow banding
- Filenames are derived from the recipient, e.g. `elm-certificate-thandiwe-nomvula-mahlangu.png`

### Interface

- Draggable splitter between the form and the preview, VS Code style
  - Drag left to enlarge the certificate, right to enlarge the form
  - Double-click resets, arrow keys nudge, `Home`/`End` jump to the limits
  - Width persists in `localStorage`
- Fields reflow between one and two columns based on the form panel's own width
- Responsive: side-by-side from 1024px, stacked below, no horizontal overflow on phones
- Green municipal header with logo and vision statement, plus a dynamic copyright footer

## Benefits

- **Minutes instead of hours.** One form, one click, two file formats.
- **No design drift.** Every certificate comes from the same template; typos and
  layout accidents disappear.
- **Print-accurate.** A4 at 300 DPI means the PNG is genuinely printable, and the
  PDF uses the real page size rather than a screenshot pasted into a document.
- **Verifiable.** The QR code points recipients to the municipality's own site as a
  light authenticity signal.
- **No infrastructure.** No login, no database, no server-side records. Everything
  the user keeps stays in their browser.
- **Handover-friendly.** A colleague can use it without training or Canva access.

## Getting started

Requires Node.js 20+ and npm.

```bash
npm install
npx puppeteer browsers install chrome   # one-time browser download for exports
npm run dev
```

Open http://localhost:3000.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server on http://localhost:3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

No test runner is configured yet. See the suggestions below.

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** for app chrome and the form
- **Poppins** (self-hosted via `next/font`) for the certificate headline, **Arial** elsewhere
- **Puppeteer** with bundled Chromium for server-side PNG and PDF rendering
- **`localStorage`** for form persistence

## Project structure

```
app/
  page.tsx                  Header, workspace, footer
  print/page.tsx            Bare plate rendered from URL params, used by exports
  api/export/[format]/      PNG and PDF download endpoints
  globals.css               Theme tokens and base styles
  certificate-plate.css     Certificate layout and typography
  workspace.css             Split-pane layout and form reflow
  icon.png                  Favicon, generated from the municipal logo
components/certificate/
  CertificateWorkspace.tsx  Form, splitter, export buttons
  CertificatePlate.tsx      The certificate itself
lib/
  certificate.ts            Copy, field config, date maths, storage
  browser.ts                Shared Chromium instance
  pdf.ts                    Minimal A4 PDF writer
types/certificate.ts        Shared types
public/                     Logo, background, watermark, QR code
```

## Configuration notes

- Chromium is cached in `.cache/puppeteer` (see `.puppeteerrc.cjs`) and ignored by git.
- `next.config.ts` sets `serverExternalPackages: ["puppeteer"]` so the browser binary is not bundled.
- The scaffold's Tailwind loader rewrites every `*.css`, which flattens CSS modules.
  Certificate styles therefore live in `app/certificate-plate.css` with `cert-`
  prefixed global classes.

## Suggested modifications

### Before deploying

1. **Self-host the body font.** Arial is a system font. On a Linux host such as
   Render, Chromium substitutes Liberation Sans or DejaVu Sans and text metrics
   shift. Bundle the exact face via `@font-face` so preview and export match.
2. **Set deployment values.** Build `npm run build`, start `npm run start`, and add a
   health-check path. Render needs the Starter instance at minimum (Standard 2GB
   preferred) because Chromium is memory-hungry.
3. **Cap concurrent renders.** One shared browser is in place, but there is no queue.
   Limit to 1-2 simultaneous renders so a burst of downloads cannot exhaust memory.
4. **Persist the Chromium cache across builds** so each deploy does not re-download it.

### Product features

5. **Certificate history.** Save each generated certificate in `localStorage` with a
   list to re-open and re-download. The last form values already persist.
6. **Brand settings.** Let HR set the signatory names, logo, and colours once instead
   of relying on fixed copy in `lib/certificate.ts`.
7. **Template picker.** Add a second design behind a picker, sharing one theme.
8. **Bulk generation.** Upload a CSV of recipients and download a zip of certificates.
   Requires cloud rendering rather than a purely local tool.
9. **Server-side verification.** Issue each certificate a unique slug and provide a
   public verification page, replacing the generic QR link with a per-certificate one.
10. **Watermarking.** For a future paid tier, add an optional watermark for free
    certificates and remove it for subscribers.

### Engineering quality

11. **Add tests.** Vitest for `formatIdNumber`, `calculateYearsOfService`, and the date
    formatters; these are the places a silent bug would ship a wrong certificate.
    Playwright for the form-to-export flow.
12. **Validate with Zod.** The ID field is guarded manually today; a schema would cover
    all seven fields and give consistent error messages.
13. **Long-name auto-fit.** Long recipient names currently rely on `nowrap` and shrink
    only by font size. Measure and scale the name so it never overflows the plate.
14. **Accessibility pass.** Ensure the splitter, form errors, and export status messages
    are announced correctly to screen readers.
15. **Analytics-free error reporting.** If deployed, log export failures server-side so
    a broken Chromium is noticed before users report it.

## Licence

Internal tooling for Emalahleni Local Municipality. All rights reserved.

