import type { StoragePort } from "./progress";

export type Theme = "light" | "dark";

const key = "design-lab.theme.v1";

export function loadTheme(storage: () => StoragePort): {
  preference: Theme | null;
  notice: string | null;
} {
  let value: string | null;
  try {
    value = storage().getItem(key);
  } catch {
    return {
      preference: null,
      notice:
        "Your theme preference could not be read. The system appearance is being used; you can still switch themes for this tab.",
    };
  }
  if (value === null || value === "light" || value === "dark") {
    return { preference: value, notice: null };
  }
  return {
    preference: null,
    notice:
      "Your saved theme preference is not recognized and has not been changed. The system appearance is being used until you choose a theme.",
  };
}

export function saveTheme(theme: Theme, storage: () => StoragePort): string | null {
  try {
    storage().setItem(key, theme);
    return null;
  } catch {
    return "Your theme preference could not be saved. This choice will last only in this tab.";
  }
}
