// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (siteConfig.language) and passes `uiStringsFor(language)` to its
// "use client" tools as a prop; the tool renders `t.someKey`. This module
// imports nothing, so a client component that does import it ships only
// these strings, never lib/site-config.json.

/** Every string the site's code uses, in the primary language. */
const primary = {
  // Chrome
  skipToContent: "Skip to content",
  navLabel: "Primary",
  menuOpen: "Open menu",
  menuClose: "Close menu",
  headerAction: "Check your passport",
  contactNavLink: "Contact",
  footerCredit: "Made with ShipSite.ai",
  footerCheckedLine: "Policy records last checked 25 November 2026; the current notice runs through 31 December 2026.",

  // Visa Checker
  visaCountryLabel: "Passport country",
  visaModeLabel: "How you arrive",
  visaCountryPlaceholder: "Choose your passport country",
  visaCheckButton: "Check my passport",
  visaWorking: "Checking the policy records…",
  visaEmptyHint: "Pick your passport country and how you arrive, then press check.",
  visaPrivacyLine: "Runs in your browser; nothing about your inputs leaves your device.",
  updatedLabel: "Last updated:",
  updatedDate: "29 November 2026",
  updatedIso: "2026-11-29",
  visaMaxStayLabel: "Maximum stay",
  visaCheckedLabel: "Policy record checked",
  visaQuickSourceGuide: "China visa exemption guide",
  visaQuickSourceNia: "official NIA site",
  visaConditions: "Ordinary passports, for tourism, business, family visits, exchange or transit. Work, study and news work still need a visa.",
  visaNotice: "Notice runs through 31 December 2026.",
  visaTransitCondition: "Needs a confirmed onward ticket to a third country or region, through one of China's open ports.",
  visaHainanCondition: "Covers Hainan Island only, entered directly from abroad.",
  visaUkTemporaryNote: "One-off measure for British citizens through 31 December 2026 — other British national passports still need a visa.",
  visaMutualNote: "Your passport enters under a bilateral agreement — no onward ticket needed.",
  visaNotCoveredTitle: "No visa-free route for this passport",
  visaNotCoveredBody: "{country} is not on the visa-free list as of {date}. Most travellers apply for an e-visa in advance, or transit under the 240-hour rule with a confirmed onward ticket.",
  visaErrorMissingCountry: "Choose your passport country to see your China visa-free answer.",
  visaModePlaceholder: "Choose how you arrive",
  visaErrorMissingMode: "Choose how you arrive to see your China visa-free answer.",
  visaPlannerHandOff: "Take these days to the trip planner",

  // Trip Planner
  plannerDaysLabel: "Your visa-free days",
  plannerDaysPlaceholder: "e.g. 14",
  plannerDraftButton: "Draft my itinerary",
  plannerWorking: "Drafting…",
  plannerNotReady: "Enter your visa-free days",
  plannerEmptyHint: "Type your visa-free days and press draft — the day-by-day plan lands here.",
  plannerPrivacyLine: "Drafted in your browser; the share link holds only the day count.",
  plannerRangeError: "The planner drafts trips between 10 and 30 days — enter a whole number in that range.",
  plannerEmptyError: "Enter your visa-free days first.",
  plannerSequenceLabel: "City sequence",
  plannerNightsUnit: "nights",
  plannerShareLink: "Copy share link",
  plannerDownload: "Download draft (.txt)",
  plannerDownloaded: "Draft saved to your downloads.",
  plannerShareCopied: "Share link copied — paste it to your travel companions.",
  plannerShareFailed: "Could not copy automatically — select the link text and copy it.",

  // Contact form
  contactNameLabel: "Your name",
  contactEmailLabel: "Your reply address (optional)",
  contactMessageLabel: "Your message",
  contactNamePlaceholder: "Who we reply to",
  contactEmailPlaceholder: "you@example.com",
  contactMessagePlaceholder: "What happened, and what you expected",
  contactSendButton: "Send message",
  contactWorking: "Sending…",
  contactNotReady: "Enter your message",
  contactSuccess: "Message sent. We reply within a few days.",
  contactSuccessNoReply: "Message sent. It is with the owner now.",
  contactPrivacyLine: "Kept only to reply to you; say the word and we delete it.",
  contactErrorName: "Add your name so we know who to reply to.",
  contactErrorEmail: "Enter a reply address we can answer.",
  contactErrorShort: "Tell us a little more so we can help.",
  contactErrorFailed: "Sending failed — check your connection and try again.",
  contactErrorRate: "Too many messages just now — try again in a little while.",
  contactErrorInvalid: "The message could not be sent — check the fields and try again.",
  contactFormTitle: "Write to us",
  contactFormIntro: "Tell us what happened and what you expected.",

  // Sections
  faqHeading: "Common questions",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word. A key left out shows the
 * primary text. */
const translations: Record<string, Partial<UiStrings>> = {};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.visaNotCoveredBody, { date: "…" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A date as this language writes it (25 November 2026 / 25 de novembro de 2026). */
export function formatDate(iso: string, language: string): string {
  const value = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(value.getTime())) return iso;
  return new Intl.DateTimeFormat(language || "en", { day: "numeric", month: "long", year: "numeric" }).format(value);
}
