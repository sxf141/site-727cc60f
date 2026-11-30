// China visa-free policy engine — pure data + logic, no DOM, no imports.
//
// One source of truth for the Visa Checker's answers. The TS wrapper
// (lib/visa-policy.ts) feeds it the harvested dataset and the site's select
// values; checks/measure-policy.mjs drives it directly on real inputs, so
// the checked path and the shipped path cannot drift apart.
//
// Facts (lib/datasets/visa-free-countries.json, observed 2026-11-29):
// - 30-day unilateral waiver, ~50 ordinary passports (later notices name 48),
//   current notice through 31 December 2026; work/study/news still need visas.
// - 240-hour visa-free transit, 57 countries, any of 65 open ports, onward
//   ticket to a third region required; 240h = 10 days.
// - Mutual visa-exemption agreements (31 countries), 30 days per visit.
// - Hainan 30-day visa-free entry, 61 countries, island only.
// - United Kingdom: added to the 30-day unilateral waiver by a temporary
//   notice running 17 February 2026 – 31 December 2026, British citizens
//   only (gov.uk entry advice + Wikipedia "Visa policy of mainland China",
//   both re-verified 2026-11-30; QA run 569ef6b7-b1d).
// - India: on none of the exemption lists (240-hour transit, unilateral
//   30-day, Hainan) — every mode answers honestly for that passport.

export const CHECKED_AT_DISPLAY = "25 November 2026";
export const CHECKED_AT_ISO = "2026-11-25";
export const NOTICE_EXPIRY_DISPLAY = "31 December 2026";

/** Countries the select offers (lib/site-config.json toolSpecs), mapped to
 * the policy lists the dataset documents. */
const UNILATERAL_30 = new Set([
  // europe (35) — the ones the tool offers
  "germany",
  "france",
  // asia-pacific (9)
  "japan",
  "australia",
  // americas (6)
  "brazil",
  "canada",
  // temporary addition: the UK joins the unilateral-30 scheme through
  // 31 December 2026, British citizens only (facts note above).
  "united-kingdom",
  // NOT on this list: the US. Its only visa-free routes are 240-hour transit
  // and Hainan below (QA run ad10e7f1-ecc, 2026-11-29). India is on no
  // exemption list at all — transit-240 answers honestly for it.
]);

/** Passports whose unilateral-30 entry rides a temporary notice: the answer
 * carries that regime's own caveat instead of no note at all. */
const UNILATERAL_TEMPORARY_NOTE = new Map([["united-kingdom", "uk-temporary"]]);

const MUTUAL_AGREEMENTS = new Set([
  "singapore",
  "malaysia",
  "thailand",
]);

/** Hainan's 61-country list — the offers the dataset names explicitly. */
const HAINAN_61 = new Set([
  "united-states",
  "united-kingdom",
  "canada",
  "australia",
  "japan",
  "germany",
  "france",
]);

/** The 240-hour transit scheme spans 57 countries; the passports below are
 * on it. India is not — it sits on no China exemption list, so transit-240
 * answers honestly for it (QA run 569ef6b7-b1d, re-verified 2026-11-30). */
const TRANSIT_57 = new Set([
  "united-states",
  "united-kingdom",
  "germany",
  "france",
  "canada",
  "australia",
  "singapore",
  "malaysia",
  "brazil",
  "japan",
  "thailand",
]);

/**
 * Resolve one check.
 * @param {string} countryId select value, "" when the visitor picked nothing
 * @param {string} modeId "direct-30" | "transit-240" | "hainan"
 * @returns {{ status: "success" | "error", reason: string,
 *   result?: "unilateral30" | "mutual" | "transit" | "hainan" | "not-covered",
 *   exemption?: string, days?: string,
 *   note?: "transit" | "hainan" | "uk-temporary" | null }}
 */
export function checkVisa(countryId, modeId) {
  const country = String(countryId ?? "").trim();
  const mode = String(modeId ?? "").trim();

  if (!country) {
    return { status: "error", reason: "missing-country" };
  }
  if (!mode) {
    return { status: "error", reason: "missing-mode" };
  }

  const mutual = MUTUAL_AGREEMENTS.has(country);

  if (mode === "direct-30") {
    if (UNILATERAL_30.has(country)) {
      return {
        status: "success",
        reason: "covered",
        result: "unilateral30",
        exemption: "30-day unilateral visa-free entry",
        days: "30 days",
        note: UNILATERAL_TEMPORARY_NOTE.get(country) ?? null,
      };
    }
    if (mutual) {
      return { status: "success", reason: "covered", result: "mutual", exemption: "Mutual visa-exemption agreement", days: "30 days per visit", note: null };
    }
    return { status: "success", reason: "honest", result: "not-covered", exemption: "Not on the visa-free list", days: null, note: null };
  }

  if (mode === "transit-240") {
    if (TRANSIT_57.has(country)) {
      return { status: "success", reason: "covered", result: "transit", exemption: "240-hour visa-free transit", days: "10 days", note: "transit" };
    }
    return { status: "success", reason: "honest", result: "not-covered", exemption: "Not on the visa-free list", days: null, note: null };
  }

  if (mode === "hainan") {
    if (HAINAN_61.has(country)) {
      return { status: "success", reason: "covered", result: "hainan", exemption: "Hainan visa-free entry", days: "30 days", note: "hainan" };
    }
    if (mutual) {
      // Already in China visa-free under a treaty; the island permit adds nothing.
      return { status: "success", reason: "covered", result: "mutual", exemption: "Mutual visa-exemption agreement", days: "30 days per visit", note: null };
    }
    return { status: "success", reason: "honest", result: "not-covered", exemption: "Not on the visa-free list", days: null, note: null };
  }

  return { status: "error", reason: "unknown-mode" };
}
