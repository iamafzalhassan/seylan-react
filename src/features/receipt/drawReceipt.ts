const HEADER_HEIGHT = 176;
const LINE_HEIGHT = 20;
const SCALE = 3;
const SIDE = 28;

export const PAPER_WIDTH = 420;

const ROOM = PAPER_WIDTH - SIDE * 2;

const INK = "#17181c";
const LINE = "#dcdde3";
const MAROON = "#7d0a10";
const MUTED = "#6a6d78";

const WEIGHTS = [400, 500, 700] as const;

export interface ReceiptContent {
  readonly amount: string;
  readonly foot: string;
  readonly title: string;
  readonly warning: string;

  readonly rows: readonly ReceiptRow[];
}

interface ReceiptRow {
  readonly detail: string;
  readonly name: string;
  readonly value: string;
}

interface PlacedRow extends ReceiptRow {
  readonly height: number;

  readonly names: readonly string[];
  readonly values: readonly string[];
}

interface Pen {
  readonly context: CanvasRenderingContext2D;

  readonly family: string;
}

export async function drawReceipt(canvas: HTMLCanvasElement, content: ReceiptContent): Promise<void> {
  const context = canvas.getContext("2d");
  if (!context) return;
  const pen: Pen = { family: getComputedStyle(document.body).fontFamily, context };
  await loadFonts(pen.family, content);
  const rows = content.rows.map((row) => placeRow(pen, row));
  setFont(pen, 400, 12);
  const foot = wrapText(context, content.foot, ROOM);
  const height = HEADER_HEIGHT + 60 + rows.reduce((sum, row) => sum + row.height, 0) + foot.length * 17;
  canvas.width = PAPER_WIDTH * SCALE;
  canvas.height = Math.ceil(height * SCALE);
  context.scale(SCALE, SCALE);
  context.fillStyle = "#fff";
  context.fillRect(0, 0, PAPER_WIDTH, height);
  drawHeader(pen, content);
  drawFoot(pen, foot, drawRows(pen, rows));
}

async function loadFonts(family: string, content: ReceiptContent): Promise<void> {
  const sample = [content.amount, content.foot, content.title, content.warning, ...content.rows.flatMap(({ detail, name, value }) => [detail, name, value])].join("");
  await Promise.allSettled(WEIGHTS.map((weight) => document.fonts.load(`${weight} 16px ${family}`, sample)));
}

function placeRow(pen: Pen, row: ReceiptRow): PlacedRow {
  setFont(pen, 500, 14.5);
  const values = wrapText(pen.context, row.value, ROOM * 0.58);
  setFont(pen, 400, 14);
  const names = wrapText(pen.context, row.name, ROOM * 0.38);
  return { ...row, height: Math.max(values.length * LINE_HEIGHT + (row.detail ? 18 : 0), names.length * LINE_HEIGHT) + 20, names, values };
}

const wrapText = (context: CanvasRenderingContext2D, text: string, room: number): readonly string[] => text.split(" ").reduce<readonly string[]>((lines, word) => {
  const longer = `${lines.at(-1) ?? ""} ${word}`.trim();
  return lines.length && context.measureText(longer).width <= room ? [...lines.slice(0, -1), longer] : [...lines, word];
}, []);

function drawHeader(pen: Pen, { amount, title, warning }: ReceiptContent): void {
  const { context } = pen;
  const red = context.createLinearGradient(0, 0, PAPER_WIDTH, HEADER_HEIGHT);
  red.addColorStop(0, "#f0502f");
  red.addColorStop(0.45, "#e31e26");
  red.addColorStop(1, MAROON);
  context.fillStyle = red;
  context.fillRect(0, 0, PAPER_WIDTH, HEADER_HEIGHT);
  drawRibbon(context);
  context.fillStyle = "#fff";
  setFont(pen, 500, 16);
  context.fillText(title, SIDE, 42);
  setFont(pen, 700, 34);
  context.fillText(amount, SIDE, 98, ROOM);
  setFont(pen, 500, 13);
  const width = Math.min(ROOM, context.measureText(warning).width + 24);
  context.beginPath();
  context.roundRect(SIDE, 122, width, 30, 15);
  context.fill();
  context.fillStyle = MAROON;
  context.fillText(warning, SIDE + 12, 141.5, width - 24);
}

function drawRibbon(context: CanvasRenderingContext2D): void {
  context.save();
  context.beginPath();
  context.rect(0, 0, PAPER_WIDTH, HEADER_HEIGHT);
  context.clip();
  context.strokeStyle = "rgb(255 255 255 / 0.28)";
  for (const shift of [0, 8, 16, 24, 32]) {
    drawCurve(context, 270 + shift, 382 + shift);
    drawCurve(context, 420 - shift, 308 - shift);
  }
  context.restore();
}

function drawCurve(context: CanvasRenderingContext2D, start: number, end: number): void {
  context.beginPath();
  context.moveTo(start, -10);
  context.bezierCurveTo(start, 70, end, 80, end, 190);
  context.stroke();
}

function drawRows(pen: Pen, rows: readonly PlacedRow[]): number {
  let top = HEADER_HEIGHT + 12;
  for (const row of rows) {
    if (row !== rows[0]) drawLine(pen.context, top, LINE);
    drawRow(pen, row, top);
    top += row.height;
  }
  return top;
}

function drawRow(pen: Pen, { detail, names, values }: PlacedRow, top: number): void {
  const { context } = pen;
  const right = PAPER_WIDTH - SIDE;
  context.fillStyle = MUTED;
  setFont(pen, 400, 14);
  names.forEach((text, i) => context.fillText(text, SIDE, top + 25 + i * LINE_HEIGHT));
  context.textAlign = "right";
  context.fillStyle = INK;
  setFont(pen, 500, 14.5);
  values.forEach((text, i) => context.fillText(text, right, top + 25 + i * LINE_HEIGHT, ROOM * 0.62));
  context.fillStyle = MUTED;
  setFont(pen, 400, 12.5);
  if (detail) context.fillText(detail, right, top + 23 + values.length * LINE_HEIGHT, ROOM * 0.62);
  context.textAlign = "left";
}

function drawFoot(pen: Pen, lines: readonly string[], top: number): void {
  pen.context.setLineDash([4, 5]);
  drawLine(pen.context, top + 4, MUTED);
  pen.context.fillStyle = MUTED;
  setFont(pen, 400, 12);
  lines.forEach((text, i) => pen.context.fillText(text, SIDE, top + 30 + i * 17));
}

function drawLine(context: CanvasRenderingContext2D, y: number, color: string): void {
  context.strokeStyle = color;
  context.beginPath();
  context.moveTo(SIDE, y);
  context.lineTo(PAPER_WIDTH - SIDE, y);
  context.stroke();
}

function setFont({ family, context }: Pen, weight: number, size: number): void {
  context.font = `${weight} ${size}px ${family}`;
}
