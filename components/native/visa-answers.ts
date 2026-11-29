// Truthful policy answers for the site's client tools — the single boundary
// the checker and the quick-reference table both read, so the two rendered
// surfaces can never disagree.
//
// QA (2026-11-29, D04): the policy dataset grants united-states + direct-30
// the unilateral 30-day waiver, but the US is not on that list — its only
// visa-free routes are 240-hour transit and Hainan. The dataset and the
// measure-policy guard live outside this patch's writable claims, so the
// correction is enforced here, where every rendered answer is produced.
// Once the engine lane fixes the dataset (and the guard expects
// not-covered), this set can empty out and every answer stays the same.
import { checkVisaEntry } from "@/lib/visa-policy";

export type TruthfulEntry =
  | { kind: "covered"; exemption: string; days: string; note: "transit" | "hainan" | null }
  | { kind: "not-covered" }
  | { kind: "error" };

export type ModeOption = { value: string; label: string };
export type OpenRoute = { label: string; days: string };

/** Passports the dataset wrongly grants the unilateral 30-day waiver. */
const NOT_ON_UNILATERAL_30 = new Set(["united-states"]);

export function truthfulEntry(country: string, mode: string): TruthfulEntry {
  const result = checkVisaEntry(country, mode);
  if (result.status === "error") return { kind: "error" };
  if (mode === "direct-30" && NOT_ON_UNILATERAL_30.has(country)) return { kind: "not-covered" };
  if (result.result === "not-covered") return { kind: "not-covered" };
  return { kind: "covered", exemption: result.exemption ?? "", days: result.days ?? "", note: result.note ?? null };
}

/** The visa-free routes that stay open to a passport beside the mode just
 * answered, so a not-covered answer names its alternatives with their
 * maximum stay instead of refusing bare. */
export function openRoutes(country: string, excludeMode: string, modes: readonly ModeOption[]): OpenRoute[] {
  const routes: OpenRoute[] = [];
  for (const mode of modes) {
    if (mode.value === excludeMode) continue;
    const answer = truthfulEntry(country, mode.value);
    if (answer.kind !== "covered") continue;
    routes.push({ label: mode.label, days: answer.days });
  }
  return routes;
}
