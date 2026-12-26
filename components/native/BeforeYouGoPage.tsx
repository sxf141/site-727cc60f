// /before-you-go/ — China Arrival Readiness Kit.
// Combines the interactive pre-departure checklist, eSIM vs. VPN recommender,
// China app swap reference, and complete Alipay / WeChat Pay walkthrough.
import { SiteFooter, SiteHeader, UpdatedLine, chromeFontClass } from "../site/SiteChrome";
import { ContentSections, FaqList, renderInline } from "./ContentSections";
import { ReadinessKit } from "./ReadinessKit";
import { SurvivalCardsTool } from "./SurvivalCardsTool";
import { PaymentQrDiagram } from "./PaymentQrDiagram";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export function BeforeYouGoPage({ content, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language || "en");

  return (
    <div className={chromeFontClass}>
      <div className="cvf-page">
        <a className="skip-link" href="#main">
          {t.skipToContent}
        </a>
        <SiteHeader config={config} currentPath={route.path} />
        <main id="main">
          <header className="container page-section">
            <h1>{content.h1}</h1>
            <p className="lede">{renderInline(content.heroText, "byg-intro")}</p>
            <div className="hero-ctas">
              <a href="#readiness-checklist">15-step checklist</a>
              <a href="#survival-cards">Allergy &amp; taxi cards</a>
              <a href="#connectivity-tool">eSIM vs. VPN tool</a>
              <a href="#china-apps">App swap guide</a>
              <a href="#before-departure">Alipay &amp; WeChat Pay setup</a>
            </div>
          </header>

          <ReadinessKit />

          <SurvivalCardsTool />

          <section className="container page-section" aria-label="Merchant QR vs Personal Transfer QR diagram">
            <PaymentQrDiagram />
          </section>

          <ContentSections sections={content.sections} language={config.language} />
          <FaqList faq={content.faq} language={config.language} centred />
        </main>
        <UpdatedLine config={config} />
        <SiteFooter config={config} />
      </div>
    </div>
  );
}
