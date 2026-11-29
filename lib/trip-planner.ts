// Typed wrapper around the pure planner engine for the site's components.
// checks/measure-planner.mjs drives the same .mjs function on real inputs.
import { buildDraft, MIN_DAYS, MAX_DAYS } from "./planner-engine.mjs";

export type DraftRow = { day: number; city: string; text: string; travel?: boolean };
export type DraftCity = { name: string; nights: number; tag: string };

export type DraftResult =
  | { status: "success"; days: number; cities: DraftCity[]; rows: DraftRow[] }
  | { status: "error"; reason: "empty" | "range" };

export function draftTrip(rawDays: string | number): DraftResult {
  return buildDraft(rawDays) as DraftResult;
}

export { MIN_DAYS, MAX_DAYS };
