import { pricing } from "./pricing";
import { importer } from "./importer";
import { lifecycle } from "./lifecycle";
import { notifications } from "./notifications";
import { history } from "./history";
import { reports } from "./reports";
import type { Mission } from "./types";

export const missions: readonly Mission[] = [
  pricing,
  importer,
  lifecycle,
  notifications,
  history,
  reports,
];

export function getMission(id: string): Mission | undefined {
  return missions.find((mission) => mission.id === id);
}
