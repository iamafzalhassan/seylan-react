const ALIGNMENT_RADIUS = 2;
const FIELD_LIMIT = 255;
const FIELD_POLYNOMIAL = 285;
const FORMAT_MASK = 21522;
const FORMAT_POLYNOMIAL = 1335;
const PAD_FIRST = 236;
const PAD_SWITCH = 253;
const QUIET_ZONE = 4;

const MASKS: readonly Mask[] = [(row, column) => (row + column) % 2, (row) => row % 2, (_, column) => column % 3, (row, column) => (row + column) % 3, (row, column) => (Math.floor(row / 2) + Math.floor(column / 3)) % 2, (row, column) => row * column % 2 + row * column % 3, (row, column) => (row * column % 2 + row * column % 3) % 2, (row, column) => ((row + column) % 2 + row * column % 3) % 2];

const VERSIONS: readonly Version[] = [{ blockCount: 1, checkSize: 10, dataSize: 16 }, { blockCount: 1, checkSize: 16, dataSize: 28 }, { blockCount: 1, checkSize: 26, dataSize: 44 }, { blockCount: 2, checkSize: 18, dataSize: 32 }, { blockCount: 2, checkSize: 24, dataSize: 43 }, { blockCount: 4, checkSize: 16, dataSize: 27 }];

const { exponents: EXPONENTS, logs: LOGS } = createField();

type Cell = readonly [row: number, column: number];

type Grid = readonly (readonly number[])[];

type Mask = (row: number, column: number) => number;

interface QrPath {
  readonly size: number;

  readonly path: string;
}

interface Version {
  readonly blockCount: number;
  readonly checkSize: number;
  readonly dataSize: number;
}

export function qrPath(text: string): QrPath | null {
  const grid = encode(text);
  return grid && { path: grid.flatMap((cells, row) => cells.map((cell, column) => cell ? `M${column + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z` : "")).join(""), size: grid.length + QUIET_ZONE * 2 };
}

function encode(text: string): Grid | null {
  const bytes = [...new TextEncoder().encode(text)];
  const index = VERSIONS.findIndex(({ blockCount, dataSize }) => dataSize * blockCount >= bytes.length + 2);
  const version = VERSIONS[index];
  if (!version) return null;
  const words = interleave(toWords(bytes, version), version);
  const frame = createFrame(index + 1);
  return MASKS.map((_, mask) => applyMask(frame, words, mask)).reduce((best, grid) => penaltyOf(grid) < penaltyOf(best) ? grid : best);
}

function toWords(bytes: readonly number[], { blockCount, dataSize }: Version): readonly number[] {
  const capacity = dataSize * blockCount;
  const bits = ["0100", toBits(bytes.length), ...bytes.map(toBits), "0000"].join("").slice(0, capacity * 8);
  const words = Array.from({ length: Math.ceil(bits.length / 8) }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).padEnd(8, "0"), 2));
  for (let pad = PAD_FIRST; words.length < capacity; pad ^= PAD_SWITCH) words.push(pad);
  return words;
}

const toBits = (byte: number): string => byte.toString(2).padStart(8, "0");

function interleave(words: readonly number[], { blockCount, checkSize, dataSize }: Version): readonly number[] {
  const blocks = Array.from({ length: blockCount }, (_, i) => words.slice(i * dataSize, (i + 1) * dataSize));
  const checks = blocks.map((block) => checkWordsOf(block, checkSize));
  return [...takeTurns(blocks, dataSize), ...takeTurns(checks, checkSize)];
}

function checkWordsOf(block: readonly number[], size: number): readonly number[] {
  const generator = generatorOf(size);
  const rest = [...block, ...Array<number>(size).fill(0)];
  block.forEach((_, i) => {
    const lead = rest[i] ?? 0;
    generator.forEach((value, j) => {
      rest[i + j] = (rest[i + j] ?? 0) ^ multiply(value, lead);
    });
  });
  return rest.slice(block.length);
}

const generatorOf = (size: number): readonly number[] => Array.from({ length: size }).reduce<readonly number[]>((current, _, power) => [...current, 0].map((value, i) => value ^ multiply(current[i - 1] ?? 0, EXPONENTS[power] ?? 0)), [1]);

const multiply = (a: number, b: number): number => a && b ? EXPONENTS[((LOGS[a] ?? 0) + (LOGS[b] ?? 0)) % FIELD_LIMIT] ?? 0 : 0;

const takeTurns = (blocks: readonly (readonly number[])[], size: number): readonly number[] => Array.from({ length: size }, (_, i) => blocks.map((block) => block[i] ?? 0)).flat();

function createFrame(version: number): readonly (readonly (number | null)[])[] {
  const size = version * 4 + 17;
  const frame = Array.from({ length: size }, () => Array<number | null>(size).fill(null));
  const set = (row: number, column: number, isDark: boolean) => {
    const cells = frame[row];
    if (cells && column >= 0 && column < size) cells[column] = Number(isDark);
  };
  for (const [top, left] of [[0, 0], [0, size - 7], [size - 7, 0]] as const) forSquare(-1, 7, (row, column) => set(top + row, left + column, ![2, 4].includes(ringOf(row - 3, column - 3))));
  for (let i = 8; i < size - 8; i += 1) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  if (version > 1) forSquare(-ALIGNMENT_RADIUS, ALIGNMENT_RADIUS, (row, column) => set(size - 7 + row, size - 7 + column, ringOf(row, column) !== 1));
  for (const [row, column] of formatCells(size).flat()) set(row, column, false);
  set(size - 8, 8, true);
  return frame;
}

function forSquare(first: number, last: number, visit: (row: number, column: number) => void): void {
  for (let row = first; row <= last; row += 1) for (let column = first; column <= last; column += 1) visit(row, column);
}

const ringOf = (row: number, column: number): number => Math.max(Math.abs(row), Math.abs(column));

const formatCells = (size: number): readonly (readonly Cell[])[] => [[[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]], [...Array.from({ length: 7 }, (_, i): Cell => [size - 1 - i, 8]), ...Array.from({ length: 8 }, (_, i): Cell => [8, size - 8 + i])]];

function applyMask(frame: readonly (readonly (number | null)[])[], words: readonly number[], mask: number): Grid {
  const grid = frame.map((cells) => cells.map((cell) => cell ?? 0));
  const set = ([row, column]: Cell, value: number) => {
    const cells = grid[row];
    if (cells) cells[column] = value;
  };
  freeCells(frame).forEach(([row, column], i) => set([row, column], ((words[i >> 3] ?? 0) >> 7 - i % 8 & 1) ^ Number(MASKS[mask]?.(row, column) === 0)));
  const format = formatOf(mask);
  for (const cells of formatCells(frame.length)) cells.forEach((cell, i) => set(cell, format >> 14 - i & 1));
  return grid;
}

function freeCells(frame: readonly (readonly (number | null)[])[]): readonly Cell[] {
  const size = frame.length;
  const columns = Array.from({ length: (size - 1) / 2 }, (_, i) => size - 1 - i * 2).map((column) => column <= 6 ? column - 1 : column);
  return columns.flatMap((right, turn) => Array.from({ length: size }, (_, i) => turn % 2 ? i : size - 1 - i).flatMap((row): readonly Cell[] => [[row, right], [row, right - 1]])).filter(([row, column]) => frame[row]?.[column] === null);
}

function formatOf(mask: number): number {
  let rest = mask << 10;
  for (let i = 14; i > 9; i -= 1) if (rest >> i & 1) rest ^= FORMAT_POLYNOMIAL << i - 10;
  return (mask << 10 | rest) ^ FORMAT_MASK;
}

function penaltyOf(grid: Grid): number {
  const size = grid.length;
  const lines = [...grid, ...grid.map((_, i) => grid.map((cells) => cells[i] ?? 0))].map((line) => line.join(""));
  const runs = lines.flatMap((line) => line.match(/0{5,}|1{5,}/g) ?? []).reduce((sum, run) => sum + run.length - 2, 0);
  const finders = lines.reduce((sum, line) => sum + countStarts(line, "10111010000") + countStarts(line, "00001011101"), 0);
  const dark = grid.flat().reduce((sum, cell) => sum + cell, 0) / size / size * 100;
  return runs + finders * 40 + countBlocks(grid) * 3 + Math.floor(Math.abs(dark - 50) / 5) * 10;
}

const countStarts = (line: string, part: string): number => Array.from(line).filter((_, i) => line.startsWith(part, i)).length;

const countBlocks = (grid: Grid): number => grid.slice(1).flatMap((cells, row) => cells.slice(1).filter((cell, column) => [cells[column], grid[row]?.[column], grid[row]?.[column + 1]].every((other) => other === cell))).length;

function createField(): { readonly exponents: readonly number[]; readonly logs: readonly number[] } {
  const exponents: number[] = [];
  const logs: number[] = [];
  for (let i = 0, value = 1; i < FIELD_LIMIT; i += 1) {
    exponents[i] = value;
    logs[value] = i;
    value = value * 2 > FIELD_LIMIT ? value * 2 ^ FIELD_POLYNOMIAL : value * 2;
  }
  return { exponents, logs };
}
