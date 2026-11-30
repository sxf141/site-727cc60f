// Measure: the planner engine across the whole 10–30 range plus error
// paths. Every plan must sum exactly to its day count, repeat itself
// deterministically (the share link relies on that), never repeat a day's
// text verbatim, place every eve-of-travel line the day before its own
// travel row naming the real next city, and keep the slow last day on the
// final row only (QA run 569ef6b7-b1d).
import { buildDraft, MIN_DAYS, MAX_DAYS } from "../lib/planner-engine.mjs";

let failed = 0;
const measure = (name, ok, value, detail) => {
  console.log(`MEASURE {"name":"${name}","ok":${ok},"value":"${String(value).replace(/"/g, "'")}","unit":"exact","detail":"${detail}"}`);
  if (!ok) failed += 1;
};

for (let days = MIN_DAYS; days <= MAX_DAYS; days += 1) {
  const result = buildDraft(days);
  const cities = result.cities ?? [];
  const rows = result.rows ?? [];
  const lastDay = rows.length ? rows[rows.length - 1].day : 0;
  const nights = cities.reduce((sum, city) => sum + city.nights, 0);
  const sumsOk = result.status === "success"
    && rows.length === days
    && lastDay === days
    && nights === days
    && cities.length >= 2
    && cities.length <= 5;

  // No verbatim padding: every day text in the draft is distinct.
  const texts = rows.map((row) => row.text);
  const distinct = new Set(texts).size === texts.length;

  // Cross-references are live: a line naming the next leg ("early night
  // before the rail leg to Xi'an") must sit directly before that city's own
  // travel row — never on a stale slot in the middle of a stay.
  const crossRefs = rows.every((row, i) => {
    const match = row.text.match(/before the (?:rail leg|flight) to (.+)$/);
    if (!match) return true;
    const next = rows[i + 1];
    return Boolean(next && next.travel) && next.city.includes(match[1]);
  });

  // The slow last day closes the trip and only the trip.
  const finalOk = rows[rows.length - 1].text.startsWith("Slow last day")
    && rows.slice(0, -1).every((row) => !row.text.startsWith("Slow last day"));

  measure(
    `plan ${days}d`,
    sumsOk,
    `${cities.length} cities ${nights} nights, rows to Day ${lastDay}`,
    "sum + sequence",
  );
  measure(
    `plan ${days}d distinct`,
    sumsOk && distinct && crossRefs && finalOk,
    `${new Set(texts).size}/${texts.length} distinct days, cross-refs ${crossRefs ? "aligned" : "stale"}, last day ${finalOk ? "final only" : "misplaced"}`,
    "no verbatim padding + live cross-references",
  );
}

const ten = buildDraft(10);
measure("plan 10d cities", ten.status === "success" && ten.cities.some((c) => c.name === "Beijing") && ten.cities.some((c) => c.name === "Shanghai"), (ten.cities ?? []).map((c) => c.name).join(" → "), "acceptance");

const seventeen = buildDraft(17);
measure("plan 17d cities", seventeen.status === "success" && seventeen.cities.some((c) => c.name === "Xi'an"), (seventeen.cities ?? []).map((c) => c.name).join(" → "), "acceptance");

const thirty = buildDraft(30);
measure("plan 30d cities", thirty.status === "success" && thirty.cities.some((c) => c.name === "Chengdu"), (thirty.cities ?? []).map((c) => c.name).join(" → "), "acceptance");

measure("plan 9d rejected", buildDraft(9).status === "error", "error", "range floor");
measure("plan 31d rejected", buildDraft(31).status === "error", "error", "range ceiling");
measure("plan 3.5d rejected", buildDraft(3.5).status === "error", "error", "whole days");
measure("plan empty rejected", buildDraft("").status === "error", "error", "empty input");
measure("plan negative rejected", buildDraft(-4).status === "error", "error", "negative input");

const once = JSON.stringify(buildDraft(15));
const twice = JSON.stringify(buildDraft(15));
measure("plan deterministic", once === twice, "same JSON twice", "share link");

process.exitCode = failed === 0 ? 0 : 1;
