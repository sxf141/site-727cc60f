// Truthful policy answers for the site's client tools — the single boundary
// the checker and the quick-reference table both read, so the two rendered
// surfaces can never disagree.
//
// 2026-11-29 (QA run ad10e7f1-ecc): the engine's UNILATERAL_30 set wrongly
// included the US and the UK — neither is on the NIA unilateral-30 list.
// The dataset is fixed now (lib/policy-engine.mjs), so truthfulEntry is a
// plain pass-through to checkVisaEntry: one source of truth, and the
// rendered table and tool can never disagree.
import { checkVisaEntry } from "@/lib/visa-policy";

export type TruthfulEntry =
  | { kind: "covered"; exemption: string; days: string; note: "transit" | "hainan" | null }
  | { kind: "not-covered" }
  | { kind: "error" };

export type ModeOption = { value: string; label: string };
export type OpenRoute = { label: string; days: string };

// No override since 2026-11-29 (QA run ad10e7f1-ecc): the engine's
// UNILATERAL_30 set itself was fixed to the NIA list — the US and the UK
// are not on it, and checkVisaEntry answers honestly for every passport.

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
