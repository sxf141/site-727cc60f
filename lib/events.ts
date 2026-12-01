// The site's one event helper. Every moment the plan names goes out through
// trackEvent / trackPageView — never a second pathway.
//
// Three ways, per owner-accounts.md: window.__shipsiteEvents (preview and
// production), the loaded analytics vendors (production only, when the owner
// connected them), and POST /api/_site/events to the site's own Worker
// (preview and production). Names are snake_case; never what the visitor
// typed.

type EventProps = Record<string, string | number | boolean>;

// The network sink exists only where the site's Worker serves the page: it
// marks its HTML responses (X-Shipsite-Sink: events). A page served without
// the Worker — the build check's static server, a mirror — has no /api
// routes, so nothing goes on the wire there. The mark is probed once per
// page load with a same-origin GET of the page itself, which no /api route.
let sinkProbe: Promise<boolean> | null = null;

function sinkAvailable(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  sinkProbe ??= fetch(window.location.href, { method: "GET", cache: "no-store" })
    .then((res) => res.headers.get("x-shipsite-sink") === "events")
    .catch(() => false);
  return sinkProbe;
}

function vendorPush(name: string, props: EventProps | undefined) {
  const w = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    plausible?: (name: string, options?: { props?: EventProps }) => void;
    clarity?: (...args: unknown[]) => void;
  };
  try {
    if (typeof w.gtag === "function") w.gtag("event", name, props ?? {});
  } catch {
    /* vendor queues are best-effort */
  }
  try {
    if (typeof w.plausible === "function") w.plausible(name, { props: props ?? {} });
  } catch {
    /* best-effort */
  }
  try {
    if (typeof w.clarity === "function") {
      w.clarity("event", name);
      w.clarity("set", "funnel_step", name);
    }
  } catch {
    /* best-effort */
  }
}

export function trackEvent(name: string, props?: EventProps): void {
  const safe = name.toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+/, "").slice(0, 40) || "event";
  const path = typeof window !== "undefined" ? window.location.pathname : "/";
  const entry = { name: safe, path, at: new Date().toISOString(), props: props ?? {} };
  const w = window as unknown as { __shipsiteEvents?: unknown[] };
  w.__shipsiteEvents = w.__shipsiteEvents ?? [];
  w.__shipsiteEvents.push(entry);
  vendorPush(safe, props);
  try {
    const body = JSON.stringify({ name: safe, path, props: props ?? {} });
    void sinkAvailable().then((available) => {
      if (!available) return;
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon("/api/_site/events", new Blob([body], { type: "application/json" }));
      } else {
        void fetch("/api/_site/events", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true });
      }
    });
  } catch {
    /* the visit continues even if the sink is down */
  }
}

/** One id per attempt at the core action, shared by its task_start /
 * task_complete / task_error / export events so the funnel can be joined. */
export function newAttemptId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

/** page_view: entrance on the first view of a tab (or an outside referrer),
 * returning once this browser opened the site on an earlier day (a date in
 * localStorage — no id, nothing personal). */
export function trackPageView(): void {
  if (typeof window === "undefined") return;
  let entrance = true;
  try {
    if (window.sessionStorage.getItem("shipsite-pv")) {
      entrance = false;
    } else {
      window.sessionStorage.setItem("shipsite-pv", "1");
    }
    if (document.referrer && new URL(document.referrer).host !== window.location.host) {
      entrance = true;
    }
  } catch {
    entrance = true;
  }
  let returning = false;
  try {
    const first = window.localStorage.getItem("shipsite-first-visit");
    const today = new Date().toISOString().slice(0, 10);
    if (!first) {
      window.localStorage.setItem("shipsite-first-visit", today);
    } else if (first !== today) {
      returning = true;
    }
  } catch {
    returning = false;
  }
  trackEvent("page_view", { entrance, ...(entrance ? { returning } : {}) });
}

// tool_job: one record per finished tool job, sent at the first thing the
// visitor does after it ends (owner-accounts.md, Events). The job is held
// here when it ends and reported when the next action tells us its follow-up.
export type ToolJob = {
  tool: string;
  input: string;
  outcome: "completed" | "failed";
  reason?: string;
  ms: number;
  numbers?: Record<string, number>;
};

let heldToolJob: ToolJob | null = null;

/** Called when a tool's job ends (result or error on screen). */
export function holdToolJob(job: ToolJob) {
  heldToolJob = job;
}

/**
 * Called at the visitor's next action: "run" becomes "retry" (same input) or
 * "another" (changed input); "adjust", "download", "leave" pass as they are.
 */
export function emitToolJob(next: "run" | "adjust" | "download" | "leave", input?: string) {
  const job = heldToolJob;
  if (!job) return;
  heldToolJob = null;
  const followUp = next === "run" ? (input === job.input ? "retry" : "another") : next;
  trackEvent("tool_job", {
    tool_id: job.tool,
    next: followUp,
    outcome: job.outcome,
    ms: job.ms,
    ...(job.reason ? { reason: job.reason } : {}),
    ...(job.numbers ?? {}),
  });
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => emitToolJob("leave"));
}
