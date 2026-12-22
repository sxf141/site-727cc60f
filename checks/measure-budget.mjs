// Measure: China trip budget estimator math & bounds.
import { estimateBudget } from "../lib/budget-engine.mjs";

let failed = 0;
const measure = (name, ok, value, detail) => {
  console.log(`MEASURE {"name":"${name}","ok":${ok},"value":"${String(value).replace(/"/g, "'")}","unit":"exact","detail":"${detail}"}`);
  if (!ok) failed += 1;
};

const mid10 = estimateBudget({ days: 10, tier: "midrange", travelers: 2, hsrLegs: 2 });
measure(
  "budget 10d midrange 2 travelers",
  mid10.totalCny > 0 && mid10.totalUsd > 0 && mid10.totalEur > 0 && mid10.breakdown.length === 6,
  `¥${mid10.totalCny} / $${mid10.totalUsd} / €${mid10.totalEur}`,
  "estimator",
);

const budget5 = estimateBudget({ days: 5, tier: "budget", travelers: 1, hsrLegs: 1 });
const comfort5 = estimateBudget({ days: 5, tier: "comfort", travelers: 1, hsrLegs: 1 });
measure(
  "budget tier ordering (budget < comfort)",
  budget5.totalCny < comfort5.totalCny,
  `¥${budget5.totalCny} < ¥${comfort5.totalCny}`,
  "monotonicity",
);

process.exitCode = failed === 0 ? 0 : 1;
