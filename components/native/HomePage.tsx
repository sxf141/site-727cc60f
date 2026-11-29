// / — the home page. The visitor's one job sits on the first screen:
// headline asking their question on the left, the working checker card on
// the right, the answer stamped in place. Below, the page's sections render
// from content.home.sections in array order: the counter steps, the dated
// policy table (the factual anchor), and the quiet destination photograph
// beside why the site exists.
import type { PageImage } from "@/lib/content";
import { renderInline } from "./ContentSections";
import { ContentSections, FaqList } from "./ContentSections";
import { SiteFooter, SiteHeader, chromeFontClass } from "../site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import { VisaChecker } from "./VisaChecker";

export function HomePage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language || "en");
  const spec = config.toolSpecs?.find((tool) => tool.id === "visa-checker");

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
          />
          <FaqList faq={content.faq} language={config.language} />
        </main>
        <SiteFooter config={config} />
      </div>
    </div>
  );
}
