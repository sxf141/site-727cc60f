// Home: passport decision first, then the policy summary and next steps.
import { SiteFooter, SiteHeader, chromeFontClass } from "../site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import { VisaChecker } from "./VisaChecker";
import { TripPlannerTool } from "./TripPlannerTool";
import { ContentSections, renderInline } from "./ContentSections";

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
            <div className="hero-head">
              <h1 id="page-title">{content.h1}</h1>
            </div>
            <div className="hero-lede" id="why-this-site">
              <p className="lede">{renderInline(content.heroText, "hero")}</p>
            </div>
            <div className="hero-tool" id="how-it-works">{spec ? <VisaChecker spec={spec} strings={t} /> : null}</div>
            <div className="hero-rest">
              <div className="hero-ctas">
                {content.ctas.map((cta) => (
                  <a key={cta.href} href={cta.href}>
                    {cta.label}
                  </a>
                ))}
              </div>
            </div>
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
                <nav className="hero-ctas" aria-label="Trip planning resources">
                  <a href="/itineraries/10-day-china-itinerary/#day-by-day">See the day-by-day itinerary</a>
                  <a href="/trip-planner/#common-questions">Trip planner FAQ</a>
                  <a href="/terms/#using-the-tools">What the tools cost</a>
                  <a href="#check">Back to the passport check</a>
                </nav>
              </div>
            </section>
          ) : null}
        </main>
        <SiteFooter config={config} policyDateInBody />
      </div>
    </div>
  );
}
