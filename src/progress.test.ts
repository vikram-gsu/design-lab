import { beforeEach, describe, expect, it } from "vitest";
import { loadProgress, saveProgress, type Progress } from "./progress";

const state: Progress = {
  version: 1,
  language: "typescript",
  lastMission: "pricing",
  missions: {
    pricing: { stage: "twist", checks: ["separate-policy"], completed: false },
  },
};

beforeEach(() => localStorage.clear());

describe("browser-local progress", () => {
  it("restores the learner's stage, language, and checklist after saving", () => {
    expect(saveProgress(state, () => localStorage)).toBeNull();
    expect(loadProgress(() => localStorage, ["pricing"]).progress).toEqual(state);
  });

  it("reports malformed saved data without overwriting it during load", () => {
    localStorage.setItem("design-lab.progress.v1", "{broken");
    const result = loadProgress(() => localStorage, ["pricing"]);
    expect(result.notice).toBeTruthy();
    expect(localStorage.getItem("design-lab.progress.v1")).toBe("{broken");
  });

  it.each([
    { ...state, version: 2 },
    { ...state, language: "unknown" },
    {
      ...state,
      missions: { pricing: { stage: "unknown", checks: [], completed: false } },
    },
    {
      ...state,
      missions: { pricing: { stage: "problem", checks: [4], completed: false } },
    },
  ])("reports unsupported or invalid state instead of trusting it", (invalid) => {
    localStorage.setItem("design-lab.progress.v1", JSON.stringify(invalid));
    expect(loadProgress(() => localStorage, ["pricing"]).notice).toBeTruthy();
  });

  it("makes blocked browser-storage access explicit", () => {
    const result = loadProgress(() => {
      throw new DOMException("Storage denied", "SecurityError");
    }, ["pricing"]);
    expect(result.notice).toBeTruthy();
  });

  it("reports failed writes while leaving the in-memory state usable", () => {
    const notice = saveProgress(state, () => ({
      getItem: () => null,
      setItem: () => {
        throw new DOMException("No space", "QuotaExceededError");
      },
    }));
    expect(notice).toBeTruthy();
    expect(state.missions.pricing?.stage).toBe("twist");
  });
});
