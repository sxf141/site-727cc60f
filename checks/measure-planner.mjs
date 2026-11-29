// Measure: the planner engine across the whole 10–30 range plus error
// paths. Every plan must sum exactly to its day count and repeat itself
// deterministically (the share link relies on that).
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
  const ok = result.status === "success"
    && rows.length === days
    && lastDay === days
    && nights === days
    && cities.length >= 2
    && cities.length <= 5;
  measure(`plan ${days}d`, ok, `${cities.length} cities ${nights} nights, rows to Day ${lastDay}`, "sum + sequence");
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
