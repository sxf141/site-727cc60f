// Passport quick reference table — reads directly from the same policy engine
// as the Visa Checker, covering all 195 passports with instant search.
"use client";

import { useMemo, useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";
import { CHECKED_AT_DISPLAY, CHECKED_AT_ISO, PASSPORT_COUNTRIES } from "@/lib/visa-policy";
import { truthfulEntry, type ModeOption } from "./visa-answers";

const FEATURED_PASSPORTS = new Set([
  "united-states",
  "united-kingdom",
  "canada",
  "australia",
  "new-zealand",
  "germany",
  "france",
  "spain",
  "italy",
  "netherlands",
  "switzerland",
  "japan",
  "south-korea",
  "singapore",
  "malaysia",
  "thailand",
  "brazil",
  "india",
  "united-arab-emirates",
  "mexico",
  "indonesia",
  "vietnam",
]);

export function PolicyQuickTable({
  options,
  strings: t,
}: {
  options?: ModeOption[];
  strings: UiStrings;
}) {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const sourceList = options && options.length > 20 ? options : PASSPORT_COUNTRIES;

  const rows = useMemo(
    () =>
      sourceList.map((option) => {
        for (const mode of ["direct-30", "transit-240", "hainan"]) {
          const answer = truthfulEntry(option.value, mode);
          if (answer.kind === "covered") {
            return { ...option, exemption: answer.exemption, days: answer.days, covered: true };
          }
        }
        return { ...option, exemption: "", days: "", covered: false };
      }),
    [sourceList],
  );

  const trimmed = query.trim().toLowerCase();
  const visible = useMemo(() => {
    if (trimmed) {
      return rows.filter(
        (row) => row.label.toLowerCase().includes(trimmed) || row.value.includes(trimmed),
      );
    }
    return showAll ? rows : rows.filter((row) => FEATURED_PASSPORTS.has(row.value));
  }, [rows, trimmed, showAll]);

  return (
    <details id="passport-reference" className="quick-table-toggle">
      <summary>Passport reference: compare entry routes across {sourceList.length} passports</summary>
      <figure className="quick-table">
        <div className="quick-table-filter quick-table-filter--bar">
          <div>
            <label className="field-label" htmlFor="cvf-quick-country">
              Search passport country
            </label>
            <input
              id="cvf-quick-country"
              type="text"
              placeholder="Type a country name (e.g. Spain, South Korea, India…)"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          {!trimmed ? (
            <button
              type="button"
              className="btn-quiet"
              onClick={() => setShowAll((prev) => !prev)}
            >
              {showAll ? "Show featured passports" : `Show all ${sourceList.length} passports`}
            </button>
          ) : null}
        </div>
        <table>
          <thead>
            <tr>
              <th scope="col">{t.visaCountryLabel}</th>
              <th scope="col">Best visa-free route</th>
              <th scope="col">{t.visaMaxStayLabel}</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.value}>
                <td data-label={t.visaCountryLabel}>{row.label}</td>
                <td data-label="Best visa-free route">
                  {row.covered ? row.exemption : "Standard visa required"}
                </td>
                <td data-label={t.visaMaxStayLabel}>{row.covered ? row.days : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <figcaption className="fine">
          {t.visaCheckedLabel}: <time dateTime={CHECKED_AT_ISO}>{CHECKED_AT_DISPLAY}</time> —{" "}
          <a href="https://sa.china-embassy.gov.cn/eng/lsfw/202612/t20261201_12070884.htm">
            {t.visaQuickSourceGuide}
          </a>
          {" · "}
          <a href="https://en.nia.gov.cn/n147418/n147463/c183412/content.html">
            {t.visaQuickSourceNia}
          </a>.
        </figcaption>
      </figure>
    </details>
  );
}
