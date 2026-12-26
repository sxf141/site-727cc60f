// /trip-planner/ — the planner page. Same counter-window card family as the
// checker: the visitor's visa-free days go in, the day-by-day draft lands
// in the card with a city sequence and a share link. The sections below
// render from content.trip-planner.sections in array order: how the draft
// works, the route templates, a worked example, and
// the plainly-titled limits.
import { ContentSections, FaqList, renderInline } from "./ContentSections";
import { SiteFooter, SiteHeader, UpdatedLine, chromeFontClass } from "../site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import { TripPlannerTool } from "./TripPlannerTool";

export function TripPlannerPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language || "en");
  const spec = config.toolSpecs?.find((tool) => tool.id === "trip-planner");

  const extras = {
    "money-basics": (
      <div className="reading-col ss-flow">
        <p>Before you fly, <a href="/before-you-go/">set up a payment app and choose a cash backup</a>.</p>
        <p>
          See the full <a href="/itineraries/10-day-china-itinerary/">China itinerary</a> or{" "}
          <a href="#plan">enter your own trip length in the planner</a>.
        </p>
      </div>
    ),
  };

  return (
    <div className={chromeFontClass}>
      <div className="cvf-page">
        <a className="skip-link" href="#main">
          {t.skipToContent}
        </a>
        <SiteHeader config={config} />
        <main id="main">
          <section className="container hero hero--planner" aria-labelledby="page-title">
            <div className="hero-head">
              <h1 id="page-title">{content.h1}</h1>
              <div className="hero-ctas">
                {content.ctas.filter((cta) => cta.href !== "#plan").map((cta) => (
                  <a key={cta.href} href={cta.href}>
                    {cta.label}
                  </a>
                ))}
              </div>
            </div>
            <div className="hero-tool">{spec ? <TripPlannerTool spec={spec} strings={t} /> : null}</div>
            <div className="hero-lede">
              <p className="lede">{renderInline(content.heroText, "hero")}</p>
              <p className="fine">{(config.language || "en") === "en" ? "Drafted in your browser." : t.plannerPrivacyLine}</p>
            </div>
          </section>
          <ContentSections sections={content.sections} extras={extras} language={config.language} />
          <FaqList tabular faq={content.faq} language={config.language} closing={{ line: "Your day count is all the planner needs.", label: "Draft my itinerary", href: "#plan" }} />
        </main>
        <UpdatedLine config={config} />
        <SiteFooter config={config} />
      </div>
    </div>
  );
}
