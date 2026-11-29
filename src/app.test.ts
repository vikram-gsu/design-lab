import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountApp } from "./app";

let root: HTMLElement;
let dispose: () => void;
const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");

function element<T extends Element>(selector: string): T {
  const found = root.querySelector<T>(selector);
  if (!found) throw new Error(`Expected visible interface element: ${selector}`);
  return found;
}

function button(label: string): HTMLButtonElement {
  const found = [...root.querySelectorAll("button")].find(
    (candidate) =>
      candidate.textContent?.trim() === label ||
      candidate.getAttribute("aria-label") === label,
  );
  if (!found) throw new Error(`Expected button: ${label}`);
  return found;
}

async function openPricing(): Promise<void> {
  element<HTMLAnchorElement>('a[href="#/mission/pricing/problem"]').click();
  await vi.waitFor(() => expect(element("h1").textContent).toContain("Pricing rules"));
}

async function visit(hash: string, ready: () => void): Promise<void> {
  window.location.hash = hash;
  await vi.waitFor(ready);
}

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, "", "#/");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  root = document.createElement("div");
  document.body.replaceChildren(root);
  dispose = mountApp(root);
});

afterEach(() => {
  dispose();
  delete document.documentElement.dataset.theme;
  vi.restoreAllMocks();
  if (originalClipboard) {
    Object.defineProperty(navigator, "clipboard", originalClipboard);
  } else {
    Reflect.deleteProperty(navigator, "clipboard");
  }
});

describe("learning application", () => {
  it("remembers a theme choice across remounts in either direction", () => {
    button("Switch to dark theme").click();
    expect(document.documentElement.dataset.theme).toBe("dark");
    dispose();
    dispose = mountApp(root);
    expect(button("Switch to light theme")).toBeDefined();
    button("Switch to light theme").click();
    dispose();
    dispose = mountApp(root);
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(button("Switch to dark theme")).toBeDefined();
  });

  it("changes appearance without resetting open hints or learning progress", async () => {
    await openPricing();
    await visit("#/mission/pricing/attempt", () =>
      expect(root.querySelector(".hint")).not.toBeNull(),
    );
    const hint = element<HTMLDetailsElement>(".hint");
    hint.open = true;
    const savedProgress = localStorage.getItem("design-lab.progress.v1");
    button("Switch to dark theme").click();
    expect(hint.isConnected && hint.open).toBe(true);
    expect(window.location.hash).toBe("#/mission/pricing/attempt");
    expect(localStorage.getItem("design-lab.progress.v1")).toBe(savedProgress);
  });

  it("keeps the selected appearance usable when its preference cannot be saved", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Storage is full", "QuotaExceededError");
    });
    button("Switch to dark theme").click();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(element('[role="alert"]').textContent).toContain(
      "theme preference could not be saved",
    );
  });

  it("reports an invalid saved theme without overwriting it on load", () => {
    dispose();
    localStorage.setItem("design-lab.theme.v1", "unexpected");
    dispose = mountApp(root);
    expect(element('[role="alert"]').textContent).toContain("theme preference");
    expect(localStorage.getItem("design-lab.theme.v1")).toBe("unexpected");
  });

  it("offers six real mission routes while keeping planned topics noninteractive", () => {
    const links = root.querySelectorAll<HTMLAnchorElement>(
      'section[aria-labelledby="missions-title"] a',
    );
    expect(links).toHaveLength(6);
    expect([...links].every((link) => link.hash.startsWith("#/mission/"))).toBe(true);
    expect(root.querySelector('section[aria-labelledby="roadmap-title"] a')).toBeNull();
  });

  it("opens a problem without prescribing its textbook pattern", async () => {
    await openPricing();
    expect(element("main").textContent).toContain("integer cents");
    expect(element("main").textContent).not.toContain("Strategy");
  });

  it("reveals the requirement twist and copies the selected reference language", async () => {
    let copied = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          copied = text;
        },
      },
    });
    await openPricing();
    await visit("#/mission/pricing/twist", () =>
      expect(element("main").textContent).toContain("The discounts now stack"),
    );
    await visit("#/mission/pricing/compare", () =>
      expect(root.querySelector("#reference-source")).not.toBeNull(),
    );
    button("TypeScript").click();
    const displayed = element("#reference-source").textContent;
    expect(displayed).toContain("export function quote");
    button("Copy code").click();
    await vi.waitFor(() => expect(copied).toBe(displayed));
  });

  it("restores checklist and completion after remounting", async () => {
    await openPricing();
    await visit("#/mission/pricing/explain", () =>
      expect(root.querySelector('input[data-check="separate-policy"]')).not.toBeNull(),
    );
    element<HTMLInputElement>('input[data-check="separate-policy"]').click();
    button("Mark complete").click();
    dispose();
    dispose = mountApp(root);
    expect(element<HTMLInputElement>('input[data-check="separate-policy"]').checked).toBe(
      true,
    );
    expect(button("Mark incomplete")).toBeDefined();
    await visit("#/", () =>
      expect(
        root.querySelector('section[aria-labelledby="missions-title"]'),
      ).not.toBeNull(),
    );
    expect(element("[data-progress-count]").textContent).toContain("1 of 6");
  });

  it("remembers a directly opened mission after navigating home and remounting", async () => {
    dispose();
    window.history.replaceState(null, "", "#/mission/history/compare");
    dispose = mountApp(root);
    await visit("#/", () => expect(root.querySelector(".mission-grid")).not.toBeNull());
    expect(element<HTMLAnchorElement>(".next-mission").getAttribute("href")).toBe(
      "#/mission/history/compare",
    );
    dispose();
    dispose = mountApp(root);
    expect(element<HTMLAnchorElement>(".next-mission").getAttribute("href")).toBe(
      "#/mission/history/compare",
    );
  });

  it.each(["#/", "#/mission/history/compare"])(
    "preserves malformed data on load at %s",
    (hash) => {
      dispose();
      window.history.replaceState(null, "", hash);
      localStorage.setItem("design-lab.progress.v1", "{broken");
      dispose = mountApp(root);
      expect(element('[role="alert"]').textContent).toContain("Saved progress");
      expect(localStorage.getItem("design-lab.progress.v1")).toBe("{broken");
    },
  );

  it("offers recovery for an unknown mission instead of opening a different lesson", () => {
    dispose();
    window.history.replaceState(null, "", "#/mission/missing/problem");
    dispose = mountApp(root);
    expect(element("h1").textContent).toContain("Mission not found");
    expect(element<HTMLAnchorElement>('main a[href="#/"]').textContent).toContain(
      "Return to missions",
    );
  });

  it("surfaces clipboard failure instead of claiming the code was copied", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async () => {
          throw new DOMException("Permission denied", "NotAllowedError");
        },
      },
    });
    await openPricing();
    await visit("#/mission/pricing/compare", () =>
      expect(root.querySelector("#reference-source")).not.toBeNull(),
    );
    button("Copy code").click();
    await vi.waitFor(() =>
      expect(element('[role="alert"]').textContent).toContain("could not be copied"),
    );
  });
});
