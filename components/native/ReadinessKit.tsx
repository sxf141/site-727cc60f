// Interactive China Arrival Readiness Kit for /before-you-go/.
// 1) LocalStorage-persisted 15-item Pre-Departure Checklist with live progress.
// 2) 3-question eSIM vs. VPN Connectivity Recommender (zero ads, pure utility).
// 3) Essential China App Swap reference table.
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  READINESS_CATEGORIES,
  APP_SWAP_ROWS,
  recommendConnectivity,
} from "@/lib/readiness-engine.mjs";
import { trackEvent } from "@/lib/events";
import { OfflineSaveButton } from "./OfflineSaveButton";

const STORAGE_KEY = "chinatips.readiness.v1";

export function ReadinessKit() {
  const allItemIds = useMemo(
    () => READINESS_CATEGORIES.flatMap((cat) => cat.items.map((item) => item.id)),
    [],
  );

  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);

  // eSIM vs VPN 3-question recommender state
  const [esimReady, setEsimReady] = useState<"yes" | "no" | "unsure">("yes");
  const [wifiNeed, setWifiNeed] = useState<"phone-only" | "laptop-wifi">("phone-only");
  const [tripLength, setTripLength] = useState<"short" | "long">("short");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setChecked(parsed);
        }
      }
    } catch {
      // ignore storage access errors
    }
    setHydrated(true);
  }, []);

  function toggleItem(id: string) {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      trackEvent("readiness_toggle", { item: id, done: String(next[id]) });
      return next;
    });
  }

  function resetChecklist() {
    setChecked({});
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  const completedCount = allItemIds.filter((id) => Boolean(checked[id])).length;
  const totalCount = allItemIds.length;
  const percent = Math.round((completedCount / totalCount) * 100);

  const connectivity = useMemo(
    () => recommendConnectivity({ esimReady, wifiNeed, tripLength }),
    [esimReady, wifiNeed, tripLength],
  );

  return (
    <div className="readiness-wrap">
      {/* 1. Interactive Pre-Departure Readiness Checklist */}
      <section className="container page-section" id="readiness-checklist" aria-labelledby="checklist-title">
        <div className="tool-card">
          <div className="tool-window-head">
            <h2 id="checklist-title">Pre-departure arrival checklist</h2>
            <span className="readiness-score" role="status">
              {completedCount} / {totalCount} ready{completedCount > 0 ? ` (${percent}%)` : ""}
            </span>
          </div>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>
          <p className="fine">
            Saved privately in your browser only — no account required. Complete these 5 groups before boarding so border control, payments, maps, and trains work on day one.
          </p>

          <div className="checklist-groups">
            {READINESS_CATEGORIES.map((category) => {
              const catDone = category.items.filter((i) => Boolean(checked[i.id])).length;
              return (
                <div className="checklist-group" key={category.id}>
                  <div className="checklist-group-head">
                    <h3>{category.title}</h3>
                    <span className="fine">
                      {catDone}/{category.items.length}
                    </span>
                  </div>
                  <ul className="checklist-items">
                    {category.items.map((item) => {
                      const isDone = Boolean(checked[item.id]);
                      return (
                        <li key={item.id} className={isDone ? "check-row check-row--done" : "check-row"}>
                          <label>
                            <input
                              type="checkbox"
                              checked={isDone}
                              disabled={!hydrated}
                              onChange={() => toggleItem(item.id)}
                            />
                            <span className="check-copy">
                              <strong>{item.label}</strong>
                              <span className="fine">{item.detail}</span>
                            </span>
                          </label>
                          {item.href ? (
                            <a className="btn-quiet" href={item.href}>
                              Open tool
                            </a>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="share-row">
            <OfflineSaveButton />
            <a className="btn-quiet" href="/#check">
              Check visa-free entry
            </a>
            <a className="btn-quiet" href="/trip-planner/">
              Open 2–30 day trip planner
            </a>
            {completedCount > 0 ? (
              <button type="button" className="btn-quiet" onClick={resetChecklist}>
                Reset checklist
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {/* 2. Interactive eSIM vs. VPN 3-Question Decision Tool */}
      <section className="container page-section" id="connectivity-tool" aria-labelledby="conn-title">
        <div className="tool-card">
          <div className="tool-window-head">
            <h2 id="conn-title">eSIM vs. VPN for China: 3-question recommender</h2>
            <span className="fine">Runs in your browser · no popup ads</span>
          </div>
          <p className="fine">
            Standard Google, WhatsApp, Instagram, and Gmail connections are blocked on mainland Chinese networks. Answer three questions to see the cleanest setup for your phone.
          </p>

          <div className="tool-fields tool-fields--three">
            <div>
              <label className="field-label" htmlFor="ct-esim">
                1. Does your phone support eSIM?
              </label>
              <div className="select-wrap">
                <select
                  id="ct-esim"
                  value={esimReady}
                  onChange={(e) => setEsimReady(e.target.value as "yes" | "no" | "unsure")}
                >
                  <option value="yes">Yes (unlocked iPhone XS+ / modern Android)</option>
                  <option value="unsure">Not sure</option>
                  <option value="no">No / carrier-locked phone</option>
                </select>
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="ct-wifi">
                2. Do you need unblocked hotel Wi-Fi / laptop?
              </label>
              <div className="select-wrap">
                <select
                  id="ct-wifi"
                  value={wifiNeed}
                  onChange={(e) => setWifiNeed(e.target.value as "phone-only" | "laptop-wifi")}
                >
                  <option value="phone-only">Phone cellular data is enough</option>
                  <option value="laptop-wifi">Yes, working on laptop or heavy Wi-Fi use</option>
                </select>
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="ct-length">
                3. How long is your stay?
              </label>
              <div className="select-wrap">
                <select
                  id="ct-length"
                  value={tripLength}
                  onChange={(e) => setTripLength(e.target.value as "short" | "long")}
                >
                  <option value="short">2–14 days (short / 240h transit)</option>
                  <option value="long">15–30 days (longer visa-free stay)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="conn-result" role="region" aria-live="polite">
            <div className="conn-result-head">
              <span className="pseo-badge pseo-badge--ok">{connectivity.badge}</span>
              <h3>{connectivity.headline}</h3>
            </div>
            <p>{connectivity.summary}</p>
            <ol className="conn-steps">
              {connectivity.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="fine">
              <strong>Watch out:</strong> {connectivity.watchOut}
            </p>
          </div>

          <details className="alert-toggle">
            <summary>Compare common China-roaming eSIM options (independent reference, no popups)</summary>
            <figure className="table-fig" style={{ marginTop: "10px" }}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">Option</th>
                    <th scope="col">Firewall routing</th>
                    <th scope="col">Best for</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td data-label="Option">
                      <strong>
                        <a href="https://www.trip.com/things-to-do/detail/57042119/" rel="noopener noreferrer" target="_blank">
                          Trip.com Greater China eSIM
                        </a>
                      </strong>
                    </td>
                    <td data-label="Firewall routing">Routes via HK/SG (no VPN needed on cellular)</td>
                    <td data-label="Best for">Lowest per-day cost for 3–30 day trips, pairs with rail/hotel app</td>
                  </tr>
                  <tr>
                    <td data-label="Option">
                      <strong>
                        <a href="https://www.airalo.com/china-esim" rel="noopener noreferrer" target="_blank">
                          Airalo China / Asia eSIM
                        </a>
                      </strong>
                    </td>
                    <td data-label="Firewall routing">Routes outside firewall on cellular</td>
                    <td data-label="Best for">Easy top-ups and multi-country Asia transit (Japan/Korea/HK + China)</td>
                  </tr>
                  <tr>
                    <td data-label="Option">
                      <strong>
                        <a href="https://esim.holafly.com/esim-china/" rel="noopener noreferrer" target="_blank">
                          Holafly Unlimited China eSIM
                        </a>
                      </strong>
                    </td>
                    <td data-label="Firewall routing">Routes outside firewall on cellular</td>
                    <td data-label="Best for">Heavy map, video, and social-media users who do not want to count GB</td>
                  </tr>
                </tbody>
              </table>
            </figure>
            <p className="fine" style={{ marginTop: "8px" }}>
              Independent editorial reference — ChinaTips never runs popup or intrusive interstitial ads. Always confirm your phone is carrier-unlocked before buying an eSIM.
            </p>
          </details>
        </div>
      </section>

      {/* 3. Essential China App Swap Reference */}
      <section className="container page-section" id="china-apps" aria-labelledby="apps-title">
        <h2 id="apps-title">What works in China: essential app swap guide</h2>
        <figure className="table-fig">
          <table>
            <thead>
              <tr>
                <th scope="col">What you use at home</th>
                <th scope="col">What works in mainland China</th>
                <th scope="col">Before-you-go note</th>
              </tr>
            </thead>
            <tbody>
              {APP_SWAP_ROWS.map((row) => (
                <tr key={row.home}>
                  <td data-label="What you use at home">
                    <strong>{row.home}</strong>
                  </td>
                  <td data-label="What works in mainland China">{row.china}</td>
                  <td data-label="Before-you-go note">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      </section>
    </div>
  );
}
