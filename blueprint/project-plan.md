# Project Plan

## 1. Problem - What problem are we solving?

ELM Retirement certificates are made by hand in Canva today: duplicate the
design, retype the name, id number, engagement date, retirement date, Directorate Name, Section name and date issued then export. It is slow,
easy to get wrong, and impossible to hand off or automate. ELM Certificate turns those
seven details into a polished, on-brand certificate and exports a
high-quality PNG plus a print-ready PDF in seconds, with room to add more designs
over time.

## 2. Users - Who is this for?

Primary: Sipho Nzilwane, app developer and HR Admin for EMALAHLENI MUNICIPALITY, issuing retirement certificates to
retiring and retired employees. Secondary (HR Admin): other EMALAHLENI MUNICIPALITY Staff,
EMALAHLENI DEPARMENTS, and COUNCILORS who need branded certificates without a
designer or Canva.


## 3. Features - What does v1 need?

v1 is a simple, local-only tool. No login, no server-side database; everything a
user keeps lives in their browser.

- Simple form for the recipient details: name, id number, engagement date, retirement date, Directorate Name, Section name and date issued
- ID number accepts 13 digits only and groups them `###### #### ###` (6-4-3); the field blocks extra and non-numeric input
- Date issued defaults to today and stays editable per certificate
- Years of service is calculated from the engagement and retirement dates and rendered inside the certificate's watermark shield
- Live preview that updates as you type and matches the exported file exactly
- Recreate the design as a self-contained HTML/CSS plate over the supplied artwork, matching `blueprint/references/template.jpg`: green and gold frame, centred logo, `SERVICE EXCELLENCE / RECOGNITION` headline, directorate in bold caps above the section in regular caps, two signature blocks, quote, and a QR authenticity seal linking to `https://www.emalahleni.gov.za`
- Arial throughout, regular and bold only
- High-resolution PNG export at A4 300 DPI (2480 x 3508), sharp enough for print and social
- Print-ready PDF export: A4 Portrait, correct page size and no margins
- Certificate history in local storage: a list of generated certificates you can re-open and re-download
- Remember the last form values (name, id number, engagement date, retirement date, Directorate Name, Section name and date issued) so the form isn't empty on reload

Deferred to a later pass (see build-plan.md): template picker, brand settings
panel, certificate history list, Zod validation, and long-name auto-fit.

Later, if it grows into a product for others (not v1, see build-plan.md):
accounts and cloud sync, server-side issued-certificate history with public
verification links, CSV bulk generation, and paid plans.

## 4. Data - What are we storing?

No server-side database in v1. Two kinds of data:

- **Static assets:** the certificate plate background, the ELM logo, the watermark
  shield, and the verification QR code, shipped in `public/`.
- **In browser local storage:** the last-used form values. All per-device, never
  leaves the browser; clearing site data wipes it.

Years of service is derived from the two dates at render time and is not stored.

Files (PNG/PDF A4 Portrait) are generated on demand and downloaded, not stored.

Later, only if it becomes a product: brand settings and certificate history in
local storage, then users, organizations, issued certificates with verification
slugs, CSV batch jobs, and billing records.

## 5. Tech - What stack are we using?

- Next.js (App Router) + TypeScript + Tailwind v4, matching blueprint/context/coding-standards.md
- Arial (regular and bold) with no webfont loading; self-hosting is deferred until the Render deploy
- Rendering engine: headless Chrome with Puppeteer, running locally and in the Render web service, renders the same `/print` page to both PNG and PDF so preview and export never drift
- Browser local storage for the last form values (no database in v1)

Later (only if it becomes a product, not v1): Render Postgres + Prisma for data, Clerk for auth, file storage on Cloudflare R2, Stripe for billing, CSV bulk zip via archiver or jszip

## 6. Monetize - How will this make money?

v1 does not. It's a free, local tool for the EMALAHLENI MUNICIPALITY HR team, shipped
to prove the core flow and the rendering pipeline.

If it grows into a product later: freemium SaaS for organizations that issue
retirement and recognition certificates. A free tier
generates watermarked certificates from built-in templates at limited volume; a
paid Stripe subscription removes the watermark and unlocks custom branding, all
templates, CSV bulk generation, cloud-saved history, and higher volume. None of
that is in v1.

## 7. UI/UX - How should this look and feel?

One focused screen: a form on the left (recipient name, id number, engagement date,
retirement date, directorate, section, date issued, and a derived years-of-service
readout) and a live certificate preview on the right with Download PNG and
Download PDF buttons. On mobile the form stacks above the preview. The preview is the real
template scaled down, so what you see is what you get.

The certificate follows `blueprint/references/template.jpg`: a white A4 plate over
the supplied green and gold artwork, the ELM logo centred at the top, an
`SERVICE EXCELLENCE` / `RECOGNITION` headline in green, recipient name, ID, dates,
directorate in bold caps above the section in regular caps, body copy, two
signature blocks, a quote with an italic attribution, and a QR seal above the date
issued. A pale green shield watermark sits behind the body copy with the
calculated years of service outlined inside it. The app chrome around the plate is
clean and modern in light green-grey; the artifact stays light and print-friendly.
No login anywhere in v1.