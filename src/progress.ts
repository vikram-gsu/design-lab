import { stages, type Language, type StageId } from "./content/types";

export interface MissionProgress {
  stage: StageId;
  checks: string[];
  completed: boolean;
}

export interface Progress {
  version: 1;
  language: Language;
  lastMission: string | null;
  missions: Record<string, MissionProgress>;
}

export interface StoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const key = "design-lab.progress.v1";

function freshProgress(): Progress {
  return { version: 1, language: "python", lastMission: null, missions: {} };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readProgress(value: unknown, missionIds: readonly string[]): Progress | null {
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.missions)) return null;
  const { language, lastMission } = value;
  if (language !== "python" && language !== "typescript") return null;
  if (
    lastMission !== null &&
    (typeof lastMission !== "string" || !missionIds.includes(lastMission))
  ) {
    return null;
  }

  const missions: Record<string, MissionProgress> = {};
  for (const [id, entry] of Object.entries(value.missions)) {
    if (!missionIds.includes(id) || !isRecord(entry)) return null;
    const stage = stages.find((candidate) => candidate.id === entry.stage)?.id;
    const checks: unknown = entry.checks;
    if (
      stage === undefined ||
      typeof entry.completed !== "boolean" ||
      !Array.isArray(checks) ||
      !checks.every(
        (check: unknown): check is string =>
          typeof check === "string" && check.length > 0,
      ) ||
      new Set(checks).size !== checks.length
    ) {
      return null;
    }
    missions[id] = { stage, checks: [...checks], completed: entry.completed };
  }
  return { version: 1, language, lastMission, missions };
}

export function loadProgress(
  storage: () => StoragePort,
  missionIds: readonly string[],
): { progress: Progress; notice: string | null } {
  let raw: string | null;
  try {
    raw = storage().getItem(key);
  } catch {
    return {
      progress: freshProgress(),
      notice:
        "Your browser blocked local progress. You can keep learning, but changes will last only in this tab.",
    };
  }
  if (raw === null) return { progress: freshProgress(), notice: null };

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return {
      progress: freshProgress(),
      notice:
        "Saved progress could not be read and has not been changed. New activity will start fresh and replace it if storage is available.",
    };
  }
  const progress = readProgress(value, missionIds);
  return progress
    ? { progress, notice: null }
    : {
        progress: freshProgress(),
        notice:
          "Saved progress uses an unsupported format and has not been changed. New activity will start fresh in this browser.",
      };
}

export function saveProgress(
  progress: Progress,
  storage: () => StoragePort,
): string | null {
  try {
    storage().setItem(key, JSON.stringify(progress));
    return null;
  } catch {
    return "Your progress could not be saved in this browser. Keep this tab open to retain your current session; storage may be full or disabled.";
  }
}
