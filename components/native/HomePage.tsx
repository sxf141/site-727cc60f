// Home: choose a destination, then check entry and plan the route.
import { SiteFooter, SiteHeader, chromeFontClass } from "../site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import { HeroTool } from "../Layout";
import { Place, PhotoCredits } from "./ChinaPlaces";
import { VisaChecker } from "./VisaChecker";
import { TripPlannerTool } from "./TripPlannerTool";
import { ContentSections, FaqList, renderInline } from "./ContentSections";

const DEFAULT_PASSPORT_BY_LOCALE: Record<string, string> = {
  de: "germany",
  fr: "france",
  es: "spain",
  ja: "japan",
  ko: "south-korea",
};

export function HomePage({ content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language || "en");
  const spec = config.toolSpecs?.find((tool) => tool.id === "visa-checker");
  const plannerSpec = config.toolSpecs?.find((tool) => tool.id === "trip-planner");
  const defaultPassport = DEFAULT_PASSPORT_BY_LOCALE[config.language || "en"] ?? "united-states";
  return (
    <div className={chromeFontClass}>
      <div className="cvf-page">
        <a className="skip-link" href="#main">
          {t.skipToContent}
        </a>
        <SiteHeader config={config} />
        <main id="main">
          <HeroTool id="page" title={content.h1} intro={
            <div className="travel-intro">
              <div className="hero-lede" id="why-this-site">
                <p className="lede">{renderInline(content.heroText, "hero")}</p>
              </div>
              <div className="hero-ctas">
                <a className="home-check-jump" href="#check">Check entry rules</a>
                {content.ctas.map((cta) => <a key={cta.href} href={cta.href}>{cta.label}</a>)}
              </div>
            </div>
          }>
              {spec ? (
                <>
                  <VisaChecker spec={spec} strings={t} initialCountry={defaultPassport} />
                  <p className="fine">{t.visaPrivacyLine}</p>
                </>
              ) : null}
          </HeroTool>
          <section className="ss-feature ss-flow" aria-labelledby="page-title">
              <Place id="mutianyu" />
              <Place id="warriors" />
              <Place id="li-river" />
              <PhotoCredits />
          </section>
          <section id="how-it-works" className="container home-steps ss-lines" aria-labelledby="check-steps-title">
            <h2 id="check-steps-title">How the check works</h2>
            <p>ChinaTips checks ordinary passports, so use the country that issued your travel document, not your country of residence.</p>
            <ol className="steps-list">
              <li>Check your passport and arrival mode.</li>
              <li>If eligible, follow the planner link in your result.</li>
              <li>Adjust your stay in the planner, opened pre-filled with your maximum days.</li>
            </ol>
          </section>
          <ContentSections
            sections={content.sections}
            language={config.language}
            extras={{ "policy-summary": <p><a href="/itineraries/10-day-china-itinerary/#passport-reference">Compare entry routes across all passports</a></p> }}
          />
          {plannerSpec ? (
            <section className="page-section planner-home" aria-labelledby="plan-home-title">
              <div className="container">
                <div className="ss-lines"><h2 id="plan-home-title">{plannerSpec.title}</h2></div>
                <TripPlannerTool spec={plannerSpec} strings={t} heading={false} />
              </div>
            </section>
          ) : null}
          <div className="home-faq">
            <FaqList faq={content.faq} language={config.language} centred />
            <div className="ss-lines"><p><a href="#check">Back to the passport check</a></p></div>
          </div>
        </main>
        <SiteFooter config={config} policyDateInBody />
      </div>
    </div>
  );
}
