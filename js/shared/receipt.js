const PAPER = { width: 420, side: 28, header: 176, scale: 3, ink: "#17181c", muted: "#6a6d78", line: "#dcdde3" };
const receiptDay = (value) => new Date(`${value}T00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const receiptText = (value) => translate(typeof value === "number" ? `LKR ${plain(value)}` : String(value));
const hideNumber = (text) => (/^\d{8,}$/.test(text) ? mask(text) : text);

const wrapText = (pen, text, room) => text.split(" ").reduce((lines, word) => {
  const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
  return lines.length && pen.measureText(longer).width <= room ? [...lines.slice(0, -1), longer] : [...lines, word];
}, []);

const drawReceipt = async (receipt) => {
  const { width, side, header, scale, ink, muted, line } = PAPER;
  const family = getComputedStyle(document.body).fontFamily;
  const words = { title: translate("Receipt"), warning: translate("Demo receipt, not proof of payment"), foot: translate("Made by a concept redesign, not by Seylan Bank PLC. No real money moved.") };
  const rows = [["Status", receipt.status], ["Date", receiptDay(receipt.date)], ...receipt.rows, ["Reference", receipt.ref]].filter(([, value]) => value).map(([name, value, small]) => ({ name: translate(name), value: receiptText(value === "Today" ? receiptDay(today()) : value), small: small ? translate(hideNumber(String(small))) : "" }));
  const sample = [...Object.values(words), ...rows.flatMap(Object.values)].join("");
  await Promise.all([400, 500, 700].map((weight) => document.fonts.load(`${weight} 16px ${family}`, sample).catch(() => null)));

  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d");
  const font = (weight, size) => { pen.font = `${weight} ${size}px ${family}`; };
  const room = width - side * 2;
  font(500, 14.5);
  rows.forEach((row) => { row.lines = wrapText(pen, row.value, room * 0.58); });
  font(400, 14);
  rows.forEach((row) => { row.names = wrapText(pen, row.name, room * 0.38); });
  font(400, 12);
  const footLines = wrapText(pen, words.foot, room);
  rows.forEach((row) => { row.height = Math.max(row.lines.length * 20 + (row.small ? 18 : 0), row.names.length * 20) + 20; });
  const height = header + 12 + rows.reduce((sum, row) => sum + row.height, 0) + 24 + footLines.length * 17 + 24;
  canvas.width = width * scale;
  canvas.height = Math.ceil(height * scale);
  pen.scale(scale, scale);

  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, width, height);
  const red = pen.createLinearGradient(0, 0, width, header);
  [[0, "#f0502f"], [0.45, "#e31e26"], [1, "#7d0a10"]].forEach(([at, color]) => red.addColorStop(at, color));
  pen.fillStyle = red;
  pen.fillRect(0, 0, width, header);
  pen.save();
  pen.beginPath();
  pen.rect(0, 0, width, header);
  pen.clip();
  pen.strokeStyle = "rgb(255 255 255 / 0.28)";
  pen.lineWidth = 1;
  [0, 8, 16, 24, 32].forEach((shift) => [[270 + shift, 382 + shift], [420 - shift, 308 - shift]].forEach(([start, end]) => {
    pen.beginPath();
    pen.moveTo(start, -10);
    pen.bezierCurveTo(start, 70, end, 80, end, 190);
    pen.stroke();
  }));
  pen.restore();

  pen.fillStyle = "#fff";
  font(500, 16);
  pen.fillText(words.title, side, 42);
  font(700, 34);
  pen.fillText(`LKR ${plain(receipt.amount)}`, side, 98, room);
  font(500, 13);
  const pill = Math.min(room, pen.measureText(words.warning).width + 24);
  pen.beginPath();
  pen.roundRect(side, 122, pill, 30, 15);
  pen.fill();
  pen.fillStyle = "#7d0a10";
  pen.fillText(words.warning, side + 12, 141.5, pill - 24);

  let y = header + 12;
  rows.forEach((row, i) => {
    if (i) { pen.strokeStyle = line; pen.lineWidth = 1; pen.beginPath(); pen.moveTo(side, y); pen.lineTo(width - side, y); pen.stroke(); }
    pen.fillStyle = muted;
    font(400, 14);
    row.names.forEach((text, at) => pen.fillText(text, side, y + 25 + at * 20));
    pen.textAlign = "right";
    pen.fillStyle = ink;
    font(500, 14.5);
    row.lines.forEach((text, at) => pen.fillText(text, width - side, y + 25 + at * 20, room * 0.62));
    pen.fillStyle = muted;
    font(400, 12.5);
    if (row.small) pen.fillText(row.small, width - side, y + 23 + row.lines.length * 20, room * 0.62);
    pen.textAlign = "left";
    y += row.height;
  });
  pen.strokeStyle = muted;
  pen.setLineDash([4, 5]);
  pen.beginPath();
  pen.moveTo(side, y + 4);
  pen.lineTo(width - side, y + 4);
  pen.stroke();
  pen.fillStyle = muted;
  font(400, 12);
  footLines.forEach((text, at) => pen.fillText(text, side, y + 30 + at * 17));
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", [words.title, `LKR ${plain(receipt.amount)}`, words.warning, ...rows.map((row) => `${row.name}: ${row.value} ${row.small}`.trim()), words.foot].join(". "));
  return canvas;
};

const canvasFile = (canvas, type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.94));
const receiptPdf = async (canvas) => {
  const photo = new Uint8Array(await (await canvasFile(canvas, "image/jpeg")).arrayBuffer());
  const wide = PAPER.width;
  const tall = (canvas.height / canvas.width * wide).toFixed(2);
  const paint = `q ${wide} 0 0 ${tall} 0 0 cm /Page Do Q`;
  const encoder = new TextEncoder();
  const parts = [];
  const starts = [];
  let size = 0;
  const add = (part) => { const bytes = typeof part === "string" ? encoder.encode(part) : part; parts.push(bytes); size += bytes.length; };
  const item = (...body) => { starts.push(size); add(`${starts.length} 0 obj\n`); body.forEach(add); add("\nendobj\n"); };
  add("%PDF-1.4\n");
  item("<< /Type /Catalog /Pages 2 0 R >>");
  item("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  item(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wide} ${tall}] /Resources << /XObject << /Page 4 0 R >> >> /Contents 5 0 R >>`);
  item(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${photo.length} >>\nstream\n`, photo, "\nendstream");
  item(`<< /Length ${paint.length} >>\nstream\n${paint}\nendstream`);
  item("<< /Title (Demo receipt, not proof of payment) >>");
  const table = size;
  add(`xref\n0 ${starts.length + 1}\n0000000000 65535 f \n${starts.map((start) => `${String(start).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${starts.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${table}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
};

const showReceipt = async (receipt) => {
  const canvas = await drawReceipt(receipt);
  const box = askDialog(`<h2>Receipt</h2><div class="receipt" tabindex="0"></div><div class="form-actions"><button class="btn" type="button" data-close>Close</button><button class="btn" type="button" data-save="png">Save image</button><button class="btn btn-primary" type="button" data-save="pdf">Download PDF</button></div>`);
  box.classList.add("receipt-box");
  $(".receipt", box).append(canvas);
  box.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-save]");
    if (!button) return;
    const kind = button.dataset.save;
    let file;
    if (!(await busy(button, async () => { file = kind === "pdf" ? await receiptPdf(canvas) : await canvasFile(canvas, "image/png"); }))) return;
    saveFile(`seylan-demo-receipt-${receipt.ref}.${kind}`, file);
    toast("Receipt downloaded");
  });
};

const accountRow = (name, id) => { const account = accountById(id); return [name, account?.name || "Unlinked account", account?.number]; };
const findReceipt = (ref) => {
  const transfer = db.transfers.find((item) => item.ref === ref);
  if (transfer) return { ...transfer, rows: [accountRow("From", transfer.from), ["To", transfer.to, transfer.number], ["Bank", transfer.bank, transfer.branch], ["Purpose", transfer.purpose], ["Reference they’ll see", transfer.theirRef], ["Your reference", transfer.yourRef]] };
  const payment = db.payments.find((item) => item.ref === ref);
  if (payment) return { ...payment, rows: [["Paid to", payment.name], ["Type", payment.group], accountRow("From", payment.from)] };
  const shop = db.qr.find((item) => item.ref === ref);
  return shop && { ...shop, status: "Paid", rows: [["Paid to", shop.name], ["Type", "QR payment"], accountRow("From", shop.from)] };
};
const receiptButton = (item) => `<button class="btn btn-small" type="button" data-receipt="${item.ref}" aria-label="Receipt for ${esc(item.name)}">View</button>`;
document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-receipt]");
  const receipt = button && findReceipt(button.dataset.receipt);
  if (receipt) showReceipt(receipt);
});
