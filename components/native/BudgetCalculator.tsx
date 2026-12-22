// Interactive China Trip Budget & Payment Fee Estimator (/budget/).
"use client";

import { useMemo, useState } from "react";
import { BUDGET_TIERS, estimateBudget } from "@/lib/budget-engine.mjs";

export function BudgetCalculator() {
  const [days, setDays] = useState(10);
  const [tier, setTier] = useState<"budget" | "midrange" | "comfort">("midrange");
  const [travelers, setTravelers] = useState(2);
  const [hsrLegs, setHsrLegs] = useState(2);

  const result = useMemo(
    () => estimateBudget({ days, tier, travelers, hsrLegs }),
    [days, tier, travelers, hsrLegs],
  );

  return (
    <section className="container page-section" id="budget-estimator" aria-labelledby="budget-calc-title">
      <div className="tool-card">
        <div className="tool-window-head">
          <h2 id="budget-calc-title">China trip cost &amp; payment fee estimator</h2>
          <span className="fine">Ground costs in CNY · USD · EUR</span>
        </div>

        <div className="tool-fields tool-fields--two">
          <div>
            <label className="field-label" htmlFor="ct-budget-days">
              Trip length (2–30 days)
            </label>
            <input
              id="ct-budget-days"
              type="number"
              min={2}
              max={30}
              value={days}
              onChange={(e) => setDays(Number(e.target.value) || 2)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="ct-budget-tier">
              Travel style
            </label>
            <div className="select-wrap">
              <select
                id="ct-budget-tier"
                value={tier}
                onChange={(e) => setTier(e.target.value as "budget" | "midrange" | "comfort")}
              >
                {Object.entries(BUDGET_TIERS).map(([key, info]) => (
                  <option key={key} value={key}>
                    {info.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="ct-budget-travelers">
              Travelers (1–6)
            </label>
            <input
              id="ct-budget-travelers"
              type="number"
              min={1}
              max={6}
              value={travelers}
              onChange={(e) => setTravelers(Number(e.target.value) || 1)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="ct-budget-legs">
              Intercity high-speed rail legs (0–6)
            </label>
            <input
              id="ct-budget-legs"
              type="number"
              min={0}
              max={6}
              value={hsrLegs}
              onChange={(e) => setHsrLegs(Number(e.target.value) || 0)}
            />
          </div>
        </div>

        <div className="conn-result" role="region" aria-live="polite">
          <div className="conn-result-head">
            <span className="pseo-badge pseo-badge--ok">ESTIMATED TOTAL</span>
            <h3>
              ¥{result.totalCny.toLocaleString()} · ~${result.totalUsd.toLocaleString()} USD · ~€{result.totalEur.toLocaleString()} EUR
            </h3>
          </div>
          <p>
            About <strong>¥{result.perPersonCny.toLocaleString()} (~${result.perPersonUsd}) per person</strong> overall, or{" "}
            <strong>¥{result.perDayCny.toLocaleString()} (~${result.perDayUsd}) per day</strong> for the group (excluding international flights).
          </p>

          <figure className="table-fig">
            <table>
              <thead>
                <tr>
                  <th scope="col">Category</th>
                  <th scope="col">CNY (¥)</th>
                  <th scope="col">Approx. USD</th>
                </tr>
              </thead>
              <tbody>
                {result.breakdown.map((row) => (
                  <tr key={row.label}>
                    <td data-label="Category">{row.label}</td>
                    <td data-label="CNY (¥)">¥{row.cny.toLocaleString()}</td>
                    <td data-label="Approx. USD">${Math.round(row.cny / 7.2).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>

          <p className="fine">
            <strong>Alipay / WeChat Pay 3% fee tip:</strong> Single merchant payments at or under ¥200 (~$28) waive the 3% international card fee — so most meals, coffees, subways, and Didi rides cost 0% extra. Paying hotels and rail directly on an international booking card (or zero-FX card) can save roughly <strong>¥{result.estimatedCardFeeCny.toLocaleString()} (~${Math.round(result.estimatedCardFeeCny / 7.2)})</strong> in wallet surcharges.
          </p>
        </div>
      </div>
    </section>
  );
}
