import { saveFile } from "@/lib/saveFile";

import { createPdf } from "./createPdf";

const QUALITY = 0.94;

export type ReceiptFile = "pdf" | "png";

export async function saveReceipt(canvas: HTMLCanvasElement | null, reference: string, file: ReceiptFile): Promise<void> {
  if (!canvas) return;
  const image = await toImage(canvas, file === "pdf" ? "image/jpeg" : "image/png");
  const blob = file === "pdf" ? createPdf(new Uint8Array(await image.arrayBuffer()), canvas) : image;
  saveFile(`seylan-demo-receipt-${reference}.${file}`, blob);
}

const toImage = (canvas: HTMLCanvasElement, type: string): Promise<Blob> => new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("The receipt could not be drawn")), type, QUALITY));
