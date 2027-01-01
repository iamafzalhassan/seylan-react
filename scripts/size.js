import { readFileSync } from "node:fs";
import { brotliCompressSync } from "node:zlib";

const LIMIT_FILES = 15;
const LIMIT_KB = 150;

const PAGES = { "Send money": ["src/app/AppShell.tsx", "src/features/send-money/SendMoneyPage.tsx"], "Sign in": ["src/features/auth/SignInPage.tsx"] };

const manifest = JSON.parse(readFileSync("dist/.vite/manifest.json", "utf8"));

const collect = (key, seen = new Set()) => {
  if (seen.has(key)) return seen;
  seen.add(key);
  for (const next of manifest[key].imports ?? []) collect(next, seen);
  return seen;
};

for (const [name, entries] of Object.entries(PAGES)) {
  const files = [...new Set(["index.html", ...entries].flatMap((entry) => [...collect(entry)]))].map((key) => manifest[key].file);
  const total = files.reduce((sum, file) => sum + brotliCompressSync(readFileSync(`dist/${file}`)).length / 1000, 0);
  console.log(`First load of ${name}: ${total.toFixed(1)} KB of JavaScript with Brotli in ${files.length} files, limits ${LIMIT_KB} KB and ${LIMIT_FILES} files`);
  if (total > LIMIT_KB || files.length > LIMIT_FILES) process.exitCode = 1;
}
