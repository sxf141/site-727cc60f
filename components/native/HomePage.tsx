// Home: choose a destination, then check entry and plan the route.
import { SiteFooter, SiteHeader, chromeFontClass } from "../site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import { Place, PhotoCredits } from "./ChinaPlaces";
import { VisaChecker } from "./VisaChecker";
import { TripPlannerTool } from "./TripPlannerTool";
import { ContentSections, FaqList, renderInline } from "./ContentSections";

export function HomePage({ content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language || "en");
  const spec = config.toolSpecs?.find((tool) => tool.id === "visa-checker");
  const plannerSpec = config.toolSpecs?.find((tool) => tool.id === "trip-planner");
  return (
    <div className={chromeFontClass}>
      <div className="cvf-page">
        <a className="skip-link" href="#main">
          {t.skipToContent}
        </a>
        <SiteHeader config={config} />
        <main id="main">
          <section className="container hero hero--home" aria-labelledby="page-title">
            <div className="travel-intro">
              <h1 id="page-title">{content.h1}</h1>
              <div className="hero-lede" id="why-this-site">
                <p className="lede">{renderInline(content.heroText, "hero")}</p>
              </div>
              <div className="hero-ctas">
                <a className="home-check-jump" href="#check">Check entry rules</a>
                {content.ctas.map((cta) => <a key={cta.href} href={cta.href}>{cta.label}</a>)}
              </div>
            </div>
            <div className="hero-tool">
              {spec ? (
                <>
                  <VisaChecker spec={spec} strings={t} />
                  <p className="fine">{t.visaPrivacyLine}</p>
                </>
              ) : null}
            </div>
            <div className="home-selection">
              <Place id="mutianyu" />
              <Place id="warriors" />
              <Place id="li-river" />
              <PhotoCredits />
            </div>
          </section>
          <section id="how-it-works" className="container home-steps" aria-labelledby="check-steps-title">
            <h2 id="check-steps-title">How the check works</h2>
            <ol className="steps-list">
              <li>Check your passport and arrival mode.</li>
              <li>If eligible, follow the planner link in your result.</li>
              <li>Adjust your stay in the planner, opened pre-filled with your maximum days.</li>
            </ol>
          </section>
          <ContentSections
            sections={content.sections}
            language={config.language}
            extras={{ "policy-summary": <p><a href="/itineraries/10-day-china-itinerary/#passport-reference">Compare entry routes for all 12 passports</a></p> }}
          />
          {plannerSpec ? (
            <section className="page-section planner-home" aria-labelledby="plan-home-title">
              <div className="container">
                <h2 id="plan-home-title">{plannerSpec.title}</h2>
                <TripPlannerTool spec={plannerSpec} strings={t} heading={false} />
              </div>
            </section>
          ) : null}
          <div className="home-faq">
            <FaqList faq={content.faq} language={config.language} centred />
            <p className="container"><a href="#check">Back to the passport check</a></p>
          </div>
        </main>
        <SiteFooter config={config} policyDateInBody />
      </div>
    </div>
  );
}
