import { getMission } from "./content";
import { stages, type Mission, type StageId } from "./content/types";

export type Route =
  | { view: "home" }
  | { view: "mission"; mission: Mission; stage: StageId }
  | { view: "not-found" };

export function parseRoute(hash: string): Route {
  if (hash === "" || hash === "#" || hash === "#/") return { view: "home" };
  const parts = hash.replace(/^#/, "").split("/");
  if (parts.length !== 4 || parts[0] !== "" || parts[1] !== "mission") {
    return { view: "not-found" };
  }
  const mission = parts[2] ? getMission(parts[2]) : undefined;
  const stage = stages.find((candidate) => candidate.id === parts[3]);
  return mission && stage
    ? { view: "mission", mission, stage: stage.id }
    : { view: "not-found" };
}

export function missionHref(id: string, stage: StageId = "problem"): string {
  return `#/mission/${encodeURIComponent(id)}/${stage}`;
}
