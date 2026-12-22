// Measure: the policy engine against acceptance samples, expanded 195-passport
// coverage, and 240-hour transit route + stay-window validation.
import {
  checkVisa,
  checkTransitRoute,
  CHECKED_AT_DISPLAY,
  CHECKED_AT_ISO,
  PASSPORT_COUNTRIES,
} from "../lib/policy-engine.mjs";

const cases = [
  { id: "united-states", mode: "direct-30", honest: "not on the visa-free list" },
  { id: "germany", mode: "transit-240", exemption: "240-hour visa-free transit", days: "10 days" },
  { id: "japan", mode: "hainan", exemption: "Hainan visa-free entry", days: "30 days" },
  { id: "singapore", mode: "direct-30", exemption: "Mutual visa-exemption agreement", days: "30 days per visit" },
  { id: "canada", mode: "direct-30", exemption: "30-day unilateral visa-free entry", days: "30 days" },
  { id: "united-kingdom", mode: "transit-240", exemption: "240-hour visa-free transit", days: "10 days" },
  { id: "brazil", mode: "direct-30", exemption: "30-day unilateral visa-free entry", days: "30 days" },
  { id: "australia", mode: "direct-30", exemption: "30-day unilateral visa-free entry", days: "30 days" },
  { id: "thailand", mode: "hainan", exemption: "Mutual visa-exemption agreement", days: "30 days per visit" },
  { id: "india", mode: "direct-30", honest: "not on the visa-free list" },
  { id: "india", mode: "transit-240", honest: "not on the visa-free list" },
  { id: "indonesia", mode: "direct-30", honest: "not on the visa-free list" },
  { id: "indonesia", mode: "transit-240", exemption: "240-hour visa-free transit", days: "10 days" },
  { id: "south-korea", mode: "direct-30", exemption: "30-day unilateral visa-free entry", days: "30 days" },
  { id: "spain", mode: "direct-30", exemption: "30-day unilateral visa-free entry", days: "30 days" },
  { id: "new-zealand", mode: "direct-30", exemption: "30-day unilateral visa-free entry", days: "30 days" },
  { id: "united-arab-emirates", mode: "direct-30", exemption: "Mutual visa-exemption agreement", days: "30 days per visit" },
  { id: "russia", mode: "direct-30", exemption: "30-day unilateral visa-free entry", days: "30 days", note: "russia-2027" },
  { id: "united-kingdom", mode: "direct-30", exemption: "30-day unilateral visa-free entry", days: "30 days", note: "uk-temporary" },
  { id: "vietnam", mode: "transit-240", exemption: "240-hour visa-free transit", days: "10 days" },
  { id: "kenya", mode: "direct-30", honest: "not on the visa-free list" },
  { id: "", mode: "direct-30", error: "missing-country" },
  { id: "germany", mode: "", error: "missing-mode" },
];

let failed = 0;
const logMeasure = (name, ok, value, detail) => {
  console.log(`MEASURE {"name":"${name}","ok":${ok},"value":"${String(value).replace(/"/g, "'")}","unit":"exact","detail":"${detail}"}`);
  if (!ok) failed += 1;
};

for (const testCase of cases) {
  const result = checkVisa(testCase.id, testCase.mode);
  let ok;
  let detail;
  if (testCase.error) {
    ok = result.status === "error";
    detail = `status=${result.status} reason=${result.reason ?? "-"}`;
  } else if (testCase.honest) {
    ok =
      result.status === "success" &&
      result.result === "not-covered" &&
      String(result.exemption ?? "").toLowerCase().includes(testCase.honest);
    detail = `result=${result.result} exemption=${result.exemption ?? "-"}`;
  } else {
    ok =
      result.status === "success" &&
      ["unilateral30", "mutual", "transit", "hainan"].includes(result.result) &&
      result.exemption === testCase.exemption &&
      result.days === testCase.days &&
      (testCase.note ? result.note === testCase.note : true);
    detail = `exemption=${result.exemption ?? "-"} days=${result.days ?? "-"} note=${result.note ?? "-"}`;
  }
  logMeasure(`policy ${testCase.id || "(empty)"} + ${testCase.mode || "(empty)"}`, ok, detail, "acceptance + global coverage");
}

// Passport coverage check
logMeasure(
  "passport catalog size",
  PASSPORT_COUNTRIES.length >= 190,
  `${PASSPORT_COUNTRIES.length} passports`,
  "global coverage",
);

// 240h transit route & window checks
const validTransit = checkTransitRoute({
  countryId: "united-states",
  originRegion: "united-states",
  entryPortId: "PVG",
  onwardRegion: "japan",
  arrivalDate: "2027-01-10",
});
logMeasure(
  "transit valid US -> PVG -> Japan + 240h window",
  validTransit.status === "valid" &&
    validTransit.window?.clockStart === "2027-01-11 00:00" &&
    validTransit.window?.latestExit === "2027-01-20 23:59",
  `${validTransit.status} exit=${validTransit.window?.latestExit ?? "-"}`,
  "240h transit validator",
);

const hkTransit = checkTransitRoute({
  countryId: "united-kingdom",
  originRegion: "united-kingdom",
  entryPortId: "CAN",
  onwardRegion: "hong-kong",
});
logMeasure(
  "transit valid UK -> CAN -> Hong Kong",
  hkTransit.status === "valid",
  hkTransit.status,
  "Hong Kong counts as third region",
);

const roundTrip = checkTransitRoute({
  countryId: "united-states",
  originRegion: "south-korea",
  entryPortId: "PVG",
  onwardRegion: "south-korea",
});
logMeasure(
  "transit rejects round trip Korea -> PVG -> Korea",
  roundTrip.status === "invalid" && roundTrip.reason === "round-trip",
  `${roundTrip.status}:${roundTrip.reason}`,
  "third-country rule",
);

const ineligibleTransit = checkTransitRoute({
  countryId: "india",
  originRegion: "india",
  entryPortId: "PVG",
  onwardRegion: "japan",
});
logMeasure(
  "transit rejects ineligible passport India",
  ineligibleTransit.status === "invalid" && ineligibleTransit.reason === "passport-not-eligible",
  `${ineligibleTransit.status}:${ineligibleTransit.reason}`,
  "57-country list",
);

const datedOk = CHECKED_AT_DISPLAY === "18 December 2026" && CHECKED_AT_ISO === "2026-12-18";
logMeasure("policy record date", datedOk, `${CHECKED_AT_DISPLAY} / ${CHECKED_AT_ISO}`, "unified dated answer");

process.exitCode = failed === 0 ? 0 : 1;
