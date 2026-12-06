// The Visa Checker — the home page's counter window. Two selects, one
// primary action, and the answer landing as a dated stamp inside the card.
// Computation is in-browser against the policy engine (lib/policy-engine.mjs,
// driven by checks/measure-policy.mjs); nothing about the inputs leaves the
// device. The select options come from the approved ToolSpec passed down by
// the page; every word on the surface comes from lib/ui-strings.ts.
"use client";

import { useEffect, useRef, useState } from "react";
import type { ToolSpec } from "@/lib/site-config";
import type { UiStrings } from "@/lib/ui-strings";
import { formatMessage } from "@/lib/ui-strings";
import { CHECKED_AT_DISPLAY, CHECKED_AT_ISO } from "@/lib/visa-policy";
import { trackEvent, newAttemptId, holdToolJob, emitToolJob } from "@/lib/events";
import { openRoutes, truthfulEntry, type OpenRoute } from "./visa-answers";
import { Stamp } from "./Stamp";

type Covered = { kind: "covered"; exemption: string; days: string; note: "transit" | "hainan" | "uk-temporary" | null };
type NoRoute = { kind: "no-route"; countryLabel: string; alternatives: OpenRoute[] };
type Missing = { kind: "missing"; field: "country" | "mode" };
type Outcome = Covered | NoRoute | Missing | null;

export function VisaChecker({ spec, strings: t }: { spec: ToolSpec; strings: UiStrings }) {
  const countryInput = spec.inputs.find((input) => input.id === "passport-country");
  const modeInput = spec.inputs.find((input) => input.id === "entry-mode");

  // Every input opens filled with the first acceptance sample's values, so
  // the opening example runs on the first press; the visitor can change both.
  const [country, setCountry] = useState(countryInput?.options?.[0]?.value ?? "");
  const [mode, setMode] = useState(modeInput?.options?.[0]?.value ?? "direct-30");
  const [state, setState] = useState<"idle" | "working" | "success" | "error">("idle");
  const [outcome, setOutcome] = useState<Outcome>(null);
  const timer = useRef<number | null>(null);
  const attempt = useRef("");

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  // Any change to an input retires the answer on screen: the old result and
  // a pending run go together, so a cleared or changed form never shows the
  // previous answer (owner: clear → press → stale "No visa-free route").
  function resetAnswer() {
    emitToolJob("adjust");
    if (timer.current) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
    setOutcome(null);
    setState("idle");
  }

  // A field emptied outside React (a script, a form reset, autofill) is caught
  // too: while an answer or an error is on screen, a blank live value retires it.
  useEffect(() => {
    // An error on screen stays: it is the message for the empty field, not a
    // stale answer to retire (QA: the watcher wiped it back to idle).
    if (state === "idle" || state === "error") return;
    const id = window.setInterval(() => {
      const c = (document.getElementById("cvf-country") as HTMLSelectElement | null)?.value;
      const m = (document.getElementById("cvf-mode") as HTMLSelectElement | null)?.value;
      if (c === "" || m === "") {
        setCountry(c ?? "");
        setMode(m ?? "");
        resetAnswer();
      }
    }, 400);
    return () => window.clearInterval(id);
  });

  // Backspace or Delete on a select returns it to its placeholder option.
  function clearSelect(clear: (value: string) => void) {
    return (event: React.KeyboardEvent<HTMLSelectElement>) => {
      if (event.key === "Backspace" || event.key === "Delete") {
        event.preventDefault();
        clear("");
        resetAnswer();
      }
    };
  }

  const countryLabel = countryInput?.options?.find((option) => option.value === country)?.label ?? country;
  const modeLabel = modeInput?.options?.find((option) => option.value === mode)?.label ?? "";
  const ready = country !== "" && mode !== "";

  function optionLabel(inputId: string, value: string): string {
    return spec.inputs.find((input) => input.id === inputId)?.options?.find((option) => option.value === value)?.label ?? value;
  }

  function run(form?: HTMLFormElement) {
    if (state === "working") return;
    // The live DOM values are the truth at submit: a value changed without
    // React's onChange (a cleared select) is read here, so the answer always
    // matches what the visitor sees in the fields.
    const liveCountry = form?.querySelector<HTMLSelectElement>('[data-tool-input="passport-country"]')?.value ?? country;
    const liveMode = form?.querySelector<HTMLSelectElement>('[data-tool-input="entry-mode"]')?.value ?? mode;
    const live = `${liveCountry}|${liveMode}`;
    if (liveCountry !== country) setCountry(liveCountry);
    if (liveMode !== mode) setMode(liveMode);
    if (timer.current) window.clearTimeout(timer.current);
    setOutcome(null);
    const id = newAttemptId();
    attempt.current = id;
    emitToolJob("run", live);
    const attemptProps = { attempt_id: id, tool: "visa-checker" };
    trackEvent("tool_start", attemptProps);
    trackEvent("task_start", attemptProps);
    const result = truthfulEntry(liveCountry, liveMode);
    if (result.kind === "error") {
      setOutcome({ kind: "missing", field: liveCountry === "" ? "country" : "mode" });
      setState("error");
      trackEvent("visa_check_error");
      trackEvent("task_error", { reason: "visa_check_invalid", attempt_id: id });
      holdToolJob({ tool: "visa-checker", input: live, outcome: "failed", reason: "invalid_input", ms: 0 });
      return;
    }
    if (result.kind === "not-covered") {
      setOutcome({
        kind: "no-route",
        countryLabel: countryInput?.options?.find((option) => option.value === liveCountry)?.label ?? liveCountry,
        alternatives: openRoutes(liveCountry, liveMode, modeInput?.options ?? []),
      });
      setState("success");
      trackEvent("visa_check_no_route");
      trackEvent("task_complete", { attempt_id: id, outcome: "visa_required" });
      holdToolJob({ tool: "visa-checker", input: live, outcome: "completed", ms: 400 });
      return;
    }
    setState("working");
    trackEvent("visa_check_started");
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setOutcome({ kind: "covered", exemption: result.exemption, days: result.days, note: result.note });
      setState("success");
      trackEvent("visa_check_success");
      trackEvent("task_complete", { attempt_id: id, outcome: "visa_free" });
      holdToolJob({ tool: "visa-checker", input: live, outcome: "completed", ms: 400, numbers: { days: Number(result.days.match(/\d+/)?.[0]) } });
    }, 360);
  }

  const covered = state === "success" && outcome?.kind === "covered" ? outcome : null;
  const noRoute = state === "success" && outcome?.kind === "no-route" ? outcome : null;
  const daysNumber = covered ? (covered.days.match(/\d+/) ?? ["30"])[0] : "30";
  const perVisit = covered ? covered.days.includes("per visit") : false;

  // A null policy note means the record cites no entry condition — render no
  // note at all. (QA D04: the old fallback stamped every unilateral 30-day
  // answer with the mutual-agreement line.)
  const noteText =
    covered?.note === "transit"
      ? t.visaTransitCondition
      : covered?.note === "hainan"
        ? t.visaHainanCondition
        : covered?.note === "uk-temporary"
          ? t.visaUkTemporaryNote
          : "";

  return (
    <section
      className="tool-card"
      id="check"
      data-capability="visa-checker"
      data-operation="tool-spec"
      data-state={state}
      aria-label={spec.title}
    >
      <div className="tool-window-head">
        <h2>{spec.title}</h2>
      </div>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          run(event.currentTarget);
        }}
      >
        <div className="tool-fields">
          <div>
            <label className="field-label" htmlFor="cvf-country">
              {t.visaCountryLabel}
            </label>
            <div className="select-wrap">
              <select
                id="cvf-country"
                data-tool-input="passport-country"
                value={country}
                aria-invalid={state === "error" && outcome?.kind === "missing" && outcome.field === "country" ? true : undefined}
                aria-describedby={state === "error" ? "cvf-output" : undefined}
                onChange={(event) => {
                  setCountry(event.target.value);
                  resetAnswer();
                }}
                onKeyDown={clearSelect(setCountry)}
              >
                <option value="">{t.visaCountryPlaceholder}</option>
                {(countryInput?.options ?? []).map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="cvf-mode">
              {t.visaModeLabel}
            </label>
            <div className="select-wrap">
              <select
                id="cvf-mode"
                data-tool-input="entry-mode"
                value={mode}
                aria-invalid={state === "error" && outcome?.kind === "missing" && outcome.field === "mode" ? true : undefined}
                aria-describedby={state === "error" ? "cvf-output" : undefined}
                onChange={(event) => {
                  setMode(event.target.value);
                  resetAnswer();
                }}
                onKeyDown={clearSelect(setMode)}
              >
            <option value="">{t.visaModePlaceholder}</option>
                {(modeInput?.options ?? [{ value: "direct-30", label: optionLabel("entry-mode", "direct-30") }]).map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="capability-actions">
          <button
            type="submit"
            className="btn btn-primary"
            data-tool-action="check-passport"
            data-ready={ready ? "true" : "false"}
          >
            {t.visaCheckButton}
          </button>
        </div>
        <p className="fine">{t.visaPrivacyLine}</p>
      </form>

      <div data-tool-output id="cvf-output">
        {state === "idle" ? <p className="tool-hint">{t.visaEmptyHint}</p> : null}
        {state === "working" ? (
          <p className="tool-progress" role="status">
            <span className="spinner" aria-hidden="true" />
            {t.visaWorking}
          </p>
        ) : null}
        {covered ? (
          <div className="answer">
            <Stamp
              verdict={daysNumber}
              sub={perVisit ? "DAYS / VISIT" : "DAYS"}
              rim={`CHINA VISA FREE · ${CHECKED_AT_DISPLAY.toUpperCase()}`}
              label={`${covered.exemption}: maximum stay ${covered.days}, policy record checked ${CHECKED_AT_DISPLAY}`}
            />
            <div className="answer-body">
              <p className="answer-lead">
                {countryLabel} · {modeLabel}
              </p>
              <h3>{covered.exemption}</h3>
              <dl>
                <div>
                  <dt>{t.visaMaxStayLabel}</dt>
                  <dd>{covered.days}</dd>
                </div>
                <div>
                  <dt>{t.visaCheckedLabel}</dt>
                  <dd>
                    <time dateTime={CHECKED_AT_ISO}>{CHECKED_AT_DISPLAY}</time>
                  </dd>
                </div>
              </dl>
              {noteText ? <p className="answer-note">{noteText}</p> : null}
              <p className="fine">{t.visaConditions}</p>
              <p className="fine">{t.visaNotice}</p>
              <a className="btn-quiet" href={`/trip-planner/?days=${daysNumber}`}>
                {t.visaPlannerHandOff}
              </a>
            </div>
          </div>
        ) : null}
        {noRoute ? (
          <div className="answer answer--no">
            <Stamp
              tone="ink"
              verdict="VISA"
              sub="REQUIRED"
              rim={`NOT ON THE LIST · ${CHECKED_AT_DISPLAY.toUpperCase()}`}
              label={`${noRoute.countryLabel}: no visa-free route as of ${CHECKED_AT_DISPLAY}`}
            />
            <div className="answer-body">
              <h3>{t.visaNotCoveredTitle}</h3>
              <p className="answer-note">
                {formatMessage(t.visaNotCoveredBody, { country: noRoute.countryLabel, date: CHECKED_AT_DISPLAY })}
              </p>
              {noRoute.alternatives.length ? (
                <ul className="answer-routes">
                  {noRoute.alternatives.map((route) => (
                    <li key={route.label}>
                      <strong>{route.label}</strong> — {route.days}
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="fine">{t.visaNotice}</p>
            </div>
          </div>
        ) : null}
        {state === "error" ? (
          <div className="answer answer--no">
            <div className="answer-body">
              <p className="answer-note" role="alert">
                {outcome?.kind === "missing" && outcome.field === "mode" ? t.visaErrorMissingMode : t.visaErrorMissingCountry}
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
