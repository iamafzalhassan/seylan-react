const qrMatrix = (text, forced) => {
  const VERSIONS = [[16, 10, 1, 0], [28, 16, 1, 0], [44, 26, 1, 0], [32, 18, 2, 0], [43, 24, 2, 0], [27, 16, 4, 0]];
  const bytes = [...new TextEncoder().encode(text)];
  const version = VERSIONS.findIndex(([size, , blocks]) => size * blocks >= bytes.length + 2) + 1;
  if (!version) return null;
  const [dataSize, checkSize, blockCount] = VERSIONS[version - 1];
  const capacity = dataSize * blockCount;
  const bits = [];
  const put = (value, length) => { for (let i = length - 1; i >= 0; i--) bits.push(value >> i & 1); };
  put(4, 4);
  put(bytes.length, 8);
  bytes.forEach((byte) => put(byte, 8));
  put(0, Math.min(4, capacity * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const words = [];
  for (let i = 0; i < bits.length; i += 8) words.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let pad = 236; words.length < capacity; pad ^= 253) words.push(pad);

  const exp = [];
  const log = [];
  for (let i = 0, x = 1; i < 255; i++) { exp[i] = x; log[x] = i; x <<= 1; if (x > 255) x ^= 285; }
  const times = (a, b) => a && b ? exp[(log[a] + log[b]) % 255] : 0;
  let generator = [1];
  for (let i = 0; i < checkSize; i++) {
    const next = Array(generator.length + 1).fill(0);
    generator.forEach((value, j) => { next[j] ^= value; next[j + 1] ^= times(value, exp[i]); });
    generator = next;
  }
  const checkOf = (block) => {
    const rest = [...block, ...Array(checkSize).fill(0)];
    block.forEach((_, i) => { const lead = rest[i]; generator.forEach((value, j) => { rest[i + j] ^= times(value, lead); }); });
    return rest.slice(block.length);
  };
  const blocks = Array.from({ length: blockCount }, (_, i) => words.slice(i * dataSize, (i + 1) * dataSize));
  const checks = blocks.map(checkOf);
  const stream = [];
  for (let i = 0; i < dataSize; i++) blocks.forEach((block) => stream.push(block[i]));
  for (let i = 0; i < checkSize; i++) checks.forEach((block) => stream.push(block[i]));

  const size = version * 4 + 17;
  const grid = Array.from({ length: size }, () => Array(size).fill(null));
  const set = (row, col, on) => { if (row >= 0 && col >= 0 && row < size && col < size) grid[row][col] = Number(on); };
  [[0, 0], [0, size - 7], [size - 7, 0]].forEach(([top, left]) => {
    for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) {
      const ring = Math.max(Math.abs(r - 3), Math.abs(c - 3));
      set(top + r, left + c, ring !== 2 && ring < 4);
    }
  });
  for (let i = 8; i < size - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  if (version > 1) for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) set(size - 7 + r, size - 7 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  const formatSpots = [[[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]], [...Array.from({ length: 7 }, (_, i) => [size - 1 - i, 8]), ...Array.from({ length: 8 }, (_, i) => [8, size - 8 + i])]];
  formatSpots.flat().forEach(([row, col]) => set(row, col, 0));
  set(size - 8, 8, 1);

  const free = [];
  for (let col = size - 1, up = true; col > 0; col -= 2, up = !up) {
    if (col === 6) col--;
    for (let i = 0; i < size; i++) for (let side = 0; side < 2; side++) {
      const row = up ? size - 1 - i : i;
      if (grid[row][col - side] === null) free.push([row, col - side]);
    }
  }
  const MASKS = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2, (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2];
  const masked = (id) => {
    const out = grid.map((row) => [...row]);
    free.forEach(([row, col], i) => { out[row][col] = ((stream[i >> 3] ?? 0) >> 7 - i % 8 & 1) ^ (MASKS[id](row, col) === 0 ? 1 : 0); });
    let rest = id << 10;
    for (let i = 14; i > 9; i--) if (rest >> i & 1) rest ^= 1335 << i - 10;
    const format = (id << 10 | rest) ^ 21522;
    formatSpots.forEach((spots) => spots.forEach(([row, col], i) => { out[row][col] = format >> 14 - i & 1; }));
    return out;
  };
  const penalty = (cells) => {
    let score = 0;
    const lines = [...cells, ...cells.map((_, i) => cells.map((row) => row[i]))].map((line) => line.join(""));
    lines.forEach((line) => {
      (line.match(/0{5,}|1{5,}/g) || []).forEach((run) => { score += run.length - 2; });
      for (let i = 0; i + 11 <= size; i++) if (["10111010000", "00001011101"].includes(line.slice(i, i + 11))) score += 40;
    });
    for (let r = 1; r < size; r++) for (let c = 1; c < size; c++) if (new Set([cells[r][c], cells[r - 1][c], cells[r][c - 1], cells[r - 1][c - 1]]).size === 1) score += 3;
    const dark = cells.flat().reduce((sum, cell) => sum + cell, 0) / size / size * 100;
    return score + Math.floor(Math.abs(dark - 50) / 5) * 10;
  };
  if (forced !== undefined) return masked(forced);
  return MASKS.map((_, id) => masked(id)).reduce((best, cells) => penalty(cells) < penalty(best) ? cells : best);
};

const qrSvg = (text) => {
  const cells = qrMatrix(text);
  const size = cells.length + 8;
  const path = cells.flatMap((row, r) => row.map((on, c) => on ? `M${c + 4} ${r + 4}h1v1h-1z` : "")).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="QR code"><path fill="#fff" d="M0 0h${size}v${size}H0z"/><path fill="#17191e" shape-rendering="crispEdges" d="${path}"/></svg>`;
};
