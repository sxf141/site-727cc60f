// The Trip Planner — ChinaTips's itinerary drafting counter window.
// Supports 2–30 days, 4 hubs × 4 focuses OR custom city selection (1–5 of 12 cities),
// real arrival date with automatic Monday museum-closure warnings + 15-day HSR
// ticket release date, real intercity rail times/fares, Reddit r/chinatravel
// Markdown export, .txt download, shareable URL, and bilingual Survival Pack PDF.
"use client";

import { useEffect, useRef, useState } from "react";
import type { ToolSpec } from "@/lib/site-config";
import type { UiStrings } from "@/lib/ui-strings";
import {
  draftTrip,
  formatRedditSummary,
  MIN_DAYS,
  MAX_DAYS,
  ALL_CITIES,
  PLANNER_HUBS,
  PLANNER_STYLES,
  STATION_RELEASE_URL,
  type DraftResult,
} from "@/lib/trip-planner";
import { buildSurvivalPack } from "@/lib/survival-pack.mjs";
import { trackEvent, newAttemptId, holdToolJob, emitToolJob } from "@/lib/events";
import { OfflineSaveButton } from "./OfflineSaveButton";

const QUICK_DAYS = [3, 5, 10, 14, 21, 30];

export function TripPlannerTool({
  spec,
  strings: t,
  heading = true,
}: {
  spec: ToolSpec;
  strings: UiStrings;
  heading?: boolean;
}) {
  const [days, setDays] = useState("10");
  const [hub, setHub] = useState("beijing");
  const [style, setStyle] = useState("classic");
  const [startDate, setStartDate] = useState("");
  const [customCities, setCustomCities] = useState<string[]>([]);
  const [state, setState] = useState<"idle" | "working" | "success" | "error">("idle");
  const [outcome, setOutcome] = useState<DraftResult | null>(null);
  const [shareMessage, setShareMessage] = useState("");
  const [showSurvivalPack, setShowSurvivalPack] = useState(false);
  const timer = useRef<number | null>(null);
  const attemptRef = useRef("");

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  useEffect(() => {
    if (state === "idle" || state === "error") return;
    const id = window.setInterval(() => {
      const live = (document.getElementById("cvf-days") as HTMLInputElement | null)?.value ?? "";
      if (live.trim() === "") {
        setDays("");
        resetAnswer();
      }
    }, 400);
    return () => window.clearInterval(id);
  });

  function resetAnswer() {
    emitToolJob("adjust");
    if (timer.current) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
    setOutcome(null);
    setShareMessage("");
    setState("idle");
  }

  function run(
    value: string,
    form?: HTMLFormElement,
    emit = true,
    overrideHub?: string,
    overrideStyle?: string,
    overrideCities?: string[],
    overrideStart?: string,
  ) {
    if (state === "working") return;
    const live = form?.querySelector<HTMLInputElement>('[data-tool-input="days"]')?.value ?? value;
    const liveHub = overrideHub ?? hub;
    const liveStyle = overrideStyle ?? style;
    const liveCities = overrideCities ?? customCities;
    const liveStart = overrideStart ?? startDate;
    if (live !== value) setDays(live);
    if (timer.current) window.clearTimeout(timer.current);
    setOutcome(null);

    const id = emit ? newAttemptId() : "";
    attemptRef.current = id;
    if (emit) emitToolJob("run", `${live}|${liveHub}|${liveStyle}`);
    if (emit) {
      const attempt = { attempt_id: id, tool: "trip-planner" };
      trackEvent("tool_start", attempt);
      trackEvent("task_start", attempt);
    }

    setState("working");
    if (emit) trackEvent("trip_plan_started");
    timer.current = window.setTimeout(() => {
      timer.current = null;
      const result = draftTrip(live, {
        hub: liveHub,
        style: liveStyle,
        cities: liveCities.length ? liveCities : undefined,
        startDate: liveStart || undefined,
      });
      if (result.status === "error") {
        setOutcome(result);
        setState("error");
        if (emit) {
          trackEvent("trip_plan_error");
          trackEvent("task_error", { reason: "trip_plan_invalid", attempt_id: id });
          holdToolJob({ tool: "trip-planner", input: live, outcome: "failed", reason: "invalid_input", ms: 0 });
        }
        return;
      }
      timer.current = window.setTimeout(() => {
        timer.current = null;
        setOutcome(result);
        setState("success");
        if (emit) {
          trackEvent("trip_plan_success");
          trackEvent("task_complete", { attempt_id: id, outcome: "draft" });
          holdToolJob({
            tool: "trip-planner",
            input: `${live}|${liveHub}|${liveStyle}`,
            outcome: "completed",
            ms: 360,
            numbers: { days: Number(live) },
          });
        }
      }, 320);
    }, 0);
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash.match(/days=(\d+)/);
    const sharedDays = params.get("days") ?? (hash ? hash[1] : null);
    const sharedHub = params.get("hub");
    const sharedStyle = params.get("style");
    const sharedStart = params.get("start") ?? "";
    const sharedCitiesRaw = params.get("cities");
    const initialCities = sharedCitiesRaw
      ? sharedCitiesRaw
          .split(",")
          .map((c) => c.trim())
          .filter((c) => ALL_CITIES.includes(c))
          .slice(0, 5)
      : [];
    const initialDays = sharedDays && /^\d+$/.test(sharedDays) ? sharedDays : "10";
    const initialHub =
      sharedHub && PLANNER_HUBS.some((h) => h.value === sharedHub) ? sharedHub : "beijing";
    const initialStyle =
      sharedStyle && PLANNER_STYLES.some((s) => s.value === sharedStyle) ? sharedStyle : "classic";
    setDays(initialDays);
    setHub(initialHub);
    setStyle(initialStyle);
    setStartDate(sharedStart);
    setCustomCities(initialCities);
    run(initialDays, undefined, false, initialHub, initialStyle, initialCities, sharedStart);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleCustomCity(cityName: string) {
    setCustomCities((prev) => {
      if (prev.includes(cityName)) return prev.filter((c) => c !== cityName);
      if (prev.length >= 5) return prev;
      return [...prev, cityName];
    });
    resetAnswer();
  }

  const valid = /^\d+$/.test(days.trim()) && Number(days) >= MIN_DAYS && Number(days) <= MAX_DAYS;
  const draft = state === "success" && outcome?.status === "success" ? outcome : null;
  const survivalPack = draft ? buildSurvivalPack(draft.cities.map((c) => c.name)) : null;
  const rangeError = state === "error" && outcome?.status === "error" && outcome.reason === "range";

  const linkDays =
    /^\d+$/.test(days.trim()) && Number(days) >= MIN_DAYS && Number(days) <= MAX_DAYS
      ? days.trim()
      : draft
        ? String(draft.days)
        : "";
  const queryParts = linkDays
    ? [
        `days=${linkDays}`,
        customCities.length ? `cities=${encodeURIComponent(customCities.join(","))}` : "",
        !customCities.length && hub !== "beijing" ? `hub=${hub}` : "",
        !customCities.length && style !== "classic" ? `style=${style}` : "",
      ].filter(Boolean)
    : [];
  const shareUrlWithoutDate =
    queryParts.length && typeof window !== "undefined"
      ? `${window.location.origin}/trip-planner/?${queryParts.join("&")}`
      : "";
  const shareUrl = startDate && shareUrlWithoutDate
    ? `${shareUrlWithoutDate}&start=${encodeURIComponent(startDate)}`
    : shareUrlWithoutDate;

  async function copyShare(includeDate = true) {
    const url = includeDate ? shareUrl : shareUrlWithoutDate;
    if (!url) return;
    try {
      emitToolJob("download");
      await navigator.clipboard.writeText(url);
      setShareMessage(t.plannerShareCopied);
      trackEvent("trip_plan_shared");
      trackEvent("export", {
        attempt_id: attemptRef.current,
        format: "share-link",
        ...(draft ? { days: String(draft.days) } : {}),
      });
    } catch {
      setShareMessage(t.plannerShareFailed);
    }
  }

  async function copyReddit() {
    if (!draft) return;
    try {
      emitToolJob("download");
      await navigator.clipboard.writeText(formatRedditSummary(draft));
      setShareMessage("Copied Markdown summary — ready to paste into r/chinatravel.");
      trackEvent("export", { attempt_id: attemptRef.current, format: "reddit-md", days: String(draft.days) });
    } catch {
      setShareMessage(t.plannerShareFailed);
    }
  }

  function downloadDraft() {
    if (!draft) return;
    const lines: string[] = [
      `ChinaTips — ${draft.days}-day China itinerary draft`,
      ...(draft.startDate ? [`Start date: ${draft.startDate}`] : []),
      ...draft.cities.map((c) => `${c.name} — ${c.nights} nights`),
      "",
      ...draft.rows.map((r) => {
        const dPart = r.dateLabel ? ` (${r.dateLabel})` : "";
        const lPart = r.legMeta ? ` [${r.legMeta}]` : "";
        const wPart = r.mondayWarning ? " [WARNING: Monday museum closure]" : "";
        return `Day ${r.day}${dPart} — ${r.city}: ${r.text}${lPart}${wPart}`;
      }),
      "",
      "Practical booking & pacing notes:",
      ...draft.advisories.map((note) => `- ${note}`),
      "",
      "Generated at https://chinatips.app/trip-planner/",
    ];
    const blob = new Blob([lines.join("\n") + "\n"], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chinatips-itinerary-${draft.days}d.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    emitToolJob("download");
    setShareMessage(t.plannerDownloaded);
    trackEvent("export", { attempt_id: attemptRef.current, format: "txt", days: String(draft.days) });
  }

  function printPdf() {
    if (!draft || typeof window === "undefined") return;
    emitToolJob("download");
    trackEvent("export", { attempt_id: attemptRef.current, format: "pdf-print", days: String(draft.days) });
    window.print();
  }

  return (
    <section
      className="tool-card"
      id="plan"
      data-capability="trip-planner"
      data-operation="tool-spec"
      data-state={state}
      aria-label={spec.title}
    >
      {heading ? (
        <div className="tool-window-head">
          <h2>{spec.title}</h2>
        </div>
      ) : null}
      <form
        className={heading ? "no-print ss-stack" : "no-print ss-flow"}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          run(days, event.currentTarget);
        }}
      >
        <div className="tool-fields tool-fields--three">
          <div>
            <label className="field-label" htmlFor="cvf-days">
              {t.plannerDaysLabel}
            </label>
            <input
              id="cvf-days"
              type="number"
              inputMode="numeric"
              min={MIN_DAYS}
              max={MAX_DAYS}
              step={1}
              placeholder={t.plannerDaysPlaceholder}
              data-tool-input="days"
              value={days}
              aria-invalid={state === "error" ? true : undefined}
              aria-describedby={state === "error" ? "cvf-plan-output" : undefined}
              onChange={(event) => {
                setDays(event.target.value);
                resetAnswer();
              }}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="cvf-hub">
              {t.plannerHubLabel}
            </label>
            <div className="select-wrap">
              <select
                id="cvf-hub"
                value={hub}
                disabled={customCities.length > 0}
                onChange={(event) => {
                  const next = event.target.value;
                  setHub(next);
                  resetAnswer();
                }}
              >
                {PLANNER_HUBS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="cvf-style">
              {t.plannerStyleLabel}
            </label>
            <div className="select-wrap">
              <select
                id="cvf-style"
                value={style}
                disabled={customCities.length > 0}
                onChange={(event) => {
                  const next = event.target.value;
                  setStyle(next);
                  resetAnswer();
                }}
              >
                {PLANNER_STYLES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <details className="trip-options">
          <summary>
            More options{customCities.length > 0 ? `: custom cities (${customCities.length}/5)` : null}
          </summary>
          <div className="trip-options-body">
            {heading ? <span className="fine">2–30 days · 12 cities · offline ready</span> : null}
            <div>
              <label className="field-label" htmlFor="cvf-start-date">
                Start date (checks Monday museum closures &amp; 15-day 12306 rail release)
              </label>
              <input
                id="cvf-start-date"
                type="date"
                value={startDate}
                onChange={(event) => {
                  setStartDate(event.target.value);
                  resetAnswer();
                }}
              />
            </div>

            <div>
              <span className="field-label">Quick trip lengths</span>
              <div role="group" className="quick-days" aria-label="Quick trip lengths">
                {QUICK_DAYS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={days === String(preset) ? "day-pill day-pill--active" : "day-pill"}
                    onClick={() => {
                      const next = String(preset);
                      setDays(next);
                      run(next, undefined, true, hub, style, customCities, startDate);
                    }}
                  >
                    {preset} days
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="custom-city-head">
                <span className="field-label">Custom city sequence (optional — click 1 to 5 cities in order)</span>
                {customCities.length > 0 ? (
                  <button
                    type="button"
                    className="btn-quiet"
                    onClick={() => {
                      setCustomCities([]);
                      resetAnswer();
                    }}
                  >
                    Clear custom cities
                  </button>
                ) : null}
              </div>
              <div role="group" className="quick-days" aria-label="Custom cities">
                {ALL_CITIES.map((cityName) => {
                  const idx = customCities.indexOf(cityName);
                  const active = idx >= 0;
                  return (
                    <button
                      key={cityName}
                      type="button"
                      className={active ? "day-pill day-pill--active" : "day-pill"}
                      onClick={() => toggleCustomCity(cityName)}
                    >
                      {active ? `${idx + 1}. ${cityName}` : cityName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </details>

        <div className="capability-actions">
          <button
            type="submit"
            className="btn btn-primary"
            data-tool-action="draft-trip"
            data-ready={valid ? "true" : "false"}
            aria-busy={state === "working" ? true : undefined}
            disabled={state === "working"}
          >
            {state === "working" ? (
              <>
                <span className="spinner" aria-hidden="true" />
                {t.plannerWorking}
              </>
            ) : valid ? (
              t.plannerDraftButton
            ) : (
              t.plannerNotReady
            )}
          </button>
        </div>
        {!heading ? <p className="fine">{t.plannerPrivacyLine}</p> : null}
      </form>

      <div data-tool-output id="cvf-plan-output" data-state={state}>
        {state === "idle" ? <p className="tool-hint no-print">{t.plannerEmptyHint}</p> : null}
        {state === "working" ? (
          <p className="tool-progress no-print" role="status">
            <span className="spinner" aria-hidden="true" />
            {t.plannerWorking}
          </p>
        ) : null}
        {draft ? (
          <div className="answer-body planner-output printable-itinerary ss-stack">
            <div className="print-header">
              <strong>ChinaTips · Travel Itinerary Draft</strong>
              <span>chinatips.app/trip-planner/</span>
            </div>
            <h3>
              {draft.days}-day China trip draft
              {draft.startDate ? ` (from ${draft.startDate})` : ""}
            </h3>
            <p className="answer-lead">{t.plannerSequenceLabel}</p>
            <ol className="route-line">
              {draft.cities.map((city) => (
                <li key={city.name}>
                  {city.name}{" "}
                  <span className="route-nights">
                    {city.nights} {t.plannerNightsUnit}
                  </span>
                </li>
              ))}
            </ol>
            <ol className="day-grid ss-stack">
              {draft.rows.map((row) => (
                <li key={row.day} className={row.mondayWarning ? "day-row--warn" : undefined}>
                  <span className="day-cell">
                    Day {row.day}
                    {row.dateLabel ? <span className="day-date">{row.dateLabel}</span> : null}
                  </span>
                  <span className={row.travel ? "city-cell travel-day" : "city-cell"}>
                    {row.city}
                    {row.legMeta ? <span className="leg-meta">{row.legMeta}</span> : null}
                  </span>
                  <span className="text-cell">
                    {row.text}
                    {row.mondayWarning ? (
                      <span className="monday-badge"> ⚠ Monday museum closure — swap day</span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ol>
            {draft.advisories.length ? (
              <div className="advisory-box">
                <h4>{t.plannerAdvisoriesTitle}</h4>
                <ul>
                  {draft.advisories.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                  {draft.rows.some((row) => row.travelMode === "rail") ? (
                    <li><a href={STATION_RELEASE_URL}>Check your departure station’s release time on 12306</a>.</li>
                  ) : null}
                </ul>
              </div>
            ) : null}
            <div className="share-row no-print">
              <button
                type="button"
                className="btn-quiet"
                data-tool-action="toggle-survival-pack"
                onClick={() => setShowSurvivalPack((prev) => !prev)}
                disabled={!draft}
              >
                {showSurvivalPack ? "Hide bilingual taxi & dining cards" : "Include bilingual taxi & dining cards (ZH/EN)"}
              </button>
              <button
                type="button"
                className="btn-quiet"
                data-tool-action="print-pdf"
                onClick={printPdf}
                disabled={!draft}
              >
                {showSurvivalPack ? "Print / Save Survival Pack PDF" : t.plannerPrintPdf}
              </button>
              <button
                type="button"
                className="btn-quiet"
                data-tool-action="copy-reddit"
                onClick={copyReddit}
                disabled={!draft}
              >
                Copy for Reddit (r/chinatravel)
              </button>
              <OfflineSaveButton />
              <button
                type="button"
                className="btn-quiet"
                data-tool-action="download-plan"
                onClick={downloadDraft}
                disabled={!draft}
              >
                {t.plannerDownload}
              </button>
              <button type="button" className="btn-quiet" onClick={() => copyShare()} aria-describedby="share-link-scope">
                {t.plannerShareLink}
              </button>
              {startDate ? (
                <button type="button" className="btn-quiet" onClick={() => copyShare(false)} aria-describedby="share-link-scope">
                  Copy without start date
                </button>
              ) : null}
              <span className="fine" role="status">
                {shareMessage}
              </span>
            </div>
            {showSurvivalPack && survivalPack ? (
              <div className="survival-pack" id="survival-pack">
                <h4>Bilingual Offline Taxi &amp; Landmark Cards (Show to Driver)</h4>
                {survivalPack.cities.map((group) => (
                  <div key={group.name} className="survival-city">
                    <h5>{group.name}</h5>
                    <div className="bilingual-grid">
                      {group.cards.map((card) => (
                        <div className="bilingual-card" key={card.en}>
                          <div className="bilingual-zh" lang="zh-Hans">{card.zh}</div>
                          <div className="bilingual-en">{card.en}</div>
                          <div className="fine">{card.pinyin}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <h4>Essential Dining, Taxi &amp; Border Communication Cards</h4>
                <div className="bilingual-grid">
                  {survivalPack.universal.map((card) => (
                    <div className="bilingual-card" key={card.en}>
                      <span className="pseo-badge pseo-badge--transit">{card.category}</span>
                      <div className="bilingual-zh" lang="zh-Hans">{card.zh}</div>
                      <div className="bilingual-en">{card.en}</div>
                      <div className="fine">{card.pinyin}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            <p className="fine no-print" id="share-link-scope">{t.plannerPrivacyLine}</p>
            <p className="share-link no-print">
              <a href={shareUrl}>{shareUrl}</a>
            </p>
          </div>
        ) : null}
        {state === "error" ? (
          <div className="answer answer--no">
            <div className="answer-body">
              <p className="answer-note" role="alert">
                {rangeError ? t.plannerRangeError : t.plannerEmptyError}
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
