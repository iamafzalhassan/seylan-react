const LANGUAGES = { en: "English", si: "සිංහල", ta: "தமிழ்" };
const MONTHS = { si: ["ජනවාරි", "පෙබරවාරි", "මාර්තු", "අප්‍රේල්", "මැයි", "ජූනි", "ජූලි", "අගෝස්තු", "සැප්තැම්බර්", "ඔක්තෝබර්", "නොවැම්බර්", "දෙසැම්බර්"], ta: ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"] };
const SHORT_MONTHS = { si: ["ජන", "පෙබ", "මාර්", "අප්‍රේ", "මැයි", "ජූනි", "ජූලි", "අගෝ", "සැප්", "ඔක්", "නොවැ", "දෙසැ"], ta: ["ஜன", "பிப்", "மார்ச்", "ஏப்", "மே", "ஜூன்", "ஜூலை", "ஆக", "செப்", "அக்", "நவ", "டிச"] };
const DAYS = { si: ["සඳුදා", "අඟහරුවාදා", "බදාදා", "බ්‍රහස්පතින්දා", "සිකුරාදා", "සෙනසුරාදා", "ඉරිදා"], ta: ["திங்கள்", "செவ்வாய்", "புதன்", "வியாழன்", "வெள்ளி", "சனி", "ஞாயிறு"] };
const SHORT_DAYS = { si: ["සඳු", "අඟ", "බදා", "බ්‍රහ", "සිකු", "සෙන", "ඉරි"], ta: ["திங்", "செவ்", "புத", "வியா", "வெள்", "சனி", "ஞாயி"] };
const MONTH_NAMES = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const DAY_NAMES = ["mo", "tu", "we", "th", "fr", "sa", "su"];
const DATE_SHAPE = /^(?:(mon|tues|wednes|thurs|fri|satur|sun)day,? ?)?(?:(\d{1,2}) ?)?(?:(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec))?(?: (\d{4}))?$/i;

let language = "en";
try { language = LANGUAGES[localStorage.getItem("seylan-lang")] ? localStorage.getItem("seylan-lang") : "en"; } catch { language = "en"; }

let wordsAsked = null;
const loadWords = () => {
  if (Object.keys(WORDS).length) return Promise.resolve();
  wordsAsked ||= new Promise((resolve) => document.head.append(Object.assign(document.createElement("script"), { src: `${ROOT}js/lang/words.js`, onload: resolve, onerror: () => { wordsAsked = null; resolve(); } })));
  return wordsAsked;
};
let book = null;
const openBook = () => {
  book ||= { folded: new Map(Object.entries(WORDS).map(([key, value]) => [key.toLowerCase(), value])), patterns: Object.entries(WORDS).filter(([key]) => key.includes("{}")).sort((a, b) => b[0].length - a[0].length).map(([key, value]) => [new RegExp(`^${key.split("{}").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)")}$`, "i"), value]) };
  return book;
};
const known = new Map();

const translateDate = (text) => {
  if (/^(mo|tu|we|th|fr|sa|su|mon|tue|wed|thu|fri|sat|sun)$/i.test(text)) return SHORT_DAYS[language][DAY_NAMES.indexOf(text.slice(0, 2).toLowerCase())];
  if (MONTH_NAMES.includes(text.slice(0, 3).toLowerCase()) && /^[a-z]{3,4}$/i.test(text)) return SHORT_MONTHS[language][MONTH_NAMES.indexOf(text.slice(0, 3).toLowerCase())];
  const [, day, number, month, year] = text.match(DATE_SHAPE) || [];
  if (!day && !month) return null;
  const monthName = month && MONTHS[language][MONTH_NAMES.indexOf(month.slice(0, 3).toLowerCase())];
  const dayName = day && DAYS[language][DAY_NAMES.indexOf(day.slice(0, 2).toLowerCase())];
  return (language === "si" ? [year, monthName, number, dayName] : [dayName, number, monthName, year]).filter(Boolean).join(" ");
};
const inEveryLanguage = (text) => [text, ...(WORDS[text] || [])].join(" ").toLowerCase();
const lookUp = (text) => {
  const at = language === "si" ? 0 : 1;
  const exact = WORDS[text] || openBook().folded.get(text.toLowerCase());
  if (exact) return exact[at];
  const date = translateDate(text);
  if (date) return date;
  for (const [shape, value] of openBook().patterns) {
    const found = text.match(shape);
    if (!found) continue;
    const parts = found.slice(1).map((part) => translate(part));
    let next = 0;
    return value[at].replace(/\{(\d?)\}/g, (_, place) => parts[place ? place - 1 : next++]);
  }
  return null;
};
const translate = (text) => {
  if (language === "en" || !/[a-z]{2}/i.test(text)) return text;
  const key = `${language}:${text}`;
  if (!known.has(key)) {
    const core = text.replace(/\s+/g, " ").trim();
    const found = lookUp(core);
    known.set(key, found === null ? text : text.replace(/^(\s*)[\s\S]*?(\s*)$/, (_, before, after) => `${before}${found}${after}`));
  }
  return known.get(key);
};

const texts = new WeakMap();
const labels = new WeakMap();
const LABELS = ["placeholder", "aria-label", "title"];
const skip = "script, style, textarea, [data-lang-skip]";
const settle = (record, now) => (record && record.out === now ? record.src : now);
const applyText = (node) => {
  if (!node.parentElement || node.parentElement.closest(skip)) return;
  const src = settle(texts.get(node), node.data);
  const out = translate(src);
  if (node.parentElement.matches("option:not([value])")) node.parentElement.setAttribute("value", src);
  texts.set(node, { src, out });
  if (node.data !== out) node.data = out;
};
const applyLabels = (node) => {
  if (node.closest(skip)) return;
  LABELS.filter((name) => node.hasAttribute(name)).forEach((name) => {
    const records = labels.get(node) || {};
    const src = settle(records[name], node.getAttribute(name));
    const out = translate(src);
    labels.set(node, { ...records, [name]: { src, out } });
    if (node.getAttribute(name) !== out) node.setAttribute(name, out);
  });
};
const applyTree = (root) => {
  if (root.nodeType === 3) { applyText(root); return; }
  if (root.nodeType !== 1) return;
  applyLabels(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => (node.nodeType === 3 ? applyText(node) : applyLabels(node)));
};

const watcher = new MutationObserver((changes) => changes.forEach((change) => {
  if (change.type === "childList") change.addedNodes.forEach(applyTree);
  else if (change.type === "characterData") applyText(change.target);
  else applyLabels(change.target);
}));
const setLanguage = (next) => {
  language = next;
  watcher.disconnect();
  document.documentElement.lang = next;
  if (next !== "en" && !$("#lang-font")) document.head.append(Object.assign(document.createElement("link"), { id: "lang-font", rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Noto+Sans+Sinhala:wght@400..700&family=Noto+Sans+Tamil:wght@400..700&display=swap" }));
  applyTree(document.documentElement);
  if (next !== "en") watcher.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: LABELS });
  $$("[data-set-lang]").forEach((button) => button.setAttribute("aria-pressed", button.dataset.setLang === next));
  try { localStorage.setItem("seylan-lang", next); } catch { return; }
};

const languageButtons = () => Object.entries(LANGUAGES).map(([id, name]) => `<button type="button" lang="${id}" data-set-lang="${id}" aria-pressed="${id === language}">${name}</button>`).join("");
const languageMenu = Object.assign(document.createElement("div"), { id: "lang-menu", className: "lang-menu", innerHTML: languageButtons() });
languageMenu.dataset.langSkip = "";
languageMenu.setAttribute("popover", "");
document.body.append(languageMenu);
const addLanguageButton = () => {
  $$("[data-theme-toggle]").forEach((theme) => theme.insertAdjacentHTML("beforebegin", `<button class="icon-btn lang-open" type="button" popovertarget="lang-menu" aria-label="Language" title="Language">${icon("globe")}</button>`));
  $$("[data-lang-row]").forEach((row) => { row.dataset.langSkip = ""; row.innerHTML = languageButtons(); });
};
languageMenu.addEventListener("beforetoggle", (event) => {
  if (event.newState !== "open") return;
  const box = $(".lang-open").getBoundingClientRect();
  languageMenu.style.top = `${box.bottom + 8}px`;
  languageMenu.style.left = `${Math.max(12, Math.min(box.left - 60, document.documentElement.clientWidth - 192))}px`;
});
document.addEventListener("click", async (event) => {
  const choice = event.target.closest("[data-set-lang]");
  if (!choice) return;
  if (choice.dataset.setLang !== "en") await loadWords();
  setLanguage(choice.dataset.setLang);
  if (languageMenu.matches(":popover-open")) languageMenu.hidePopover();
});
addLanguageButton();
setLanguage(language);
window.addEventListener("load", () => setTimeout(loadWords, 600));
