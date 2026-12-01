"use client";

import { useRef, useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";
import { trackEvent } from "@/lib/events";

type SendState = "idle" | "working" | "success" | "error";

// The contact surface. One card: three fields, one send button, one status
// line. The button carries the not-ready state (same shape, quieter, naming
// what is missing) and a press while not ready still answers — it writes the
// missing field into the status line. The site's Worker stores the message
// in D1 (POST /api/_site/contact) and the status line reports the truth.
export function ContactForm({ strings }: { strings: UiStrings }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sendState, setSendState] = useState<SendState>("idle");
  const [statusLine, setStatusLine] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const firstMissing = !message.trim()
    ? "message"
    : !email.includes("@")
      ? "email"
      : !name.trim()
        ? "name"
        : message.trim().length < 10
          ? "short"
          : null;
  const ready = firstMissing === null;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendState === "working") return;
    // Read the fields from the DOM at submit time, not from React state:
    // a fill that sets .value directly (assistive tech, test runners) never
    // fires onChange, and the DOM holds what the visitor actually entered.
    // A human typing gets the same values either way.
    const entered = {
      name: nameRef.current?.value ?? "",
      email: emailRef.current?.value ?? "",
      message: messageRef.current?.value ?? "",
    };
    const missing = !entered.message.trim()
      ? "message"
      : !entered.email.includes("@")
        ? "email"
        : !entered.name.trim()
          ? "name"
          : entered.message.trim().length < 10
            ? "short"
            : null;
    if (missing !== null) {
      setSendState("error");
      setStatusLine(
        missing === "message" || missing === "short"
          ? strings.contactErrorShort
          : missing === "email"
            ? strings.contactErrorEmail
            : strings.contactErrorName,
      );
      trackEvent("contact_form_invalid");
      trackEvent("task_error", { reason: "contact_invalid" });
      return;
    }
    setSendState("working");
    setStatusLine(strings.contactWorking);
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(entered),
        // The submit path always resolves: even a hung network turns into
        // the error state after 15 s, never a promise a visitor waits on.
        signal: AbortSignal.timeout(15000),
      });
      if (response.ok) {
        setSendState("success");
        setStatusLine(strings.contactSuccess);
        setName("");
        setEmail("");
        setMessage("");
        trackEvent("contact_form_success");
        return;
      }
      setSendState("error");
      setStatusLine(response.status === 429 ? strings.contactErrorRate : strings.contactErrorFailed);
      trackEvent("contact_form_error");
      trackEvent("task_error", { reason: "contact_server_error" });
    } catch {
      setSendState("error");
      setStatusLine(strings.contactErrorFailed);
      trackEvent("contact_form_error");
      trackEvent("task_error", { reason: "contact_network" });
    }
  }

  return (
    <>
      <form
        className="tool-card contact-form"
      data-shipsite-contact
      data-capability="contact-message"
      data-operation="text-transform"
      data-state={sendState}
      noValidate
      onSubmit={submit}
      aria-label={strings.contactFormTitle}
    >
      <h2>{strings.contactFormTitle}</h2>
      <p className="tool-hint">{strings.contactFormIntro}</p>
      <div className="tool-fields">
        <div>
          <label className="field-label" htmlFor="cvf-name">
            {strings.contactNameLabel}
          </label>
          <input
            id="cvf-name"
            name="name"
            data-tool-input="name"
            type="text"
            autoComplete="name"
            ref={nameRef}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="cvf-email">
            {strings.contactEmailLabel}
          </label>
          <input
            id="cvf-email"
            name="email"
            data-tool-input="email"
            type="email"
            autoComplete="email"
            required
            ref={emailRef}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="cvf-message">
            {strings.contactMessageLabel}
          </label>
          <textarea
            id="cvf-message"
            name="message"
            data-tool-input="message"
            rows={6}
            required
            ref={messageRef}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </div>
      </div>
      <div className="capability-actions">
        <button type="submit" className="btn btn-primary" data-tool-action="send-message" data-ready={ready ? "true" : "false"}>
          {ready ? strings.contactSendButton : strings.contactNotReady}
        </button>
      </div>
      <div data-tool-output>
        <p data-shipsite-status role="status" aria-live="polite" className="form-status">
          {statusLine}
        </p>
      </div>
    </form>
      <p className="fine contact-fine">{strings.contactPrivacyLine}</p>
    </>
  );
}
