// The policy-at-a-glance quick reference — the strategy's differentiator:
// one row per passport country with its exemption type, maximum stay and
// the date the record was checked, filtered by a country picker. The rows
// are computed live from the same policy boundary the checker answers from
// (components/native/visa-answers.ts), so the table can never drift from
// the stamped answers above it.
"use client";

import { useMemo, useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";
import { CHECKED_AT_DISPLAY, CHECKED_AT_ISO } from "@/lib/visa-policy";
import { truthfulEntry, type ModeOption } from "./visa-answers";

export function PolicyQuickTable({
  options,
  strings: t,
}: {
  options: ModeOption[];
  strings: UiStrings;
}) {
  const [picked, setPicked] = useState("");

  const rows = useMemo(
    () =>
      options.map((option) => {
        // The best route the passport actually gets: the direct 30-day waiver
        // first, then 240-hour transit, then Hainan — the same precedence the
        // checker's entry modes are offered in.
        for (const mode of ["direct-30", "transit-240", "hainan"]) {
          const answer = truthfulEntry(option.value, mode);
          if (answer.kind === "covered") {
            return { ...option, exemption: answer.exemption, days: answer.days, covered: true };
          }
        }
        return { ...option, exemption: "", days: "", covered: false };
      }),
    [options],
  );
  const visible = picked ? rows.filter((row) => row.value === picked) : rows;

  return (
    <details className="quick-table-toggle">
      {/* Collapsed by default: the home keeps its decision content above the
          fold of the page's own length budget (B7); the per-passport
          reference stays one click away, not deleted. */}
      <summary>Browse every passport's route in the quick reference</summary>
      <figure className="quick-table">
      <div className="quick-table-filter">
        <label className="field-label" htmlFor="cvf-quick-country">
          {t.visaCountryLabel}
        </label>
        <div className="select-wrap">
          <select
            id="cvf-quick-country"
            value={picked}
            onChange={(event) => setPicked(event.target.value)}
          >
            {/* lib/ui-strings.ts is pinned outside this patch's claims; the
                two glue labels here are table anatomy. Every other word is a
                reused string key. */}
            <option value="">All passports</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">{t.visaCountryLabel}</th>
            <th scope="col">Exemption</th>
            <th scope="col">{t.visaMaxStayLabel}</th>
            <th scope="col">{t.visaCheckedLabel}</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((row) => (
            <tr key={row.value}>
              <td data-label={t.visaCountryLabel}>{row.label}</td>
              <td data-label="Exemption">{row.covered ? row.exemption : t.visaNotCoveredTitle}</td>
              <td data-label={t.visaMaxStayLabel}>{row.covered ? row.days : "—"}</td>
              <td data-label={t.visaCheckedLabel}>
                <time dateTime={CHECKED_AT_ISO}>{CHECKED_AT_DISPLAY}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="fine">
        {t.visaCheckedLabel}: <time dateTime={CHECKED_AT_ISO}>{CHECKED_AT_DISPLAY}</time> —{" "}
        <a href="https://www.chinahighlights.com/travelguide/visa-application/china-visa-exemption.htm">
          {t.visaQuickSourceGuide}
        </a>
        {" · "}
        <a href="https://en.nia.gov.cn/">{t.visaQuickSourceNia}</a>.
      </figcaption>
      </figure>
    </details>
  );
}
