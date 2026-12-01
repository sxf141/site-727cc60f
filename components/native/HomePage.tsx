// / — the home page. The visitor's one job sits on the first screen:
// headline asking their question on the left, the working checker card on
// the right, the answer stamped in place. Below, the page's sections render
// from content.home.sections in array order: the counter steps, the dated
// policy table (the factual anchor, now carrying the filterable per-passport
// quick reference inside it), and the quiet destination photograph beside
// why the site exists. The trip planner's working card follows the sections,
// so a visitor can turn their stamped days into a draft without leaving /.
import type { PageImage } from "@/lib/content";
import { renderInline } from "./ContentSections";
import { ContentSections, FaqList } from "./ContentSections";
import { SiteFooter, SiteHeader, chromeFontClass } from "../site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import { VisaChecker } from "./VisaChecker";
import { TripPlannerTool } from "./TripPlannerTool";
import { PolicyQuickTable } from "./PolicyQuickTable";

export function HomePage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language || "en");
  const spec = config.toolSpecs?.find((tool) => tool.id === "visa-checker");
  const plannerSpec = config.toolSpecs?.find((tool) => tool.id === "trip-planner");
  const countryOptions = spec?.inputs.find((input) => input.id === "passport-country")?.options ?? [];

  // First-screen budget: the lede beside the tool is the question and the
  // how-to; the rest of the approved heroText (what the answer gives, the
  // trip-planner, contact and policy pointers) closes the hero under the
  // tool card, below the first screen's working region.
  const restFrom = content.heroText.indexOf("You get the applicable exemption");
  const heroLede = restFrom > 0 ? content.heroText.slice(0, restFrom).trimEnd() : content.heroText;
  const heroRest = restFrom > 0 ? content.heroText.slice(restFrom) : "";

  // The composition's one media moment: the place the rules lead to.
  const media: Record<string, PageImage> = {
    "why-this-site": {
      src: "/images/shanghai-skyline.png",
      alt: "The Shanghai skyline across the river at dusk, tower lights coming on.",
      caption: "Shanghai — where most first visa-free trips finish.",
    },
  };

  // The quick reference hangs inside the policy-at-a-glance section, fed by
  // the same passport list the checker offers, so the two never drift.
  const quickTable = countryOptions.length ? <PolicyQuickTable options={countryOptions} strings={t} /> : null;

  return (
    <div className={chromeFontClass}>
      <div className="cvf-page">
        <a className="skip-link" href="#main">
          {t.skipToContent}
        </a>
        <SiteHeader config={config} />
        <main id="main">
          <section className="container hero" aria-labelledby="page-title">
            <div className="hero-head">
              <h1 id="page-title">{content.h1}</h1>
            </div>
            <div className="hero-tool">{spec ? <VisaChecker spec={spec} strings={t} /> : null}</div>
            <div className="hero-lede">
              <p className="lede">{renderInline(heroLede, "hero")}</p>
              <div className="hero-ctas">
                {content.ctas.map((cta) => (
                  <a key={cta.href} href={cta.href}>
                    {cta.label}
                  </a>
                ))}
              </div>
            </div>
            {heroRest ? (
              <div className="hero-rest">
                <p>{renderInline(heroRest, "hero-rest")}</p>
              </div>
            ) : null}
          </section>
          <ContentSections
            sections={content.sections}
            media={media}
            language={config.language}
            pairings={[["how-it-works", "policy-summary"]]}
            extras={quickTable ? { "policy-summary": quickTable } : undefined}
          />
          {plannerSpec ? (
            <section className="page-section planner-home" aria-labelledby="plan-home-title">
              <div className="container">
                <h2 id="plan-home-title">{plannerSpec.title}</h2>
                <TripPlannerTool spec={plannerSpec} strings={t} heading={false} />
              </div>
            </section>
          ) : null}
          <FaqList faq={content.faq} language={config.language} centred closing={{ line: "Your visa-free days are one check away.", label: "Check my passport", href: "#check" }} />
        </main>
        <SiteFooter config={config} />
      </div>
    </div>
  );
}
