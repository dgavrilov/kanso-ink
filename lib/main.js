let styleEl = null;
let subscription = null;

const INTERACTIVE_SELECTOR = "a, input, button, select, textarea, label, summary, [contenteditable]";

function findCheckbox(item) {
  return item.querySelector(":scope > .task-list-item-checkbox, :scope > p > .task-list-item-checkbox");
}

function findTaskItem(target) {
  if (!(target instanceof Element)) return null;
  const item = target.closest("li.task-list-item");
  return item?.closest(".mde-preview") ? item : null;
}

function handleClick(event) {
  if (event.button !== 0 || event.defaultPrevented) return;
  if (event.target instanceof Element && event.target.closest(INTERACTIVE_SELECTOR)) return;

  const item = findTaskItem(event.target);
  if (!item) return;

  /* Do not toggle when the click merely finished a text selection. */
  const selection = window.getSelection();
  if (selection && !selection.isCollapsed) return;

  const checkbox = findCheckbox(item);
  if (checkbox) checkbox.click();
}

function sanitize(value) {
  return String(value || "")
    .replace(/[{};]/g, "")
    .trim();
}

function apply(fontFamily) {
  if (!styleEl) return;
  const family = sanitize(fontFamily);
  styleEl.textContent = family ? `.mde-preview { font-family: ${family}; }` : "";
}

module.exports = {
  config: {
    fontFamily: {
      title: "Font Family",
      type: "string",
      default:
        '"Helvetica Neue", Helvetica, "Segoe UI", Arial, freesans, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"',
      description: "The name of the font family used for preview text.",
    },
  },

  activate() {
    styleEl = document.createElement("style");
    styleEl.id = "kanso-ink-preview-font";
    document.head.appendChild(styleEl);
    subscription = inkdrop.config.observe("kanso-ink.fontFamily", apply);
    document.addEventListener("click", handleClick);
  },

  deactivate() {
    document.removeEventListener("click", handleClick);
    if (subscription) {
      subscription.dispose();
      subscription = null;
    }
    if (styleEl) {
      styleEl.remove();
      styleEl = null;
    }
  },
};
