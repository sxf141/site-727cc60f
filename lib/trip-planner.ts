// Typed wrapper around the pure planner engine for the site's components.
// checks/measure-planner.mjs drives the same .mjs function on real inputs.
import {
  buildDraft,
  MIN_DAYS,
  MAX_DAYS,
  PLANNER_HUBS,
  PLANNER_STYLES,
} from "./planner-engine.mjs";

export type DraftRow = { day: number; city: string; text: string; travel?: boolean };
export type DraftCity = { name: string; nights: number; tag: string };
export type PlannerOptions = { hub?: string; style?: string };

export type DraftResult =
  | {
      status: "success";
      days: number;
      hub: string;
      style: string;
      cities: DraftCity[];
      rows: DraftRow[];
      advisories: string[];
    }
  | { status: "error"; reason: "empty" | "range" };

export function draftTrip(rawDays: string | number, options?: PlannerOptions): DraftResult {
  return buildDraft(rawDays, options) as DraftResult;
}

export { MIN_DAYS, MAX_DAYS, PLANNER_HUBS, PLANNER_STYLES };
