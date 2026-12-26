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

const FEATURED_HOME_PASSPORTS = [
  { slug: "united-states", label: "United States (240h transit)" },
  { slug: "united-kingdom", label: "United Kingdom (30d)" },
  { slug: "canada", label: "Canada (30d)" },
  { slug: "australia", label: "Australia (30d)" },
  { slug: "new-zealand", label: "New Zealand (30d)" },
  { slug: "germany", label: "Germany (30d)" },
  { slug: "france", label: "France (30d)" },
  { slug: "japan", label: "Japan (30d)" },
  { slug: "singapore", label: "Singapore (30d treaty)" },
  { slug: "india", label: "India (visa rules)" },
];

const FEATURED_HOME_PORTS = [
  { slug: "shanghai-pvg", label: "Shanghai Pudong (PVG)" },
  { slug: "beijing-pek", label: "Beijing Capital (PEK)" },
  { slug: "beijing-pkx", label: "Beijing Daxing (PKX)" },
  { slug: "guangzhou-can", label: "Guangzhou Baiyun (CAN)" },
  { slug: "hong-kong-west-kowloon", label: "Hong Kong West Kowloon HSR" },
  { slug: "chengdu-tfu", label: "Chengdu Tianfu (TFU)" },
];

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
            extras={{ "policy-summary": <p><a href="/countries/#transit-zone-map">Explore the interactive 24-province transit map &amp; passport directory</a></p> }}
          />
          {(config.language || "en") === "en" ? (
            <section className="container page-section" aria-labelledby="home-guides-hub">
              <h2 id="home-guides-hub">Popular passport rules, 240-hour open ports &amp; arrival tools</h2>
              <p className="fine">
                Jump straight to a dedicated passport guide, 240-hour transit port walkthrough, or essential pre-departure tool.
              </p>
              <ul className="pseo-chip-grid" style={{ marginTop: "12px" }}>
                {FEATURED_HOME_PASSPORTS.map((item) => (
                  <li key={item.slug}>
                    <a href={`/visa-free/${item.slug}/`}>{item.label}</a>
                  </li>
                ))}
                {FEATURED_HOME_PORTS.map((port) => (
                  <li key={port.slug}>
                    <a href={`/ports/${port.slug}/`}>{port.label}</a>
                  </li>
                ))}
                <li>
                  <a href="/before-you-go/">Alipay, WeChat Pay &amp; allergy cards</a>
                </li>
                <li>
                  <a href="/arrival-card/">NIA Digital Arrival Card guide</a>
                </li>
                <li>
                  <a href="/trains/">12306 high-speed rail calculator</a>
                </li>
                <li>
                  <a href="/budget/">China trip budget calculator</a>
                </li>
                <li>
                  <a href="/countries/#transit-zone-map">24-province transit map →</a>
                </li>
              </ul>
            </section>
          ) : null}
          {plannerSpec ? (
            <section className="page-section planner-home" aria-labelledby="plan-home-title">
              <div className="container">
                <div className="ss-lines"><h2 id="plan-home-title">{plannerSpec.title}</h2></div>
                <TripPlannerTool spec={plannerSpec} strings={(config.language || "en") === "en" ? { ...t, plannerDaysLabel: "Trip length in days (2–30)" } : t} heading={false} />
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
