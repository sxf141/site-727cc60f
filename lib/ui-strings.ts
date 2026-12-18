// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: tool labels, buttons, placeholders, progress and result states,
// error messages, aria-labels, header and footer chrome.

const primary = {
  // Chrome
  skipToContent: "Skip to content",
  navLabel: "Primary",
  menuOpen: "Open menu",
  menuClose: "Close menu",
  headerAction: "Check your passport",
  contactNavLink: "Contact",
  footerCredit: "ChinaTips · chinatips.app",
  footerCheckedLine: "Policy records last checked 18 December 2026; unilateral 30-day waiver runs through 31 December 2028 (UK temporary notice through 31 December 2026).",

  // Visa Checker
  visaCountryLabel: "Passport country",
  visaCountryFilterPlaceholder: "Filter 190+ passports (e.g. United States, South Korea, Spain…)",
  visaModeLabel: "How you arrive",
  visaCountryPlaceholder: "Choose your passport country",
  visaCheckButton: "Check my passport",
  visaWorking: "Checking the policy records…",
  visaEmptyHint: "Pick your passport country and arrival mode, then press check.",
  visaPrivacyLine: "Runs in your browser; nothing about your inputs leaves your device.",
  updatedLabel: "Last updated:",
  updatedDate: "18 December 2026",
  updatedIso: "2026-12-18",
  visaMaxStayLabel: "Maximum stay",
  visaCheckedLabel: "Policy record checked",
  visaExpiryLabel: "Policy validity",
  visaQuickSourceGuide: "Chinese Embassy unilateral notice",
  visaQuickSourceNia: "official NIA site",
  visaConditions: "Ordinary passports, for tourism, business, family visits, exchange or transit. Work, study and news reporting still need a visa.",
  visaNotice: "Unilateral 30-day waiver extended through 31 December 2028 (verify your exact passport notice before booking).",
  visaTransitCondition: "Needs a confirmed onward ticket to a third country or region (Hong Kong, Macau, and Taiwan qualify), entering and exiting via China's 65 open ports across 24 permitted provinces.",
  visaHainanCondition: "Covers Hainan Island only, entered directly from abroad.",
  visaUkTemporaryNote: "Temporary unilateral measure for British citizens through 31 December 2026 — other British national passports still need a visa.",
  visaRussiaNote: "Unilateral 30-day notice for ordinary Russian passports runs through 31 December 2027.",
  visaMutualNote: "Your passport enters under a bilateral mutual-exemption treaty — no onward third-country ticket is required.",
  visaNotCoveredTitle: "No visa-free route for this mode",
  visaNotCoveredBody: "{country} is not covered for this entry mode as of {date}. Check an eligible alternative below, or prepare a standard Chinese L tourist visa.",
  visaAlternativeSwitch: "Check this route",
  visaSampleItineraryCta: "View China visa sample itinerary",
  visaErrorMissingCountry: "Choose your passport country to see your China visa-free answer.",
  visaModePlaceholder: "Choose how you arrive",
  visaErrorMissingMode: "Choose how you arrive to see your China visa-free answer.",
  visaPlannerHandOff: "Take these days to the trip planner",

  // 240h Transit Route Validator
  transitSectionTitle: "240-hour route & stay-window check (optional)",
  transitOriginLabel: "Arriving from (Country / Region A)",
  transitPortLabel: "Mainland China entry port",
  transitOnwardLabel: "Next destination after China (Country / Region C)",
  transitArrivalDateLabel: "Planned arrival date (calculates 240h deadline)",
  transitSelectPlaceholder: "Select country or region…",
  transitPortPlaceholder: "Select open entry port…",
  transitRoundTripTitle: "Route fails third-country transit rule",
  transitRoundTripFix: "For 240-hour transit, your flight out of mainland China must go to a different country or region than you arrived from. Routing via Hong Kong, Macau, Taiwan, Japan, or South Korea satisfies the rule.",
  transitWindowLabel: "240-hour window",

  // Trip Planner
  plannerDaysLabel: "Trip length (2–30 days)",
  plannerDaysPlaceholder: "e.g. 10",
  plannerHubLabel: "Starting city / entry hub",
  plannerStyleLabel: "Trip focus",
  plannerDraftButton: "Draft my itinerary",
  plannerWorking: "Drafting…",
  plannerNotReady: "Enter 2–30 days",
  plannerEmptyHint: "Choose your days (2–30), starting city, and trip focus, then press draft.",
  plannerPrivacyLine: "Drafted in your browser; the share link encodes only your days, hub, and focus.",
  plannerRangeError: "The planner drafts trips between 2 and 30 days — enter a whole number in that range.",
  plannerEmptyError: "Enter your trip length (2–30 days) first.",
  plannerSequenceLabel: "City sequence",
  plannerNightsUnit: "nights",
  plannerAdvisoriesTitle: "Practical booking & pacing notes",
  plannerPrintPdf: "Print / Save PDF",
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

const translations: Record<string, Partial<UiStrings>> = {};

export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

export function formatDate(iso: string, language: string): string {
  const value = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(value.getTime())) return iso;
  return new Intl.DateTimeFormat(language || "en", { day: "numeric", month: "long", year: "numeric" }).format(value);
}
