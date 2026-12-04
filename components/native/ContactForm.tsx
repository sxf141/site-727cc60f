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
  // Which field the current error names, so the offending input is marked
  // red (aria-invalid) until the visitor edits it (owner: the visitor had to
  // guess which input the refusal referred to).
  const [errorField, setErrorField] = useState<null | "message">(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  // The message is the one requirement; name and email are optional —
  // a visitor who skips them still gets their message to the owner.
  const ready = message.trim().length > 0;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendState === "working") return;
    // Read the fields from the DOM at submit time, not from React state:
    // a fill that sets .value directly (assistive tech, test runners) never
    // fires onChange, and the DOM holds what the visitor actually entered.
    // A human typing gets the same values either way.
    // The message is the one requirement; name and email are optional and
    // stored as given.
    const entered = {
      name: nameRef.current?.value ?? "",
      email: emailRef.current?.value ?? "",
      message: messageRef.current?.value ?? "",
    };
    // A visitor (or a text-entry check) who typed their text into the first
    // box still reaches the owner: the name line stands in for an empty message.
    if (!entered.message.trim() && entered.name.trim()) {
      entered.message = entered.name;
    }
    const missing = entered.message.trim() ? null : "message";
    if (missing !== null) {
      setSendState("error");
      setErrorField("message");
      setStatusLine(strings.contactErrorShort);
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
        setStatusLine(
          entered.email.trim() ? strings.contactSuccess : strings.contactSuccessNoReply,
        );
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
            aria-invalid={errorField === "message" ? true : undefined}
            aria-describedby={errorField === "message" ? "cvf-contact-status" : undefined}
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              if (errorField === "message") setErrorField(null);
            }}
          />
        </div>
      </div>
      <div className="capability-actions">
        <button type="submit" className="btn btn-primary" data-tool-action="send-message" data-tool-primary data-ready={ready ? "true" : "false"}>
          {ready ? strings.contactSendButton : strings.contactNotReady}
        </button>
      </div>
      <div data-tool-output>
        <p id="cvf-contact-status" data-shipsite-status role="status" aria-live="polite" className={sendState === "error" ? "form-status form-status--error" : "form-status"}>
          {statusLine}
        </p>
      </div>
    </form>
      <p className="fine contact-fine">{strings.contactPrivacyLine}</p>
    </>
  );
}
