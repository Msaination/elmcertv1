/** A4 portrait in PDF points (210 x 297 mm at 72 DPI). */
const A4_WIDTH_PT = 595.276;
const A4_HEIGHT_PT = 841.89;

interface JpegSize {
  width: number;
  height: number;
}

/** Reads width and height from a JPEG's SOF marker. */
function readJpegSize(jpeg: Uint8Array): JpegSize {
  const view = new DataView(jpeg.buffer, jpeg.byteOffset, jpeg.byteLength);
  let offset = 2; // skip SOI

  while (offset < jpeg.length - 9) {
    if (view.getUint8(offset) !== 0xff) {
      offset += 1;
      continue;
    }

    const marker = view.getUint8(offset + 1);
    const isStartOfFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);

    if (isStartOfFrame) {
      return { height: view.getUint16(offset + 5), width: view.getUint16(offset + 7) };
    }

    offset += 2 + view.getUint16(offset + 2);
  }

  throw new Error("Could not read JPEG dimensions");
}

function buildPdfBytes(jpeg: Uint8Array): Uint8Array {
  const { width, height } = readJpegSize(jpeg);
  const content = `q ${A4_WIDTH_PT} 0 0 ${A4_HEIGHT_PT} 0 0 cm /Im0 Do Q`;

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4_WIDTH_PT} ${A4_HEIGHT_PT}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];

  const encoder = new TextEncoder();
  const parts: Uint8Array[] = [encoder.encode("%PDF-1.4\n")];
  const offsets: number[] = [];
  let position = parts[0].length;

  objects.forEach((body, index) => {
    const chunk = encoder.encode(`${index + 1} 0 obj\n${body}\nendobj\n`);
    offsets.push(position);
    parts.push(chunk);
    position += chunk.length;
  });

  // Image object: the JPEG streams directly with the DCTDecode filter.
  const imageHeader = encoder.encode(
    `${objects.length + 1} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
  );
  offsets.push(position);
  parts.push(imageHeader, jpeg, encoder.encode("\nendstream\nendobj\n"));
  position += imageHeader.length + jpeg.length + "\nendstream\nendobj\n".length;

  const xrefOffset = position;
  const xrefRows = offsets
    .map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`)
    .join("");
  const trailer = `xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n${xrefRows}trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  parts.push(encoder.encode(trailer));

  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const pdf = new Uint8Array(total);

  let cursor = 0;
  for (const part of parts) {
    pdf.set(part, cursor);
    cursor += part.length;
  }

  return pdf;
}

/** Wraps a JPEG of the certificate as a single full-bleed A4 portrait page. */
export function createCertificatePdf(jpeg: Uint8Array): Uint8Array {
  return buildPdfBytes(jpeg);
}
