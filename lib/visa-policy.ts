// Typed wrapper around the pure policy engine for the site's components.
// The dataset comes from the harvested JSON; the engine stays importable by
// node scripts (checks/measure-policy.mjs drives the exact same function).
import data from "./datasets/visa-free-countries.json";
import { checkVisa, CHECKED_AT_DISPLAY, NOTICE_EXPIRY_DISPLAY } from "./policy-engine.mjs";

export type VisaCheckResult = {
  status: "success" | "error";
  reason: string;
  result?: "unilateral30" | "mutual" | "transit" | "hainan" | "not-covered";
  exemption?: string;
  days?: string;
  note?: "transit" | "hainan" | "uk-temporary" | null;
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

// The ISO date the result stamp and answer carry (the .mjs engine owns the
// value; this re-export keeps one source of truth).
import { CHECKED_AT_ISO } from "./policy-engine.mjs";

export { CHECKED_AT_DISPLAY, CHECKED_AT_ISO, NOTICE_EXPIRY_DISPLAY };
