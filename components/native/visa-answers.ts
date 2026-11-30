// Truthful policy answers for the site's client tools — the single boundary
// the checker and the quick-reference table both read, so the two rendered
// surfaces can never disagree.
//
// 2026-11-29 (QA run ad10e7f1-ecc): the engine's UNILATERAL_30 set wrongly
// included the US — it is not on the NIA unilateral-30 list. 2026-11-30
// (QA run 569ef6b7-b1d): the UK joined that same scheme by a temporary
// notice (through 31 December 2026, British citizens only), and India came
// off the transit list — it is on no exemption list at all. The engine
// (lib/policy-engine.mjs) is the one source of truth and truthfulEntry is
// a plain pass-through to checkVisaEntry: one source of truth, and the
// rendered table and tool can never disagree.
import { checkVisaEntry } from "@/lib/visa-policy";

export type TruthfulEntry =
  | { kind: "covered"; exemption: string; days: string; note: "transit" | "hainan" | "uk-temporary" | null }
  | { kind: "not-covered" }
  | { kind: "error" };

export type ModeOption = { value: string; label: string };
export type OpenRoute = { label: string; days: string };

// No override since 2026-11-29 (QA run ad10e7f1-ecc): the engine's
// UNILATERAL_30 set itself was fixed to the NIA list, and checkVisaEntry
// answers honestly for every passport. The UK's covered answer carries the
// temporary regime through the engine's "uk-temporary" note.

export function truthfulEntry(country: string, mode: string): TruthfulEntry {
  const result = checkVisaEntry(country, mode);
  if (result.status === "error") return { kind: "error" };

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
