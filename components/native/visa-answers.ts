// Truthful policy answers for the site's client tools — the single boundary
// the checker and the quick-reference table both read, so rendered surfaces
// can never disagree.
import { checkVisaEntry, type PolicyNote } from "@/lib/visa-policy";

export type TruthfulEntry =
  | { kind: "covered"; exemption: string; days: string; note: PolicyNote; expiry?: string }
  | { kind: "not-covered" }
  | { kind: "error" };

export type ModeOption = { value: string; label: string };
export type OpenRoute = { value: string; label: string; days: string };

export function truthfulEntry(country: string, mode: string): TruthfulEntry {
  const result = checkVisaEntry(country, mode);
  if (result.status === "error") return { kind: "error" };

  if (result.result === "not-covered") return { kind: "not-covered" };
  return {
    kind: "covered",
    exemption: result.exemption ?? "",
    days: result.days ?? "",
    note: result.note ?? null,
    expiry: result.expiry,
  };
}

/** Visa-free routes that stay open to a passport beside the mode just answered. */
export function openRoutes(country: string, excludeMode: string, modes: readonly ModeOption[]): OpenRoute[] {
  const routes: OpenRoute[] = [];
  for (const mode of modes) {
    if (mode.value === excludeMode) continue;
    const answer = truthfulEntry(country, mode.value);
    if (answer.kind !== "covered") continue;
    routes.push({ value: mode.value, label: mode.label, days: answer.days });
  }
  return routes;
}
