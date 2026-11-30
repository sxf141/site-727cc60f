// Measure: the policy engine against every acceptance sample plus unseen
// inputs, recomputing the answers independently of the UI. Run on the
// deployed copy by verify_live; exits non-zero when any answer drifts.
import { checkVisa, CHECKED_AT_DISPLAY, CHECKED_AT_ISO } from "../lib/policy-engine.mjs";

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
  { id: "united-kingdom", mode: "direct-30", exemption: "30-day unilateral visa-free entry", days: "30 days", note: "uk-temporary" },
  { id: "", mode: "direct-30", error: "missing-country" },
  { id: "germany", mode: "", error: "missing-mode" },
];

let failed = 0;
for (const testCase of cases) {
  const result = checkVisa(testCase.id, testCase.mode);
  let ok;
  let detail;
  if (testCase.error) {
    ok = result.status === "error";
    detail = `status=${result.status} reason=${result.reason ?? "-"}`;
  } else if (testCase.honest) {
    ok = result.status === "success"
      && result.result === "not-covered"
      && String(result.exemption ?? "").toLowerCase().includes(testCase.honest);
    detail = `result=${result.result} exemption=${result.exemption ?? "-"}`;
  } else {
    ok = result.status === "success"
      && ["unilateral30", "mutual", "transit", "hainan"].includes(result.result)
      && result.exemption === testCase.exemption
      && result.days === testCase.days
      && (testCase.note ? result.note === testCase.note : true);
    detail = `exemption=${result.exemption ?? "-"} days=${result.days ?? "-"} note=${result.note ?? "-"}`;
  }
  console.log(`MEASURE {"name":"policy ${testCase.id || "(empty)"} + ${testCase.mode || "(empty)"}","ok":${ok},"value":"${detail.replace(/"/g, "'")}","unit":"exact","detail":"acceptance + unseen inputs"}`);
  if (!ok) failed += 1;
}

const datedOk = CHECKED_AT_DISPLAY === "25 November 2026" && CHECKED_AT_ISO === "2026-11-25";
console.log(`MEASURE {"name":"policy record date","ok":${datedOk},"value":"${CHECKED_AT_DISPLAY} / ${CHECKED_AT_ISO}","unit":"exact","detail":"the dated answer"}`);
if (!datedOk) failed += 1;

process.exitCode = failed === 0 ? 0 : 1;
