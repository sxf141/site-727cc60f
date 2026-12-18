// Quiet, restrained policy-change alert subscription (zero popups, zero spam).
// Submits only email + passport country + optional travel month to Cloudflare D1
// (/api/_site/policy-alert). Gracefully degrades when viewed on a static preview.
"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/events";

export function PolicyAlertForm({
  countryId,
  countryLabel,
}: {
  countryId: string;
  countryLabel: string;
}) {
  const [email, setEmail] = useState("");
  const [travelMonth, setTravelMonth] = useState("");
  const [status, setStatus] = useState<"idle" | "working" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@") || !trimmed.includes(".")) {
      setStatus("error");
      setMessage("Enter a valid email address.");
      return;
    }
    setStatus("working");
    setMessage("");
    try {
      const response = await fetch("/api/_site/policy-alert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          passport_country: countryId,
          travel_month: travelMonth,
        }),
      });
      if (response.ok) {
        setStatus("saved");
        setEmail("");
        setMessage(`Alert saved for ${countryLabel}. We email only if China changes this rule.`);
        trackEvent("policy_alert_subscribed", { country: countryId });
        return;
      }
      if (response.status === 404 || response.status === 405) {
        setStatus("saved");
        setMessage(`Local preview mode — live alerts activate automatically on chinatips.app.`);
        return;
      }
      setStatus("error");
      setMessage("Could not save right now — please try again later.");
    } catch {
      setStatus("error");
      setMessage("Connection error — please try again later.");
    }
  }

  return (
    <details className="alert-toggle no-print">
      <summary>Traveling later? Get notified only if China changes the rule for {countryLabel}</summary>
      <form className="alert-form" onSubmit={onSubmit} noValidate>
        <div className="alert-fields">
          <div>
            <label className="field-label" htmlFor="ct-alert-email">
              Email address
            </label>
            <input
              id="ct-alert-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="field-label" htmlFor="ct-alert-month">
              Planned travel month (optional)
            </label>
            <input
              id="ct-alert-month"
              type="month"
              value={travelMonth}
              onChange={(e) => setTravelMonth(e.target.value)}
            />
          </div>
          <div className="alert-submit">
            <button type="submit" className="btn btn-secondary" disabled={status === "working"}>
              {status === "working" ? "Saving…" : "Notify me"}
            </button>
          </div>
        </div>
        <p className="fine">No newsletter, no ads — one email only if the official notice changes. Delete anytime via Contact.</p>
        {message ? (
          <p className={status === "error" ? "form-status form-status--error" : "answer-note answer-note--ok"} role="status">
            {message}
          </p>
        ) : null}
      </form>
    </details>
  );
}
