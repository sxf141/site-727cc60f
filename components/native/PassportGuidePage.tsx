// Programmatic passport guide page (/visa-free/[slug]/).
// Renders a pre-filled VisaChecker for that passport, complete eligibility table,
// sample flight routes, FAQ, and internal cross-links to ports and other passports.
import { SiteFooter, SiteHeader, UpdatedLine, chromeFontClass } from "../site/SiteChrome";
import { ContentSections, FaqList, renderInline } from "./ContentSections";
import { VisaChecker } from "./VisaChecker";
import { uiStringsFor } from "@/lib/ui-strings";
import { INDEXED_PSEO_PASSPORT_SLUGS, PSEO_PORTS, getPassportLabel, isIndexedPortSlug } from "@/lib/pseo-data";
import { checkVisaEntry } from "@/lib/visa-policy";
import type { NativeRouteProps } from "./registry";

export function PassportGuidePage({ content, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language || "en");
  const spec = config.toolSpecs?.find((tool) => tool.id === "visa-checker");
  const slug = route.path.replace(/^\/visa-free\//, "").replace(/\/$/, "");
  const direct = checkVisaEntry(slug, "direct-30");
  const transit = checkVisaEntry(slug, "transit-240");
  const initialMode =
    direct.status === "success" && direct.result !== "not-covered"
      ? "direct-30"
      : transit.status === "success" && transit.result !== "not-covered"
        ? "transit-240"
        : "direct-30";

  const relatedPassports = INDEXED_PSEO_PASSPORT_SLUGS.filter((s) => s !== slug).slice(0, 12);
  const featuredPorts = PSEO_PORTS.filter((port) => isIndexedPortSlug(port.slug));

  const sections = slug !== "canada" ? content.sections : content.sections.map((section) => {
    if (section.id !== "eligibility-matrix") return section;
    return {
      ...section,
      body: [
        section.body,
        "**Can you visit Shanghai visa-free from Canada?** Take a week of sightseeing in Shanghai, flying home to Canada afterwards. Keep the flights, hotel and dates the same. What changes if you lose your passport before departure and receive a temporary one?",
        "**Ordinary Canadian passport.** In the [editable passport checker](#check), select Canada and set How you arrive to Direct entry (30-day waiver). Press Check my passport. The result is “30-day unilateral visa-free entry”, with a maximum stay of 30 days and policy validity through [31 December 2028](https://ca.china-embassy.gov.cn/eng/zytz_0/202612/t20261202_12072086.htm). That covers the week of tourism, subject to border inspection.",
        "**Temporary Canadian passport.** Don’t rely on that result. The [Chinese Embassy’s visa-free FAQ, question 7](https://ca.china-embassy.gov.cn/eng/lsyw/VisaFree/VisaFreeEntryA/202506/t20250609_11643310.htm) excludes temporary and emergency documents that are not ordinary passports. The checker asks for the issuing country, so it can’t tell which document you hold.",
        "Before booking, [contact the Chinese embassy or consulate serving your part of Canada](https://ca.china-embassy.gov.cn/eng/lsyw/ConJurisConInfo/202501/t20250102_11525293.htm). Give the exact document name, expiry date, travel dates and purpose. Ask whether China accepts that document for entry, whether you need a visa in advance and whether you can apply with it or must first obtain an ordinary passport.",
        "**Which arrival mode fits the ticket?** Direct entry describes the rule you’re using, not whether the flight is nonstop. If you change planes in Toronto on the way to Shanghai, you’re still visiting China as your destination. A connection in Canada doesn’t turn your stay in Shanghai into transit.",
        "If you’re travelling with family, check each passport separately. A child’s age doesn’t change the waiver requirements. If a companion lives in Canada but travels on another country’s passport, change Canada to that country in the checker. Keep the same arrival mode to see whether the same trip works for both of you.",
        "**Check the dates on the return flight.** Use the date you enter mainland China, not the date you leave Canada. A flight across the Pacific can put those dates a day apart. Under the [embassy’s counting rule, question 10](https://ca.china-embassy.gov.cn/eng/lsyw/VisaFree/VisaFreeEntryA/202506/t20250609_11643310.htm), the next calendar day is day one.",
        "For example, enter Shanghai on 6 May and 7 May is day one. If you extend your holiday, 31 May is day 25 and 5 June is day 30. A flight at 00:30 on 6 June is on day 31, even if you leave your hotel the previous evening. For a planned stay that long, apply for the appropriate visa before travelling.",
        "**What to have ready at the border.** Check that your ordinary passport stays valid throughout the visit. Save your return booking and Shanghai accommodation details offline so you can show where you’ll stay and when you’ll leave. If someone else booked the hotel, keep a copy of the confirmation on your own phone.",
        "The [embassy’s guidance on border checks, question 6](https://ca.china-embassy.gov.cn/eng/lsyw/VisaFree/VisaFreeEntryA/202506/t20250609_11643310.htm) recommends carrying evidence of the purpose of your visit. For a holiday split between Shanghai and another city, a simple itinerary can explain why the first hotel booking covers only part of the trip.",
      ].join("\n\n"),
    };
  });

  const stacked = slug === "united-states" || slug === "canada";
  const checkerFirst = stacked || slug === "new-zealand";
  const breadcrumb = (
    <p className="fine">
      <a href="/countries/">All passports</a> · Entry policy guide
    </p>
  );
  const intro = (
    <div className="hero-lede">
      <p className="lede">{renderInline(content.heroText, "passport-hero")}</p>
      <div className="hero-ctas">
        {content.ctas.map((cta) => (
          <a key={cta.href} href={cta.href}>
            {cta.label}
          </a>
        ))}
      </div>
    </div>
  );

  return (
    <div className={chromeFontClass}>
      <div className="cvf-page">
        <a className="skip-link" href="#main">
          {t.skipToContent}
        </a>
        <SiteHeader config={config} currentPath={route.path} />
        <main id="main">
          <section className={stacked ? "container ss-stack" : checkerFirst ? "container hero hero--home" : "container hero"} aria-labelledby="page-title">
            <div className="hero-head">
              {!checkerFirst && breadcrumb}
              <h1 id="page-title">{content.h1}</h1>
              {slug === "canada" && <span className="fine">For tourism with an ordinary Canadian passport, choose Direct entry.</span>}
              {slug === "united-states" && <span className="fine">Check how you’ll arrive.</span>}
            </div>
            {!checkerFirst && intro}
            <div className={slug === "canada" ? "hero-tool ss-flow" : "hero-tool"}>
              {spec ? (
                <>
                  <VisaChecker
                    spec={spec}
                    strings={t}
                    headingAfterForm={slug === "canada"}
                    initialCountry={slug}
                    initialMode={initialMode}
                  />
                  <p className="fine">{t.visaPrivacyLine}</p>
                </>
              ) : null}
            </div>
            {checkerFirst && (
              <div className="hero-rest">
                {breadcrumb}
                {intro}
              </div>
            )}
          </section>

          <ContentSections sections={sections} language={config.language} />

          <section className="container page-section" aria-labelledby="popular-ports-heading">
            <h2 id="popular-ports-heading">Popular 240-hour transit entry ports</h2>
            <ul className="pseo-chip-grid">
              {featuredPorts.map((port) => (
                <li key={port.slug}>
                  <a href={`/ports/${port.slug}/`}>
                    {port.city} ({port.code})
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className="container page-section" aria-labelledby="related-passports-heading">
            <h2 id="related-passports-heading">Compare other passport rules</h2>
            <ul className="pseo-chip-grid">
              {relatedPassports.map((other) => (
                <li key={other}>
                  <a href={`/visa-free/${other}/`}>{getPassportLabel(other) ?? other}</a>
                </li>
              ))}
              <li>
                <a href="/countries/">View all 65 passport guides →</a>
              </li>
            </ul>
          </section>

          <FaqList faq={content.faq} language={config.language} centred />
        </main>
        <UpdatedLine config={config} />
        <SiteFooter config={config} />
      </div>
    </div>
  );
}
