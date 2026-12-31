const TICKS = [0.18, 0.18, 0.18, 0.18, 0.28, 0.38, 0.48, 0.58];
const LOADER = `<svg class="loader" viewBox="-10 -10 20 20" aria-hidden="true">${TICKS.map((opacity, i) => `<rect x="-1" y="-10" width="2" height="6.7" rx="1" fill-opacity="${opacity / 0.58}" transform="rotate(${i * 45})"/>`).join("")}</svg>`;
const pause = { work: 700, link: 150, think: 5 };
const wait = (time) => new Promise((resolve) => setTimeout(resolve, time));
const keepOpen = (event) => event.preventDefault();

const busy = async (source, job) => {
  const button = source instanceof Event ? source.submitter || $("[type=submit]", source.target) : source;
  if (button.hasAttribute("aria-busy")) return false;
  const box = button.closest("dialog");
  const area = box || button.closest("form, .panel") || button;
  button.setAttribute("aria-busy", "true");
  button.insertAdjacentHTML("beforeend", LOADER);
  area.inert = true;
  box?.addEventListener("cancel", keepOpen);
  try { await Promise.all([wait(pause.work), job?.()]); } finally {
    area.inert = false;
    box?.removeEventListener("cancel", keepOpen);
    button.removeAttribute("aria-busy");
    $(".loader", button)?.remove();
  }
  if (button.isConnected) button.focus({ preventScroll: true });
  return button.isConnected && (!box || box.open);
};

const lightUp = (link) => {
  const nav = link.closest(".dock, .side-nav");
  if (!nav) return;
  $$("[aria-current]", nav).forEach((item) => item.removeAttribute("aria-current"));
  $(".is-active", nav)?.classList.remove("is-active");
  link.setAttribute("aria-current", "page");
  link.closest(".nav-group")?.classList.add("is-active");
};

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target || link.download || !/^(https?|file):$/.test(link.protocol)) return;
  if (link.pathname === location.pathname && link.search === location.search) return;
  if (!link.matches(".btn")) { lightUp(link); return; }
  setTimeout(() => {
    if ($(".loader", link)) return;
    link.setAttribute("aria-busy", "true");
    link.insertAdjacentHTML("beforeend", LOADER);
  }, pause.link);
});
