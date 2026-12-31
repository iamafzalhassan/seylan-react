const WORDS = {};
const ROOT = document.currentScript.src.split("js/shared/")[0];
try {
  document.documentElement.dataset.theme = localStorage.getItem("seylan-theme") || "light";
  if (["si", "ta"].includes(localStorage.getItem("seylan-lang"))) document.write(`<script src="${ROOT}js/lang/words.js"><\/script>`);
  if (localStorage.getItem("seylan-simple")) document.documentElement.classList.add("simple");
} catch { document.documentElement.dataset.theme = "light"; }
window.addEventListener("pageshow", (event) => { if (event.persisted) location.reload(); });
