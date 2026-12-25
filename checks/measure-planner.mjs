// Measure: the planner engine across the entire 2–30 day range plus all
// hub × style combinations and error paths. Every plan must sum exactly to its
// day count, repeat deterministically, never repeat a day's text verbatim,
// place every eve-of-travel line immediately before its own travel row, and
// keep "Slow last day" on the final row only.
import {
  buildDraft,
  formatRedditSummary,
  hsrBookingOpenDate,
  MIN_DAYS,
  MAX_DAYS,
  PLANNER_HUBS,
  PLANNER_STYLES,
} from "../lib/planner-engine.mjs";

let failed = 0;
const measure = (name, ok, value, detail) => {
  console.log(`MEASURE {"name":"${name}","ok":${ok},"value":"${String(value).replace(/"/g, "'")}","unit":"exact","detail":"${detail}"}`);
  if (!ok) failed += 1;
};

function verifyDraft(result, days) {
  const cities = result.cities ?? [];
  const rows = result.rows ?? [];
  const lastDay = rows.length ? rows[rows.length - 1].day : 0;
  const nights = cities.reduce((sum, city) => sum + city.nights, 0);
  const sumsOk =
    result.status === "success" &&
    rows.length === days &&
    lastDay === days &&
    nights === days &&
    cities.length >= 1 &&
    cities.length <= 5;

  const texts = rows.map((row) => row.text);
  const distinct = new Set(texts).size === texts.length;

  const crossRefs = rows.every((row, i) => {
    const match = row.text.match(/before the (?:rail leg|flight) to (.+)$/);
    if (!match) return true;
    const next = rows[i + 1];
    return Boolean(next && next.travel) && next.city.includes(match[1]);
  });

  const finalOk =
    rows.length > 0 &&
    rows[rows.length - 1].text.startsWith("Slow last day") &&
    rows.slice(0, -1).every((row) => !row.text.startsWith("Slow last day"));

  return { sumsOk, distinct, crossRefs, finalOk, cities, nights, lastDay, texts };
}

for (let days = MIN_DAYS; days <= MAX_DAYS; days += 1) {
  const result = buildDraft(days);
  const v = verifyDraft(result, days);
  measure(
    `plan ${days}d`,
    v.sumsOk,
    `${v.cities.length} cities ${v.nights} nights, rows to Day ${v.lastDay}`,
    "sum + sequence",
  );
  measure(
    `plan ${days}d invariants`,
    v.sumsOk && v.distinct && v.crossRefs && v.finalOk,
    `${new Set(v.texts).size}/${v.texts.length} distinct, cross-refs ${v.crossRefs ? "aligned" : "stale"}, last day ${v.finalOk ? "final only" : "misplaced"}`,
    "no repeats + aligned cross-refs",
  );
}

// Matrix verification across all hubs & styles at representative lengths
for (const hub of PLANNER_HUBS) {
  for (const style of PLANNER_STYLES) {
    for (const days of [3, 7, 14, 25]) {
      const result = buildDraft(days, { hub: hub.value, style: style.value });
      const v = verifyDraft(result, days);
      const ok = v.sumsOk && v.distinct && v.crossRefs && v.finalOk && (result.advisories?.length ?? 0) > 0;
      if (!ok) {
        measure(
          `matrix ${hub.value}/${style.value}/${days}d`,
          false,
          `sums=${v.sumsOk} distinct=${v.distinct} crossRefs=${v.crossRefs} final=${v.finalOk}`,
          "hub x style matrix",
        );
      }
    }
  }
}
measure("hub x style matrix (64 combos)", failed === 0, "4 hubs x 4 styles x 4 lengths", "all invariants");

const ten = buildDraft(10);
measure(
  "plan 10d cities",
  ten.status === "success" && ten.cities.some((c) => c.name === "Beijing") && ten.cities.some((c) => c.name === "Shanghai"),
  (ten.cities ?? []).map((c) => c.name).join(" → "),
  "acceptance",
);

const seventeen = buildDraft(17);
measure(
  "plan 17d cities",
  seventeen.status === "success" && seventeen.cities.some((c) => c.name === "Xi'an"),
  (seventeen.cities ?? []).map((c) => c.name).join(" → "),
  "acceptance",
);

const thirty = buildDraft(30);
measure(
  "plan 30d cities",
  thirty.status === "success" && thirty.cities.some((c) => c.name === "Chengdu"),
  (thirty.cities ?? []).map((c) => c.name).join(" → "),
  "acceptance",
);

measure("plan 1d rejected", buildDraft(1).status === "error", "error", "range floor");
measure("plan 31d rejected", buildDraft(31).status === "error", "error", "range ceiling");
measure("plan 3.5d rejected", buildDraft(3.5).status === "error", "error", "whole days");
measure("plan empty rejected", buildDraft("").status === "error", "error", "empty input");
measure("plan negative rejected", buildDraft(-4).status === "error", "error", "negative input");

const once = JSON.stringify(buildDraft(15, { hub: "shanghai", style: "modern" }));
const twice = JSON.stringify(buildDraft(15, { hub: "shanghai", style: "modern" }));
measure("plan deterministic", once === twice, "same JSON twice", "share link");

// P3-2: Custom cities + Monday museum closure detection + 15-day HSR release + Reddit export
const custom = buildDraft(12, {
  cities: ["Beijing", "Zhangjiajie", "Chongqing"],
  startDate: "2027-04-12", // 2027-04-12 is a Monday!
});
measure(
  "custom 3-city route + Monday Forbidden City warning",
  custom.status === "success" &&
    custom.cities.map((c) => c.name).join(",") === "Beijing,Zhangjiajie,Chongqing" &&
    custom.rows[0].mondayWarning === true &&
    custom.mondayAlerts.length >= 1,
  `${custom.cities?.map((c) => c.name).join(" → ")} · mondayAlerts=${custom.mondayAlerts?.length ?? 0}`,
  "custom cities + Monday closure detector",
);

const openDate = hsrBookingOpenDate("2027-05-01");
measure("15-day 12306 rail release date", openDate === "2027-04-17", openDate, "HSR calculator");

const janRelease = hsrBookingOpenDate("2027-01-05");
measure("12306 inclusive window across New Year", janRelease === "2026-12-22", janRelease, "HSR calculator");
measure("invalid travel date is rejected", hsrBookingOpenDate("2027-02-30") === null, "invalid date", "HSR calculator");
const datedRail = buildDraft(10, { cities: ["Beijing", "Shanghai"], startDate: "2027-01-05" });
const railNotes = (draft) => draft.advisories.filter((note) => note.startsWith("12306 rail booking alert:"));
const notes = railNotes(datedRail);
measure("rail reminder uses departure leg, not trip start", notes.length === 1 && /Day 6.*2027-01-10.*2026-12-27/.test(notes[0]), notes.join("; "), "dated planner");
const datedFlight = buildDraft(6, { cities: ["Yunnan (Dali)", "Beijing"], startDate: "2027-01-05" });
measure("flight-only route has no rail advisory", datedFlight.rows.some((row) => row.travelMode === "flight") && !datedFlight.advisories.some((note) => note.includes("12306")), datedFlight.advisories.join("; "), "dated planner");
const mixedLegs = buildDraft(12, { cities: ["Beijing", "Shanghai", "Hangzhou"], startDate: "2027-01-05" });
const multiple = railNotes(mixedLegs);
measure("two rail legs get distinct date reminders", multiple.length === 2 && /2027-01-10.*2026-12-27/.test(multiple[0]) && /2027-01-14.*2026-12-31/.test(multiple[1]), multiple.join("; "), "dated planner");

const redditMd = formatRedditSummary(custom);
measure(
  "Reddit Markdown summary export",
  redditMd.includes("r/chinatravel") || (redditMd.includes("Beijing") && redditMd.includes("chinatips.app")),
  `${redditMd.length} chars`,
  "community export",
);

process.exitCode = failed === 0 ? 0 : 1;
