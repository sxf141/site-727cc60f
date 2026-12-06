// The Trip Planner — the planner page's counter window, the same card
// family as the checker. One number input (the visitor's visa-free days),
// one primary action; the day-by-day draft lands in the card with a city
// sequence and a share link. Computation is in-browser (lib/planner-engine
// .mjs, driven by checks/measure-planner.mjs); the share link encodes only
// the day count.
"use client";

import { useEffect, useRef, useState } from "react";
import type { ToolSpec } from "@/lib/site-config";
import type { UiStrings } from "@/lib/ui-strings";
import { draftTrip, MIN_DAYS, MAX_DAYS, type DraftResult } from "@/lib/trip-planner";
import { trackEvent, newAttemptId, holdToolJob, emitToolJob } from "@/lib/events";

export function TripPlannerTool({
  spec,
  strings: t,
  heading = true,
}: {
  spec: ToolSpec;
  strings: UiStrings;
  /** false when the page already shows its own heading for the card. */
  heading?: boolean;
}) {
  // Opens filled with the first acceptance sample's day count; the share
  // link (?days=30 or #days=30) restores a shared plan on load.
  const [days, setDays] = useState("10");
  const [state, setState] = useState<"idle" | "working" | "success" | "error">("idle");
  const [outcome, setOutcome] = useState<DraftResult | null>(null);
  const [shareMessage, setShareMessage] = useState("");
  const timer = useRef<number | null>(null);
  const attemptRef = useRef("");

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  useEffect(() => {
    // An error on screen stays: it names the missing field (QA: the watcher
    // wiped it back to idle while the field was still empty).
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

  function run(value: string, form?: HTMLFormElement, emit = true) {
    if (state === "working") return;
    // The live field is the truth at submit (a cleared or pasted value that
    // reached the DOM without React's onChange is read here).
    const live = form?.querySelector<HTMLInputElement>('[data-tool-input="days"]')?.value ?? value;
    if (live !== value) setDays(live);
    if (timer.current) window.clearTimeout(timer.current);
    setOutcome(null);
    const id = emit ? newAttemptId() : "";
    attemptRef.current = id;
    if (emit) emitToolJob("run", live);
    if (emit) {
      const attempt = { attempt_id: id, tool: "trip-planner" };
      trackEvent("tool_start", attempt);
      trackEvent("task_start", attempt);
    }
    // Busy first, compute after a yield: the synchronous draft never painted
    // a working cue (QA orq_rim0nxu15h — the visitor could not tell the
    // request was running). The button now shows "Drafting…" with a spinner
    // and aria-busy before any result work starts.
    setState("working");
    if (emit) trackEvent("trip_plan_started");
    timer.current = window.setTimeout(() => {
      timer.current = null;
      const result = draftTrip(live);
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
          holdToolJob({ tool: "trip-planner", input: live, outcome: "completed", ms: 420, numbers: { days: Number(days) } });
        }
      }, 420);
    }, 0);
  }

  // The page opens with a real draft on screen: the visible default (10 days)
  // is computed on load so the first screen shows the result, not an empty
  // hint (QA tool-no-answer-on-arrival). A shared link's day count takes its
  // place. The automatic first draft is not a visitor action, so it emits no
  // analytics events.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash.match(/days=(\d+)/);
    const shared = params.get("days") ?? (hash ? hash[1] : null);
    const initial = shared && /^\d+$/.test(shared) ? shared : "10";
    setDays(initial);
    run(initial, undefined, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const valid = /^\d+$/.test(days.trim()) && Number(days) >= MIN_DAYS && Number(days) <= MAX_DAYS;
  const draft = state === "success" && outcome?.status === "success" ? outcome : null;
  const rangeError = state === "error" && outcome?.status === "error" && outcome.reason === "range";
  // The share link is derived from live state on every render, never stored:
  // on a shared-link load the restored days are already in the input, so the
  // link under the draft carries the full path and that day count from the
  // first paint (QA: the old stored link could read "?days=" with no days and
  // a bare-root href), and changing the days updates the link at once.
  const linkDays =
    /^\d+$/.test(days.trim()) && Number(days) >= MIN_DAYS && Number(days) <= MAX_DAYS
      ? days.trim()
      : draft
        ? String(draft.days)
        : "";
  const shareUrl =
    linkDays && typeof window !== "undefined" ? `${window.location.origin}/trip-planner/?days=${linkDays}` : "";

  async function copyShare() {
    if (!shareUrl) return;
    try {
      emitToolJob("download");
      await navigator.clipboard.writeText(shareUrl);
      setShareMessage(t.plannerShareCopied);
      trackEvent("trip_plan_shared");
      trackEvent("export", { attempt_id: attemptRef.current, format: "share-link", ...(draft ? { days: String(draft.days) } : {}) });
    } catch {
      setShareMessage(t.plannerShareFailed);
    }
  }

  // The draft leaves the tool as a real file: a plain-text itinerary the
  // visitor can keep offline. The browser builds the file from live state —
  // nothing is fetched from a server — and the export is recorded like any
  // other download.
  function downloadDraft() {
    if (!draft) return;
    const lines: string[] = [
      `${draft.days}-day China trip draft`,
      ...draft.cities.map((c) => `${c.name} — ${c.nights} nights`),
      "",
      ...draft.rows.map((r) => `Day ${r.day} — ${r.city}: ${r.text}`),
    ];
    const blob = new Blob([lines.join("\n") + "\n"], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `china-trip-draft-${draft.days}d.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    emitToolJob("download");
    setShareMessage(t.plannerDownloaded);
    trackEvent("export", { attempt_id: attemptRef.current, format: "txt", days: String(draft.days) });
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
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          run(days, event.currentTarget);
        }}
      >
        <div className="tool-fields">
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
        </div>
        <div className="capability-actions">
          <button type="submit" className="btn btn-primary" data-tool-action="draft-trip" data-ready={valid ? "true" : "false"} aria-busy={state === "working" ? true : undefined} disabled={state === "working"}>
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
        <p className="fine">{t.plannerPrivacyLine}</p>
      </form>

      <div data-tool-output id="cvf-plan-output" data-state={state}>
        {state === "idle" ? <p className="tool-hint">{t.plannerEmptyHint}</p> : null}
        {state === "working" ? (
          <p className="tool-progress" role="status">
            <span className="spinner" aria-hidden="true" />
            {t.plannerWorking}
          </p>
        ) : null}
        {draft ? (
          <div className="answer-body planner-output">
            <h3>
              {draft.days}-day China trip draft
            </h3>
            <p className="answer-lead">{t.plannerSequenceLabel}</p>
            <ol className="route-line">
              {draft.cities.map((city) => (
                <li key={city.name}>
                  {city.name} <span className="route-nights">{city.nights} {t.plannerNightsUnit}</span>
                </li>
              ))}
            </ol>
            <ol className="day-grid">
              {draft.rows.map((row) => (
                <li key={row.day}>
                  <span className="day-cell">Day {row.day}</span>
                  <span className={row.travel ? "city-cell travel-day" : "city-cell"}>{row.city}</span>
                  <span className="text-cell">{row.text}</span>
                </li>
              ))}
            </ol>
            <div className="share-row">
              <button type="button" className="btn-quiet" data-tool-action="download-plan" onClick={downloadDraft} disabled={!draft}>
                {t.plannerDownload}
              </button>
              <button type="button" className="btn-quiet" onClick={copyShare}>
                {t.plannerShareLink}
              </button>
              <span className="fine" role="status">
                {shareMessage}
              </span>
            </div>
            <p className="share-link">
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
