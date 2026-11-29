import type { BehaviorExample } from "../content/types";
import type { Theme } from "../theme";

export function escapeText(value: string | number): string {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const paths = {
  branch:
    '<path d="M7 4v16m0-8h10V4M7 12h10v8"/><circle cx="7" cy="4" r="2"/><circle cx="17" cy="4" r="2"/><circle cx="17" cy="20" r="2"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
  book: '<path d="M12 5c-3-2-7-2-10-1v15c3-1 7-1 10 1m0-15c3-2 7-2 10-1v15c-3-1-7-1-10 1V5Z"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  spark: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
  notice: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/>',
  moon: '<path d="M20 13a8 8 0 0 1-9-9 8 8 0 1 0 9 9Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
} as const;

export function icon(name: keyof typeof paths): string {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true" focusable="false">${paths[name]}</svg>`;
}

export function textList(items: readonly string[], className = "text-list"): string {
  return `<ul class="${escapeText(className)}">${items.map((item) => `<li>${escapeText(item)}</li>`).join("")}</ul>`;
}

export function examples(items: readonly BehaviorExample[]): string {
  return `<div class="table-scroll"><table class="examples-table">
    <thead><tr><th scope="col">Try this</th><th scope="col">Expected behavior</th></tr></thead>
    <tbody>${items.map((item) => `<tr><td>${escapeText(item.situation)}</td><td>${escapeText(item.outcome)}</td></tr>`).join("")}</tbody>
  </table></div>`;
}

export function themeToggle(theme: Theme): string {
  const label = theme === "light" ? "Switch to dark theme" : "Switch to light theme";
  return `<button type="button" class="theme-toggle" data-action="theme" aria-label="${label}" title="${label}">${icon(theme === "light" ? "moon" : "sun")}</button>`;
}

export function header(completed: number, total: number, theme: Theme): string {
  return `<a class="skip-link" href="#main-content">Skip to content</a>
    <header class="site-header"><div class="header-inner">
      <a class="brand" href="#/" aria-label="Design Lab, all missions">
        <span class="brand-mark">${icon("branch")}</span><span>design<span class="brand-light">lab</span><span class="brand-period">.</span></span>
      </a>
      <nav class="header-nav" aria-label="Main navigation"><a href="#/" class="nav-link">Your missions</a></nav>
      <div class="header-controls"><div class="header-progress"><span class="local-dot"></span><span data-progress-count>${completed} of ${total}</span><span class="header-progress-label">marked complete</span></div>${themeToggle(theme)}</div>
    </div></header>`;
}

export function footer(): string {
  return `<footer class="site-footer"><span>Practice first. Patterns second.</span><span>Made for your editor. Progress stays in this browser.</span></footer>`;
}

export interface Notice {
  kind: "success" | "error";
  text: string;
}

export function notices(storageNotice: string | null, feedback: Notice | null): string {
  const messages = [
    storageNotice
      ? `<div class="notice notice--warning" role="alert">${icon("notice")}<p>${escapeText(storageNotice)}</p></div>`
      : "",
    feedback
      ? `<div class="notice notice--${feedback.kind}" role="${feedback.kind === "error" ? "alert" : "status"}">${icon(feedback.kind === "error" ? "notice" : "check")}<p>${escapeText(feedback.text)}</p></div>`
      : "",
  ];
  return messages.join("");
}
