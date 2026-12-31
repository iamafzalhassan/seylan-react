export const toCsv = (rows: readonly (readonly string[])[]): string => `\ufeff${rows.map((row) => row.map(quote).join(",")).join("\r\n")}`;

const quote = (text: string): string => `"${(/^[=+@-]/.test(text) && Number.isNaN(Number(text)) ? `'${text}` : text).replaceAll("\"", "\"\"")}"`;
