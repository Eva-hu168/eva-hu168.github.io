import { PREVIEW } from "./store.js";

for (const banner of document.querySelectorAll("[data-preview]")) banner.hidden = !PREVIEW;

/** Fills `container` with radio or checkbox pills named `name`, one per entry of `options`. */
export function renderChoices(container, name, options, type, selected) {
  const chosen = new Set([].concat(selected ?? []));
  container.replaceChildren(
    ...Object.entries(options).map(([value, label]) => {
      const wrap = document.createElement("label");
      wrap.className = "choice";
      const input = document.createElement("input");
      input.type = type;
      input.name = name;
      input.value = value;
      input.checked = chosen.has(value);
      wrap.append(input, label);
      return wrap;
    }),
  );
}

let toastTimer;
export function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}
