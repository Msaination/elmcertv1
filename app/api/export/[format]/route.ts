import type { NextRequest } from "next/server";

import { getBrowser } from "@/lib/browser";

const EXPORT_FORMATS = ["png", "pdf"] as const;
type ExportFormat = (typeof EXPORT_FORMATS)[number];

const PLATE_SELECTOR = ".cert-plate";
/** 620 CSS px at 4x is 2480 px, which is A4 at 300 DPI. */
const PNG_SCALE = 4;

function isExportFormat(value: string): value is ExportFormat {
  return (EXPORT_FORMATS as readonly string[]).includes(value);
}

async function renderPlatePage(url: string) {
  const page = await getBrowser().then((browser) => browser.newPage());

  await page.setViewport({ width: 900, height: 1400, deviceScaleFactor: PNG_SCALE });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });
  await page.waitForSelector(PLATE_SELECTOR, { timeout: 30_000 });
  await page.evaluate(() => document.fonts.ready);

  return page;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ format: string }> },
): Promise<Response> {
  const { format } = await params;
  if (!isExportFormat(format)) {
    return new Response("Unsupported export format", { status: 404 });
  }

  const target = new URL("/print", request.nextUrl.origin);
  request.nextUrl.searchParams.forEach((value, key) => target.searchParams.set(key, value));

  const page = await renderPlatePage(target.toString());

  try {
    const plate = await page.$(PLATE_SELECTOR);
    if (!plate) return new Response("Certificate not found", { status: 500 });

    const file = format === "png" ? await plate.screenshot({ type: "png" }) : await renderPdf(page);

    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": format === "png" ? "image/png" : "application/pdf",
        "Content-Disposition": `attachment; filename="elm-certificate.${format}"`,
        "Cache-Control": "no-store",
      },
    });
  } finally {
    await page.close();
  }
}

async function renderPdf(page: Awaited<ReturnType<typeof renderPlatePage>>): Promise<Uint8Array> {
  await page.addStyleTag({
    content: `
      @page { size: A4 portrait; margin: 0; }
      .print-page { display: block; }
      .print-page .cert-plate { width: 210mm; max-width: none; }
    `,
  });

  const pdf = await page.pdf({
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });

  return pdf;
}
