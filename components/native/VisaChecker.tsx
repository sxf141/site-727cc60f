// The Visa Checker — ChinaTips's counter window.
// Supports 190+ ordinary passports with instant filtering, 3 entry modes,
// and an integrated 240-hour transit route (A → China Port → C) & stay-window
// validator. Computation runs 100% in-browser against lib/policy-engine.mjs.
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ToolSpec } from "@/lib/site-config";
import type { UiStrings } from "@/lib/ui-strings";
import { formatMessage } from "@/lib/ui-strings";
import {
  CHECKED_AT_DISPLAY,
  CHECKED_AT_ISO,
  PASSPORT_COUNTRIES,
  TRANSIT_NIA_SOURCE,
  TRANSIT_OPEN_PORTS,
  TRANSIT_PROVINCE_ZONES,
  TRANSIT_REGIONS,
  validateTransitRoute,
  type PolicyNote,
  type TransitRouteResult,
} from "@/lib/visa-policy";
import { trackEvent, newAttemptId, holdToolJob, emitToolJob } from "@/lib/events";
import { openRoutes, truthfulEntry, type OpenRoute } from "./visa-answers";
import { Stamp } from "./Stamp";
import { PolicyAlertForm } from "./PolicyAlertForm";

type Covered = {
  kind: "covered";
  exemption: string;
  days: string;
  note: PolicyNote;
  expiry?: string;
  transitCheck?: TransitRouteResult | null;
};
type NoRoute = { kind: "no-route"; countryLabel: string; alternatives: OpenRoute[] };
type Missing = { kind: "missing"; field: "country" | "mode" };
type Outcome = Covered | NoRoute | Missing | null;

const PORT_TO_HUB: Record<string, string> = {
  PEK: "beijing",
  PKX: "beijing",
  PVG: "shanghai",
  SHA: "shanghai",
  HGH: "shanghai",
  NKG: "shanghai",
  CAN: "guangzhou",
  SZX: "guangzhou",
  SHEKOU: "guangzhou",
  TFU: "chengdu",
  CKG: "chengdu",
};

export function VisaChecker({
  spec,
  strings: t,
  headingAfterForm = false,
  initialCountry,
  initialMode,
  initialPortId,
}: {
  spec: ToolSpec;
  strings: UiStrings;
  headingAfterForm?: boolean;
  initialCountry?: string;
  initialMode?: string;
  initialPortId?: string;
}) {
  const modeInput = spec.inputs.find((input) => input.id === "entry-mode");
  const modeOptions = useMemo(
    () =>
      modeInput?.options?.length
        ? modeInput.options
        : [
            { value: "direct-30", label: "Direct entry (30-day waiver)" },
            { value: "transit-240", label: "240-hour visa-free transit" },
            { value: "hainan", label: "Hainan visa-free entry" },
          ],
    [modeInput],
  );

  const [countryQuery, setCountryQuery] = useState("");
  const [country, setCountry] = useState(initialCountry || "united-states");
  const [mode, setMode] = useState(initialMode || modeOptions[0]?.value || "direct-30");

  // 240-hour transit route validator fields (revealed when mode === "transit-240")
  const [originRegion, setOriginRegion] = useState("");
  const [entryPortId, setEntryPortId] = useState(initialPortId || "");
  const [exitPortId, setExitPortId] = useState("");
  const [plannedProvince, setPlannedProvince] = useState("");
  const [plannedCity, setPlannedCity] = useState("");
  const [onwardRegion, setOnwardRegion] = useState("");
  const [arrivalDate, setArrivalDate] = useState("");

  const [state, setState] = useState<"idle" | "working" | "success" | "error">("idle");
  const [outcome, setOutcome] = useState<Outcome>(null);
  // Defer rendering the 400+ select <option> tags until client hydration so SSR
  // HTML stays lean and avoids near-duplicate markup bloat across pSEO pages.
  const [hydrated, setHydrated] = useState(false);
  const timer = useRef<number | null>(null);
  const attempt = useRef("");

  useEffect(() => {
    setHydrated(true);
  }, []);

  const filteredPassports = useMemo(() => {
    if (!hydrated) {
      const selected = PASSPORT_COUNTRIES.find((item) => item.value === country);
      return selected ? [selected] : [];
    }
    const q = countryQuery.trim().toLowerCase();
    if (!q) return PASSPORT_COUNTRIES;
    return PASSPORT_COUNTRIES.filter(
      (item) => item.label.toLowerCase().includes(q) || item.value.includes(q),
    );
  }, [countryQuery, hydrated, country]);

  const visibleOriginRegions = useMemo(() => {
    if (hydrated) return TRANSIT_REGIONS;
    const selected = TRANSIT_REGIONS.find((r) => r.value === originRegion);
    return selected ? [selected] : [];
  }, [hydrated, originRegion]);

  const visibleOnwardRegions = useMemo(() => {
    if (hydrated) return TRANSIT_REGIONS;
    const selected = TRANSIT_REGIONS.find((r) => r.value === onwardRegion);
    return selected ? [selected] : [];
  }, [hydrated, onwardRegion]);

  const visibleEntryPorts = useMemo(() => {
    if (hydrated) return TRANSIT_OPEN_PORTS;
    const selected = TRANSIT_OPEN_PORTS.find((p) => p.id === entryPortId);
    return selected ? [selected] : [];
  }, [hydrated, entryPortId]);

  const visibleExitPorts = useMemo(() => {
    if (hydrated) return TRANSIT_OPEN_PORTS;
    const selected = TRANSIT_OPEN_PORTS.find((p) => p.id === exitPortId);
    return selected ? [selected] : [];
  }, [hydrated, exitPortId]);

  const selectedProvince = TRANSIT_PROVINCE_ZONES.find((zone) => zone.value === plannedProvince);
  const stayCities = selectedProvince && "cities" in selectedProvince ? selectedProvince.cities : null;

  const visibleProvinces = useMemo(() => {
    if (hydrated) return TRANSIT_PROVINCE_ZONES;
    const selected = TRANSIT_PROVINCE_ZONES.find((z) => z.value === plannedProvince);
    return selected ? [selected] : [];
  }, [hydrated, plannedProvince]);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  function resetAnswer() {
    emitToolJob("adjust");
    if (timer.current) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
    setOutcome(null);
    setState("idle");
  }

  useEffect(() => {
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

  function clearSelect(clear: (value: string) => void) {
    return (event: React.KeyboardEvent<HTMLSelectElement>) => {
      if (event.key === "Backspace" || event.key === "Delete") {
        event.preventDefault();
        clear("");
        resetAnswer();
      }
    };
  }

  const countryLabel =
    PASSPORT_COUNTRIES.find((option) => option.value === country)?.label ?? country;
  const modeLabel = modeOptions.find((option) => option.value === mode)?.label ?? "";
  const ready = country !== "" && mode !== "";

  function run(form?: HTMLFormElement, overrideMode?: string) {
    if (state === "working") return;
    const liveCountry =
      form?.querySelector<HTMLSelectElement>('[data-tool-input="passport-country"]')?.value ?? country;
    const liveMode =
      overrideMode ??
      form?.querySelector<HTMLSelectElement>('[data-tool-input="entry-mode"]')?.value ??
      mode;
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
        countryLabel:
          PASSPORT_COUNTRIES.find((option) => option.value === liveCountry)?.label ?? liveCountry,
        alternatives: openRoutes(liveCountry, liveMode, modeOptions),
      });
      setState("success");
      trackEvent("visa_check_no_route");
      trackEvent("task_complete", { attempt_id: id, outcome: "visa_required" });
      holdToolJob({ tool: "visa-checker", input: live, outcome: "completed", ms: 300 });
      return;
    }

    const transitCheck =
      liveMode === "transit-240" && (originRegion || onwardRegion || arrivalDate || plannedProvince || exitPortId)
        ? validateTransitRoute({
            countryId: liveCountry,
            originRegion,
            entryPortId,
            exitPortId,
            plannedProvince,
            plannedCity,
            onwardRegion,
            arrivalDate,
          })
        : null;

    setState("working");
    trackEvent("visa_check_started");
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setOutcome({
        kind: "covered",
        exemption: result.exemption,
        days: result.days,
        note: result.note,
        expiry: result.expiry,
        transitCheck,
      });
      setState("success");
      trackEvent("visa_check_success");
      trackEvent("task_complete", {
        attempt_id: id,
        outcome: transitCheck?.status === "invalid" ? "transit_route_invalid" : "visa_free",
      });
      holdToolJob({
        tool: "visa-checker",
        input: live,
        outcome: "completed",
        ms: 360,
        numbers: { days: Number(result.days.match(/\d+/)?.[0]) },
      });
    }, 320);
  }

  const covered = state === "success" && outcome?.kind === "covered" ? outcome : null;
  const noRoute = state === "success" && outcome?.kind === "no-route" ? outcome : null;
  const transitReason = covered?.transitCheck?.reason;
  const transitInvalid = covered?.transitCheck?.status === "invalid";
  const transitIncomplete = covered?.transitCheck?.status === "incomplete";
  const transitInvalidTitle = transitReason === "province-outside-zone" || transitReason === "city-outside-zone"
    ? "Planned stay outside the permitted area"
    : transitReason === "entry-port-not-listed" ? "Entry port not on the 240-hour list" : t.transitRoundTripTitle;
  const daysNumber = covered ? (covered.days.match(/\d+/) ?? ["30"])[0] : "30";
  const perVisit = covered ? covered.days.includes("per visit") : false;

  const noteText =
    covered?.note === "transit"
      ? t.visaTransitCondition
      : covered?.note === "hainan"
        ? t.visaHainanCondition
        : covered?.note === "uk-passport"
          ? t.visaUkPassportNote
          : covered?.note === "mutual"
            ? t.visaMutualNote
            : "";

  const plannerHub = mode === "transit-240" && entryPortId && PORT_TO_HUB[entryPortId]
    ? `&hub=${PORT_TO_HUB[entryPortId]}`
    : "";

  const originLabel = TRANSIT_REGIONS.find((r) => r.value === originRegion)?.label.replace(/\s*\(.*\)$/, "") ?? "";
  const onwardLabel = TRANSIT_REGIONS.find((r) => r.value === onwardRegion)?.label.replace(/\s*\(.*\)$/, "") ?? "";

  const heading = (
      <div className="tool-window-head">
        <h2>{spec.title}</h2>
        <span className="fine">{PASSPORT_COUNTRIES.length} passports · checked {CHECKED_AT_DISPLAY}</span>
      </div>
  );

  return (
    <section
      className="tool-card"
      id="check"
      data-capability="visa-checker"
      data-operation="tool-spec"
      data-state={state}
      aria-label={spec.title}
    >
      {!headingAfterForm && heading}
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          run(event.currentTarget);
        }}
      >
        <div className="tool-fields tool-fields--two">
          <div>
            <label className="field-label" htmlFor="cvf-country">
              {t.visaCountryLabel}
            </label>
            <input
              type="text"
              className="country-filter"
              aria-label="Filter passport countries"
              placeholder={t.visaCountryFilterPlaceholder}
              value={countryQuery}
              onChange={(event) => {
                const next = event.target.value;
                setCountryQuery(next);
                const matches = PASSPORT_COUNTRIES.filter(
                  (item) =>
                    item.label.toLowerCase().includes(next.trim().toLowerCase()) ||
                    item.value.includes(next.trim().toLowerCase()),
                );
                if (matches.length === 1) {
                  setCountry(matches[0].value);
                  resetAnswer();
                }
              }}
            />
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
                {filteredPassports.map((option) => (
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
                {modeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {mode === "transit-240" ? (
          <fieldset className="transit-box">
            <legend>{t.transitSectionTitle}</legend>
            <div className="tool-fields tool-fields--two">
              <div>
                <label className="field-label" htmlFor="cvf-origin">
                  {t.transitOriginLabel}
                </label>
                <div className="select-wrap">
                  <select
                    id="cvf-origin"
                    value={originRegion}
                    onChange={(event) => {
                      setOriginRegion(event.target.value);
                      resetAnswer();
                    }}
                  >
                    <option value="">{t.transitSelectPlaceholder}</option>
                    {visibleOriginRegions.map((region) => (
                      <option key={region.value} value={region.value}>
                        {region.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="cvf-onward">
                  {t.transitOnwardLabel}
                </label>
                <div className="select-wrap">
                  <select
                    id="cvf-onward"
                    value={onwardRegion}
                    onChange={(event) => {
                      setOnwardRegion(event.target.value);
                      resetAnswer();
                    }}
                  >
                    <option value="">{t.transitSelectPlaceholder}</option>
                    {visibleOnwardRegions.map((region) => (
                      <option key={region.value} value={region.value}>
                        {region.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="cvf-port">
                  {t.transitPortLabel} ({TRANSIT_OPEN_PORTS.length} ports)
                </label>
                <div className="select-wrap">
                  <select
                    id="cvf-port"
                    value={entryPortId}
                    onChange={(event) => {
                      setEntryPortId(event.target.value);
                      resetAnswer();
                    }}
                  >
                    <option value="">{t.transitPortPlaceholder}</option>
                    <option value="other-entry">My entry port is not listed…</option>
                    {visibleEntryPorts.map((port) => (
                      <option key={port.id} value={port.id}>
                        {port.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="cvf-exit-port">
                  Exit port (optional — may differ)
                </label>
                <div className="select-wrap">
                  <select
                    id="cvf-exit-port"
                    value={exitPortId}
                    onChange={(event) => {
                      setExitPortId(event.target.value);
                      resetAnswer();
                    }}
                  >
                    <option value="">Not selected (exit won’t be checked)…</option>
                    <option value="other-exit">My exit port is not listed…</option>
                    {visibleExitPorts.map((port) => (
                      <option key={port.id} value={port.id}>
                        {port.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="cvf-province">
                  Planned province / region (<a href="/countries/#transit-zone-map">view 24-province map</a>)
                </label>
                <div className="select-wrap">
                  <select
                    id="cvf-province"
                    value={plannedProvince}
                    onChange={(event) => {
                      setPlannedProvince(event.target.value);
                      setPlannedCity("");
                      resetAnswer();
                    }}
                  >
                    <option value="">Check a province or restricted region…</option>
                    {visibleProvinces.map((zone) => (
                      <option key={zone.value} value={zone.value}>
                        {zone.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {stayCities ? (
                <div>
                  <label className="field-label" htmlFor="cvf-city">Planned city or prefecture</label>
                  <div className="select-wrap">
                    <select id="cvf-city" value={plannedCity} onChange={(event) => {
                      setPlannedCity(event.target.value);
                      resetAnswer();
                    }}>
                      <option value="">Choose the actual stay area…</option>
                      {stayCities.map((city) => <option key={city} value={city}>{city}</option>)}
                      <option value="not-listed">Not on this list</option>
                    </select>
                  </div>
                </div>
              ) : null}
              <div>
                <label className="field-label" htmlFor="cvf-arrival-date">
                  {t.transitArrivalDateLabel}
                </label>
                <input
                  id="cvf-arrival-date"
                  type="date"
                  value={arrivalDate}
                  onChange={(event) => {
                    setArrivalDate(event.target.value);
                    resetAnswer();
                  }}
                />
              </div>
            </div>
            <p className="fine">Check every stop against the <a href={TRANSIT_NIA_SOURCE}>official NIA port and stay-area list</a>. Some provinces allow only listed cities or prefectures.</p>
          </fieldset>
        ) : null}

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
      </form>
      {headingAfterForm && heading}

      <div data-tool-output id="cvf-output">
        {state === "idle" ? <p className="tool-hint">{t.visaEmptyHint}</p> : null}
        {state === "working" ? (
          <p className="tool-progress" role="status">
            <span className="spinner" aria-hidden="true" />
            {t.visaWorking}
          </p>
        ) : null}
        {covered && transitInvalid ? (
          <div className="answer answer--no">
            <Stamp
              tone="ink"
              verdict="ROUTE"
              sub="INVALID"
              rim={`CHINATIPS · ${CHECKED_AT_DISPLAY.toUpperCase()}`}
              label={`${countryLabel}: ${transitInvalidTitle}`}
            />
            <div className="answer-body">
              <p className="answer-lead">
                {countryLabel} · {covered.transitCheck?.reason === "province-outside-zone"
                  ? covered.transitCheck.provinceZone?.label
                  : `${originLabel} → ${covered.transitCheck?.port?.city ?? "China"} → ${onwardLabel}`}
              </p>
              <h3>{transitInvalidTitle}</h3>
              <p className="answer-note">{covered.transitCheck?.summary}</p>
              <p className="fine">
                {transitReason === "round-trip" ? t.transitRoundTripFix : (
                  <a href={TRANSIT_NIA_SOURCE}>See officially listed ports and stay areas</a>
                )}
              </p>
              <div className="answer-actions">
                <a className="btn-quiet" href="/how-we-verify/#transit-ticket-check">
                  See valid vs invalid transit tickets
                </a>
                <a className="btn-quiet" href="/itineraries/china-visa-sample-itinerary/">
                  {t.visaSampleItineraryCta}
                </a>
              </div>
            </div>
          </div>
        ) : null}
        {covered && !transitInvalid ? (
          <div className="answer">
            <Stamp
              verdict={daysNumber}
              sub={perVisit ? "DAYS / VISIT" : "DAYS"}
              rim={`CHINATIPS · ${CHECKED_AT_DISPLAY.toUpperCase()}`}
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
                {covered.expiry ? (
                  <div>
                    <dt>{t.visaExpiryLabel}</dt>
                    <dd>{covered.expiry}</dd>
                  </div>
                ) : null}
                {covered.transitCheck?.window ? (
                  <div>
                    <dt>{t.transitWindowLabel}</dt>
                    <dd>
                      Clock starts {covered.transitCheck.window.clockStart} · depart by{" "}
                      <strong>{covered.transitCheck.window.latestExit}</strong>
                    </dd>
                  </div>
                ) : null}
                <div>
                  <dt>{t.visaCheckedLabel}</dt>
                  <dd>
                    <time dateTime={CHECKED_AT_ISO}>{CHECKED_AT_DISPLAY}</time>
                  </dd>
                </div>
              </dl>
              {covered.transitCheck?.status === "valid" ? (
                <p className="answer-note answer-note--ok">
                  ✓ Third-country route check passed ({originLabel} → {covered.transitCheck.port?.city ?? "China"} → {onwardLabel}).{" "}
                  {covered.transitCheck.summary}
                </p>
              ) : null}
              {covered.transitCheck?.status === "incomplete" ? (
                <p className="answer-note"><strong>Route not yet verified.</strong> {covered.transitCheck.summary}</p>
              ) : null}
              {noteText ? <p className="answer-note">{noteText}</p> : null}
              <p className="fine">{t.visaConditions}</p>
              <div className="answer-actions">
                {!transitIncomplete ? (
                  <a className="btn-quiet" href={`/trip-planner/?days=${daysNumber}${plannerHub}`}>
                    {t.visaPlannerHandOff}
                  </a>
                ) : null}
                <a className="btn-quiet" href="/before-you-go/">
                  Set up Alipay / WeChat Pay
                </a>
              </div>
              <PolicyAlertForm countryId={country} countryLabel={countryLabel} />
            </div>
          </div>
        ) : null}
        {noRoute ? (
          <div className="answer answer--no">
            <Stamp
              tone="ink"
              verdict="VISA"
              sub="REQUIRED"
              rim={`CHINATIPS · ${CHECKED_AT_DISPLAY.toUpperCase()}`}
              label={`${noRoute.countryLabel}: no visa-free route for selected mode as of ${CHECKED_AT_DISPLAY}`}
            />
            <div className="answer-body">
              <h3>{t.visaNotCoveredTitle}</h3>
              <p className="answer-note">
                {formatMessage(mode === "direct-30" ? t.visaDirectNotCoveredBody : t.visaNotCoveredBody, { country: noRoute.countryLabel, date: CHECKED_AT_DISPLAY })}
              </p>
              {noRoute.alternatives.length ? (
                <ul className="answer-routes">
                  {noRoute.alternatives.map((route) => (
                    <li key={route.value}>
                      <strong>{route.label}</strong> — {route.days}{" "}
                      <button
                        type="button"
                        className="btn-quiet"
                        onClick={() => {
                          setMode(route.value);
                          run(undefined, route.value);
                        }}
                      >
                        {t.visaAlternativeSwitch}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="answer-actions">
                <a className="btn-quiet" href="/itineraries/china-visa-sample-itinerary/">
                  {t.visaSampleItineraryCta}
                </a>
                <a className="btn-quiet" href="/how-we-verify/">
                  Verify official notice
                </a>
              </div>
              <PolicyAlertForm countryId={country} countryLabel={noRoute.countryLabel} />
            </div>
          </div>
        ) : null}
        {covered || noRoute ? (
          <p className="fine">
            <a href="/changelog/#verification-log">{t.visaCoverageHistory}</a>
          </p>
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
