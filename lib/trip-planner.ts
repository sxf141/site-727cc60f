// Typed wrapper around the pure planner engine for the site's components.
// checks/measure-planner.mjs drives the same .mjs function on real inputs.
import {
  buildDraft,
  formatRedditSummary,
  hsrBookingOpenDate,
  MIN_DAYS,
  MAX_DAYS,
  ALL_CITIES,
  HSR_CORRIDORS,
  PLANNER_HUBS,
  PLANNER_STYLES,
} from "./planner-engine.mjs";

export type DraftRow = {
  day: number;
  city: string;
  text: string;
  travel?: boolean;
  travelMode?: "rail" | "flight";
  legMeta?: string;
  dateLabel?: string;
  mondayWarning?: boolean;
};

export const STATION_RELEASE_URL = "https://www.12306.cn/index/view/infos/sale_time.html";

export type DraftCity = { name: string; nights: number; tag: string };

export type PlannerOptions = {
  hub?: string;
  style?: string;
  cities?: string[];
  startDate?: string;
};

export type DraftResult =
  | {
      status: "success";
      days: number;
      hub: string;
      style: string;
      customCities: string[];
      startDate: string;
      cities: DraftCity[];
      rows: DraftRow[];
      advisories: string[];
      mondayAlerts: string[];
    }
  | { status: "error"; reason: "empty" | "range" };

export function draftTrip(rawDays: string | number, options?: PlannerOptions): DraftResult {
  return buildDraft(rawDays, options) as DraftResult;
}

export {
  MIN_DAYS,
  MAX_DAYS,
  ALL_CITIES,
  HSR_CORRIDORS,
  PLANNER_HUBS,
  PLANNER_STYLES,
  formatRedditSummary,
  hsrBookingOpenDate,
};
