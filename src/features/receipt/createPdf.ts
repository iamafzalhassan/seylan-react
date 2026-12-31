import { PAPER_WIDTH } from "./drawReceipt";

interface PhotoSize {
  readonly height: number;
  readonly width: number;
}

type Part = string | Uint8Array<ArrayBuffer>;

export function createPdf(photo: Uint8Array<ArrayBuffer>, { height, width }: PhotoSize): Blob {
  const tall = (height / width * PAPER_WIDTH).toFixed(2);
  const paint = `q ${PAPER_WIDTH} 0 0 ${tall} 0 0 cm /Page Do Q`;
  const objects: readonly (readonly Part[])[] = [["<< /Type /Catalog /Pages 2 0 R >>"], ["<< /Type /Pages /Kids [3 0 R] /Count 1 >>"], [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAPER_WIDTH} ${tall}] /Resources << /XObject << /Page 4 0 R >> >> /Contents 5 0 R >>`], [`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${photo.length} >>\nstream\n`, photo, "\nendstream"], [`<< /Length ${paint.length} >>\nstream\n${paint}\nendstream`], ["<< /Title (Demo receipt, not proof of payment) >>"]];
  const parts: Part[] = ["%PDF-1.4\n"];
  const starts = objects.map((object, i) => {
    const start = sizeOf(parts);
    parts.push(`${i + 1} 0 obj\n`, ...object, "\nendobj\n");
    return start;
  });
  const table = `xref\n0 ${starts.length + 1}\n0000000000 65535 f \n${starts.map((start) => `${String(start).padStart(10, "0")} 00000 n \n`).join("")}`;
  const trailer = `trailer\n<< /Size ${starts.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${sizeOf(parts)}\n%%EOF`;
  return new Blob([...parts, table, trailer], { type: "application/pdf" });
}

const sizeOf = (parts: readonly Part[]): number => parts.reduce((sum, part) => sum + part.length, 0);
