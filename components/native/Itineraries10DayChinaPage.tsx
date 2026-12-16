// /itineraries/10-day-china-itinerary/ — the 10-day guide. Same family as
// /trip-planner/: site chrome, hero with headline, dated lede and CTAs, then
// the content sections in array order and the FAQ. The hero column holds the
// Beijing photograph (the route's first stop); the mid-page figure sits
// beside the before/after section, where the bookings it shows belong. Every
// word renders from content.itineraries-10-day-china-itinerary untouched.
import { PolicyQuickTable } from "./PolicyQuickTable";
import type { PageImage } from "@/lib/content";
import { ContentSections, FaqList, MediaFigure, renderInline } from "./ContentSections";
import { SiteFooter, SiteHeader, UpdatedLine, chromeFontClass } from "../site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export function Itineraries10DayChinaPage({ content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language || "en");

  const passports = config.toolSpecs?.find(tool => tool.id === "visa-checker")?.inputs.find(input => input.id === "passport-country")?.options;

  const heroImage: PageImage = {
    src: "/images/hero-gate.png",
    alt: "Looking through a red imperial gate pavilion onto the Forbidden City complex in Beijing.",
    caption: "Day two's morning: the Forbidden City, before the hutongs in the afternoon.",
  };

  const media: Record<string, PageImage> = {
    "before-after": {
      src: "/images/passport-desk.png",
      alt: "Passports fanned over boarding passes on a grey fabric surface.",
      caption: "Booking waits for the dated result: nothing is paid for before the check answers.",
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
            <div className="hero-tool">
              <MediaFigure image={heroImage} />
            </div>
            <div className="hero-lede">
              <p className="lede">{renderInline(content.heroText, "hero")}</p>
              <div className="hero-ctas">
                {content.ctas.map((cta) => (
                  <a key={cta.href} href={cta.href}>
                    {cta.label}
                  </a>
                ))}
              </div>
            </div>
          </section>
          <ContentSections sections={content.sections} media={media} extras={passports ? { "at-a-glance": <PolicyQuickTable options={passports} strings={t} /> } : undefined} language={config.language} />
          <FaqList tabular faq={content.faq} language={config.language} centred closing={{ line: "Start from the days your passport really gets.", label: "Check my passport", href: "/" }} />
        </main>
        <UpdatedLine config={config} />
        <SiteFooter config={config} />
      </div>
    </div>
  );
}
