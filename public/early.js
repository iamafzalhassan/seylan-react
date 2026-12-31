try {
  document.documentElement.dataset.theme = localStorage.getItem("seylan-theme") || "light";
  document.documentElement.lang = localStorage.getItem("seylan-lang") || "en";
  document.documentElement.classList.toggle("simple", Boolean(localStorage.getItem("seylan-simple")));
} catch {
  document.documentElement.dataset.theme = "light";
}
