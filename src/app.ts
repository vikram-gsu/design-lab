import { missions } from "./content";
import type { Mission, StageId } from "./content/types";
import { loadProgress, saveProgress, type MissionProgress } from "./progress";
import { parseRoute } from "./route";
import { loadTheme, saveTheme, type Theme } from "./theme";
import { renderHome } from "./views/home";
import { renderMission } from "./views/mission";
import { footer, header, icon, notices, themeToggle, type Notice } from "./views/shared";

export function mountApp(root: HTMLElement): () => void {
  const storage = () => window.localStorage;
  const loadedTheme = loadTheme(storage);
  const systemAppearance = window.matchMedia?.("(prefers-color-scheme: dark)");
  let themePreference = loadedTheme.preference;
  let theme: Theme = themePreference ?? (systemAppearance?.matches ? "dark" : "light");
  document.documentElement.dataset.theme = theme;
  const loaded = loadProgress(
    storage,
    missions.map((mission) => mission.id),
  );
  const progress = loaded.progress;
  let storageNotice = loaded.notice;
  let feedback: Notice | null = loadedTheme.notice
    ? { kind: "error", text: loadedTheme.notice }
    : null;
  let route = parseRoute(window.location.hash);
  let disposed = false;

  function applyTheme(next: Theme): void {
    theme = next;
    document.documentElement.dataset.theme = theme;
    const button = root.querySelector<HTMLButtonElement>('button[data-action="theme"]');
    if (button) {
      const focused = document.activeElement === button;
      button.outerHTML = themeToggle(theme);
      if (focused) {
        root
          .querySelector<HTMLButtonElement>('button[data-action="theme"]')
          ?.focus({ preventScroll: true });
      }
    }
  }

  function onSystemAppearanceChange(): void {
    if (themePreference === null) {
      applyTheme(systemAppearance?.matches ? "dark" : "light");
    }
  }

  function updateNotices(): void {
    const region = root.querySelector("#notice-region");
    if (!region) throw new Error("The application notice region is missing");
    region.innerHTML = notices(storageNotice, feedback);
  }

  function persist(): void {
    storageNotice = saveProgress(progress, storage);
    updateNotices();
  }

  function touchMission(mission: Mission, stage: StageId): MissionProgress {
    const entry = progress.missions[mission.id] ?? {
      stage,
      checks: [],
      completed: false,
    };
    entry.stage = stage;
    progress.missions[mission.id] = entry;
    progress.lastMission = mission.id;
    return entry;
  }

  function render(): void {
    const completed = missions.filter(
      (mission) => progress.missions[mission.id]?.completed,
    ).length;
    let body: string;
    if (route.view === "home") {
      body = renderHome(progress);
      document.title = "Design Lab - Learn by designing";
    } else if (route.view === "mission") {
      body = renderMission(route.mission, route.stage, progress);
      document.title = `${route.mission.title} - Design Lab`;
    } else {
      body = `<main id="main-content" class="not-found" tabindex="-1"><span class="empty-icon">${icon("book")}</span><p class="eyebrow">A WRONG TURN, NOT A DEAD END</p><h1>Mission not found</h1><p>The mission or step in this link is not available. Choose one of the six starter missions to continue.</p><a class="button button--primary" href="#/">Return to missions ${icon("arrow")}</a></main>`;
      document.title = "Mission not found - Design Lab";
    }
    root.innerHTML = `${header(completed, missions.length, theme)}<div id="notice-region" class="notice-region">${notices(storageNotice, feedback)}</div>${body}${footer()}`;
    const navigation = root.querySelector<HTMLElement>(
      'nav[aria-label="Mission stages"]',
    );
    const selected = navigation?.querySelector<HTMLElement>('[aria-current="step"]');
    if (navigation && selected && navigation.scrollWidth > navigation.clientWidth) {
      navigation.scrollLeft +=
        selected.getBoundingClientRect().left -
        navigation.getBoundingClientRect().left -
        12;
    }
  }

  function onRouteChange(): void {
    const leavingMission = route.view === "mission";
    route = parseRoute(window.location.hash);
    feedback = null;
    if (route.view === "mission") {
      touchMission(route.mission, route.stage);
    }
    if (leavingMission || route.view === "mission") {
      persist();
    }
    render();
    window.scrollTo(0, 0);
    root.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
  }

  async function copyReference(button: HTMLButtonElement): Promise<void> {
    if (route.view !== "mission") return;
    const language = progress.language;
    const source = route.mission.references[language].source.replace(/\r\n?/g, "\n");
    button.disabled = true;
    try {
      if (!navigator.clipboard) throw new Error("Clipboard access is unavailable");
      await navigator.clipboard.writeText(source);
      if (disposed) return;
      feedback = {
        kind: "success",
        text: `${language === "python" ? "Python" : "TypeScript"} code copied. Paste it into your own editor.`,
      };
    } catch {
      if (disposed) return;
      feedback = {
        kind: "error",
        text: "The code could not be copied. Your browser may block clipboard access; select the source and copy it manually.",
      };
    } finally {
      button.disabled = false;
    }
    if (!disposed) updateNotices();
  }

  function onClick(event: MouseEvent): void {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("a.skip-link")) {
      event.preventDefault();
      root.querySelector<HTMLElement>("main")?.focus();
      return;
    }
    const button = target.closest<HTMLButtonElement>("button");
    if (!button || !root.contains(button)) return;

    if (button.dataset.action === "theme") {
      themePreference = theme === "light" ? "dark" : "light";
      applyTheme(themePreference);
      const notice = saveTheme(themePreference, storage);
      feedback = notice ? { kind: "error", text: notice } : null;
      updateNotices();
      return;
    }

    const language = button.dataset.language;
    if (
      (language === "python" || language === "typescript") &&
      route.view === "mission"
    ) {
      touchMission(route.mission, route.stage);
      progress.language = language;
      feedback = null;
      persist();
      render();
      root
        .querySelector<HTMLButtonElement>(`button[data-language="${language}"]`)
        ?.focus({ preventScroll: true });
    } else if (button.dataset.action === "copy") {
      void copyReference(button);
    } else if (button.dataset.action === "complete" && route.view === "mission") {
      const entry = touchMission(route.mission, route.stage);
      entry.completed = !entry.completed;
      feedback = {
        kind: "success",
        text: entry.completed
          ? "Mission marked complete by you. This is your progress, not an automated assessment."
          : "Mission reopened for another round of practice.",
      };
      persist();
      render();
      root
        .querySelector<HTMLButtonElement>('button[data-action="complete"]')
        ?.focus({ preventScroll: true });
    }
  }

  function onChange(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !input.dataset.check) return;
    if (route.view !== "mission") return;
    const { mission, stage } = route;
    const id = input.dataset.check;
    if (!mission.review.some((item) => item.id === id)) {
      feedback = {
        kind: "error",
        text: "This review item is not available. Reopen the mission.",
      };
      updateNotices();
      return;
    }
    const entry = touchMission(mission, stage);
    entry.checks = input.checked
      ? [...new Set([...entry.checks, id])]
      : entry.checks.filter((check) => check !== id);
    feedback = null;
    persist();
    const count = root.querySelector("[data-review-count]");
    if (count) {
      count.textContent = `${mission.review.filter((item) => entry.checks.includes(item.id)).length} of ${mission.review.length} checked`;
    }
  }

  // Remember direct links in memory without overwriting saved data on load.
  if (route.view === "mission") touchMission(route.mission, route.stage);
  render();
  root.addEventListener("click", onClick);
  root.addEventListener("change", onChange);
  window.addEventListener("hashchange", onRouteChange);
  systemAppearance?.addEventListener("change", onSystemAppearanceChange);

  return () => {
    disposed = true;
    root.removeEventListener("click", onClick);
    root.removeEventListener("change", onChange);
    window.removeEventListener("hashchange", onRouteChange);
    systemAppearance?.removeEventListener("change", onSystemAppearanceChange);
  };
}
