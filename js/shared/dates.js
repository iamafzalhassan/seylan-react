ICONS.calendar = '<rect x="4" y="5.500" width="16" height="15" rx="2.500"/><path d="M4 10.500h16M8.500 3v4.500M15.500 3v4.500"/>';

if ("popover" in HTMLElement.prototype) {
  const fromIso = (value) => { const [year, month, day] = value.split("-").map(Number); return new Date(year, month - 1, day || 1); };
  const words = (date, parts) => date.toLocaleDateString("en-GB", parts);
  const move = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  const moveMonths = (date, count) => {
    const last = new Date(date.getFullYear(), date.getMonth() + count + 1, 0).getDate();
    return new Date(date.getFullYear(), date.getMonth() + count, Math.min(date.getDate(), last));
  };
  const VIEWS = { days: { length: 10, columns: 7, up: "months", jump: 1 }, months: { length: 7, columns: 3, up: "years", jump: 12 }, years: { length: 4, columns: 4, jump: 144 } };

  const picker = document.createElement("div");
  picker.className = "picker";
  picker.popover = "auto";
  picker.setAttribute("role", "dialog");
  let input = null;
  let button = null;
  let view = "days";
  let focused = new Date();

  const base = () => (input.type === "month" ? "months" : "days");
  const key = (date, length = VIEWS[view].length) => isoDay(date).slice(0, length);
  const tooEarly = (date, length) => Boolean(input.min) && key(date, length) < input.min.slice(0, length);
  const tooLate = (date, length) => Boolean(input.max) && key(date, length) > input.max.slice(0, length);
  const allowed = (date, length) => !tooEarly(date, length) && !tooLate(date, length);
  const clamp = (date) => (tooEarly(date) ? fromIso(input.min) : tooLate(date) ? fromIso(input.max) : date);
  const firstYear = () => Math.floor(focused.getFullYear() / 12) * 12;

  const describe = (field) => field.value ? words(fromIso(field.value), field.type === "month" ? { month: "long", year: "numeric" } : { day: "numeric", month: "short", year: "numeric" }) : field.type === "month" ? "Choose a month" : "Choose a date";

  const label = (field, trigger) => {
    const text = describe(field);
    trigger.innerHTML = `<span class="truncate ${field.value ? "" : "muted"}">${text}</span>${icon("calendar")}`;
    trigger.setAttribute("aria-label", `${trigger.dataset.label}, ${text}`);
  };

  const dress = () => $$('input[type="date"]:not([data-dressed]), input[type="month"]:not([data-dressed])').forEach((field) => {
    const caption = $(`label[for="${field.id}"]`);
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.id = `${field.id}-button`;
    trigger.className = "input date-button";
    trigger.style.cssText = field.style.cssText;
    trigger.dataset.label = caption?.textContent.trim() || "Date";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", "false");
    trigger.popoverTargetElement = picker;
    if (caption) caption.htmlFor = trigger.id;
    field.dataset.dressed = "";
    field.classList.add("date-value");
    field.tabIndex = -1;
    field.focus = (options) => trigger.focus(options);
    field.setAttribute("aria-hidden", "true");
    field.after(trigger);
    label(field, trigger);
  });

  const cells = () => {
    const year = focused.getFullYear();
    if (view === "months") return Array.from({ length: 12 }, (_, i) => new Date(year, i, 1));
    if (view === "years") return Array.from({ length: 12 }, (_, i) => new Date(firstYear() + i, 0, 1));
    const first = new Date(year, focused.getMonth(), 1);
    return Array.from({ length: new Date(year, focused.getMonth() + 1, 0).getDate() }, (_, i) => move(first, i));
  };
  const cellText = (date) => (view === "days" ? date.getDate() : view === "months" ? words(date, { month: "short" }) : date.getFullYear());
  const cellName = (date) => words(date, view === "days" ? { weekday: "long", day: "numeric", month: "long", year: "numeric" } : view === "months" ? { month: "long", year: "numeric" } : { year: "numeric" });

  const paint = (focus) => {
    const { columns, up, jump } = VIEWS[view];
    const all = cells();
    const title = view === "days" ? words(focused, { month: "long", year: "numeric" }) : view === "months" ? focused.getFullYear() : `${firstYear()}–${firstYear() + 11}`;
    const unit = { days: "month", months: "year", years: "years" }[view];
    const lead = view === "days" ? (all[0].getDay() + 6) % 7 : 0;
    const chosen = input.value.slice(0, VIEWS[view].length);
    const now = new Date();
    picker.setAttribute("aria-label", button.dataset.label);
    picker.innerHTML = `<div class="picker-head"> <button class="picker-move" type="button" data-jump="${-jump}" aria-label="Previous ${unit}" ${tooEarly(move(all[0], -1), 10) ? "disabled" : ""}>${icon("chevron")}</button> ${up ? `<button class="picker-title" type="button" data-up="${up}" aria-label="${title}, choose a ${up.slice(0, -1)}">${title}${icon("chevron", 16)}</button>` : `<p class="picker-title">${title}</p>`} <button class="picker-move picker-next" type="button" data-jump="${jump}" aria-label="Next ${unit}" ${tooLate(view === "days" ? move(all.at(-1), 1) : new Date((view === "months" ? focused.getFullYear() : firstYear() + 11) + 1, 0, 1), 10) ? "disabled" : ""}>${icon("chevron")}</button> </div> ${view === "days" ? `<div class="picker-week" aria-hidden="true">${["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((name) => `<span>${name}</span>`).join("")}</div>` : ""} <div class="picker-grid picker-${view}" style="--columns:${columns};--lead:${lead + 1}">${all.map((date) => `<button type="button" data-date="${isoDay(date)}" tabindex="${key(date) === key(focused) ? 0 : -1}" aria-label="${cellName(date)}" aria-pressed="${key(date) === chosen}" ${key(date) === key(now) ? 'aria-current="date"' : ""} ${allowed(date) ? "" : "disabled"}>${cellText(date)}</button>`).join("")}</div> <div class="picker-foot"><button type="button" data-pick="${isoDay(now).slice(0, VIEWS[base()].length)}" ${allowed(now, VIEWS[base()].length) ? "" : "disabled"}>${input.type === "month" ? "This month" : "Today"}</button>${input.value ? '<button type="button" data-pick="">Clear</button>' : ""}</div>`;
    if (focus) $('.picker-grid [tabindex="0"]', picker)?.focus({ preventScroll: true });
    place();
  };

  const place = () => {
    if (!button?.isConnected) return;
    const at = button.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = picker;
    const wide = document.documentElement.clientWidth;
    const above = at.bottom + 6 + height > innerHeight - 8 && at.top - 6 - height >= 8;
    const top = above ? at.top - 6 - height : Math.max(8, Math.min(at.bottom + 6, innerHeight - height - 8));
    picker.style.left = `${Math.max(12, Math.min(at.left, wide - width - 12))}px`;
    picker.style.top = `${top}px`;
  };

  const open = (trigger) => {
    if (picker.matches(":popover-open")) picker.hidePopover();
    button = trigger;
    input = trigger.previousElementSibling;
    view = base();
    focused = clamp(input.value ? fromIso(input.value) : new Date());
    (trigger.closest("dialog") || document.body).append(picker);
    picker.showPopover();
    trigger.setAttribute("aria-expanded", "true");
    paint(true);
  };

  const pick = (value) => {
    const { id } = button;
    picker.hidePopover();
    input.value = value;
    label(input, button);
    ["input", "change"].forEach((type) => input.dispatchEvent(new Event(type, { bubbles: true })));
    dress();
    document.getElementById(id)?.focus({ preventScroll: true });
  };

  picker.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    if (target.dataset.jump) {
      focused = clamp(moveMonths(focused, Number(target.dataset.jump)));
      const { jump } = target.dataset;
      paint();
      const again = $(`[data-jump="${jump}"]`, picker);
      if (again.disabled) $('.picker-grid [tabindex="0"]', picker)?.focus({ preventScroll: true });
      else again.focus({ preventScroll: true });
    } else if (target.dataset.up) {
      view = target.dataset.up;
      paint(true);
    } else if (target.dataset.date) {
      const date = fromIso(target.dataset.date);
      if (view === base()) return pick(key(date));
      focused = clamp(view === "years" ? new Date(date.getFullYear(), focused.getMonth(), 1) : date);
      view = view === "years" ? "months" : "days";
      paint(true);
    } else if ("pick" in target.dataset) pick(target.dataset.pick);
  });

  picker.addEventListener("keydown", (event) => {
    if (!event.target.closest(".picker-grid")) return;
    const { columns } = VIEWS[view];
    const go = (count) => (view === "days" ? move(focused, count) : moveMonths(focused, count * (view === "years" ? 12 : 1)));
    const place = view === "days" ? (focused.getDay() + 6) % 7 : view === "months" ? focused.getMonth() % columns : (focused.getFullYear() - firstYear()) % columns;
    const next = { ArrowLeft: () => go(-1), ArrowRight: () => go(1), ArrowUp: () => go(-columns), ArrowDown: () => go(columns), Home: () => go(-place), End: () => go(columns - 1 - place), PageUp: () => moveMonths(focused, event.shiftKey ? -12 : -VIEWS[view].jump), PageDown: () => moveMonths(focused, event.shiftKey ? 12 : VIEWS[view].jump) }[event.key];
    if (!next) return;
    event.preventDefault();
    focused = clamp(next());
    paint(true);
  });

  picker.addEventListener("beforetoggle", (event) => {
    if (event.newState === "closed") button?.setAttribute("aria-expanded", "false");
  });

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest(".date-button");
    if (!trigger) return;
    event.preventDefault();
    if (trigger === button && picker.matches(":popover-open")) picker.hidePopover();
    else open(trigger);
  });
  document.addEventListener("scroll", () => { if (picker.matches(":popover-open")) place(); }, { capture: true, passive: true });
  window.addEventListener("resize", () => { if (picker.matches(":popover-open")) place(); });

  new MutationObserver(dress).observe(document.body, { childList: true, subtree: true });
  dress();
}
