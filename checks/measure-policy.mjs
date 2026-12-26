// Measure: the policy engine against acceptance samples, expanded 195-passport
// coverage, and 240-hour transit route + stay-window validation.
import {
  checkVisa,
  checkTransitRoute,
  CHECKED_AT_DISPLAY,
  CHECKED_AT_ISO,
  PASSPORT_COUNTRIES,
  TRANSIT_OPEN_PORTS,
  TRANSIT_PROVINCE_ZONES,
} from "../lib/policy-engine.mjs";

const cases = [
  { id: "united-states", mode: "direct-30", honest: "not on the visa-free list" },
  { id: "germany", mode: "transit-240", exemption: "240-hour visa-free transit", days: "10 days" },
  { id: "japan", mode: "hainan", exemption: "Hainan visa-free entry", days: "30 days" },
  { id: "singapore", mode: "direct-30", exemption: "Mutual visa-exemption agreement", days: "30 days per visit" },
  { id: "canada", mode: "direct-30", exemption: "30-day unilateral visa-free entry", days: "30 days", expiry: "31 December 2028" },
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
  { id: "russia", mode: "direct-30", exemption: "30-day unilateral visa-free entry", days: "30 days", note: null, expiry: "31 December 2028" },
  { id: "united-kingdom", mode: "direct-30", exemption: "30-day unilateral visa-free entry", days: "30 days", note: "uk-passport", expiry: "31 December 2028" },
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
      (!("note" in testCase) || result.note === testCase.note) &&
      (!testCase.expiry || (result.result === "unilateral30" && result.expiry === testCase.expiry));
    detail = `exemption=${result.exemption ?? "-"} days=${result.days ?? "-"} note=${result.note ?? "-"} expiry=${result.expiry ?? "-"}`;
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

const datedOk = CHECKED_AT_DISPLAY === "22 December 2026" && CHECKED_AT_ISO === "2026-12-22";
logMeasure("policy record date", datedOk, `${CHECKED_AT_DISPLAY} / ${CHECKED_AT_ISO}`, "unified dated answer");

// P3-1: 65 open ports + West Kowloon / HZMB + 24-province compliance blocker
logMeasure(
  "65 open ports catalog",
  TRANSIT_OPEN_PORTS.length === 65 &&
    TRANSIT_OPEN_PORTS.some((p) => p.id === "WESTKOWLOON") &&
    TRANSIT_OPEN_PORTS.some((p) => p.id === "HZMB"),
  `${TRANSIT_OPEN_PORTS.length} ports (West Kowloon + HZMB included)`,
  "NIA 65-port coverage",
);

const allowedProvinces = TRANSIT_PROVINCE_ZONES.filter((z) => z.allowed).length;
const restrictedProvinces = TRANSIT_PROVINCE_ZONES.filter((z) => !z.allowed).length;
logMeasure(
  "24-province transit zone catalog",
  allowedProvinces === 24 && restrictedProvinces === 7,
  `${allowedProvinces} allowed / ${restrictedProvinces} restricted`,
  "NIA 24-province zone",
);

const tibetBlocked = checkTransitRoute({
  countryId: "united-states",
  originRegion: "united-states",
  entryPortId: "TFU",
  plannedProvince: "tibet",
  onwardRegion: "japan",
});
logMeasure(
  "transit blocks Tibet (outside 24-province zone)",
  tibetBlocked.status === "invalid" && tibetBlocked.reason === "province-outside-zone",
  `${tibetBlocked.status}:${tibetBlocked.reason}`,
  "24-province compliance",
);

const westKowloonValid = checkTransitRoute({
  countryId: "united-states",
  originRegion: "hong-kong",
  entryPortId: "WESTKOWLOON",
  exitPortId: "CAN",
  plannedProvince: "guangdong",
  onwardRegion: "thailand",
  arrivalDate: "2027-03-01",
});
logMeasure(
  "transit valid HK -> West Kowloon -> CAN -> Thailand",
  westKowloonValid.status === "valid" && westKowloonValid.window?.latestExit === "2027-03-11 23:59",
  `${westKowloonValid.status} exit=${westKowloonValid.window?.latestExit ?? "-"}`,
  "West Kowloon HSR + cross-port exit",
);

process.exitCode = failed === 0 ? 0 : 1;
