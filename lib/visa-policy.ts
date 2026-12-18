// Typed wrapper around the pure policy engine for the site's components.
// checks/measure-policy.mjs drives the exact same .mjs functions in Node.
import data from "./datasets/visa-free-countries.json";
import {
  checkVisa,
  checkTransitRoute,
  CHECKED_AT_DISPLAY,
  CHECKED_AT_ISO,
  NOTICE_EXPIRY_DISPLAY,
  UK_EXPIRY_DISPLAY,
  RUSSIA_EXPIRY_DISPLAY,
  PASSPORT_COUNTRIES,
  TRANSIT_REGIONS,
  TRANSIT_OPEN_PORTS,
} from "./policy-engine.mjs";

export type PolicyNote = "transit" | "hainan" | "uk-temporary" | "russia-2027" | "mutual" | null;

export type VisaCheckResult = {
  status: "success" | "error";
  reason: string;
  result?: "unilateral30" | "mutual" | "transit" | "hainan" | "not-covered";
  exemption?: string;
  days?: string | null;
  note?: PolicyNote;
  expiry?: string;
};

export type TransitPort = {
  id: string;
  label: string;
  city: string;
  province: string;
};

export type TransitWindow = {
  arrivalDate: string;
  clockStart: string;
  latestExit: string;
};

export type TransitRouteResult = {
  status: "valid" | "invalid" | "incomplete" | "error";
  reason: string;
  port?: TransitPort | null;
  window?: TransitWindow | null;
  summary?: string;
};

export type PolicyDataset = {
  collection: string;
  observedAt: string;
  recordCount: number;
  records: { name: string; fields: Record<string, string>; sourceUrl: string }[];
};

export const policyData = data as unknown as PolicyDataset;

export function checkVisaEntry(countryId: string, modeId: string): VisaCheckResult {
  return checkVisa(countryId, modeId) as VisaCheckResult;
}

export function validateTransitRoute(input: {
  countryId: string;
  originRegion: string;
  entryPortId: string;
  onwardRegion: string;
  arrivalDate?: string;
}): TransitRouteResult {
  return checkTransitRoute({ ...input, arrivalDate: input.arrivalDate ?? "" }) as TransitRouteResult;
}

export {
  CHECKED_AT_DISPLAY,
  CHECKED_AT_ISO,
  NOTICE_EXPIRY_DISPLAY,
  UK_EXPIRY_DISPLAY,
  RUSSIA_EXPIRY_DISPLAY,
  PASSPORT_COUNTRIES,
  TRANSIT_REGIONS,
  TRANSIT_OPEN_PORTS,
};
