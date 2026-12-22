import { SiteFooter, SiteHeader, UpdatedLine, chromeFontClass } from "../site/SiteChrome";
import { ContentSections, FaqList, renderInline } from "./ContentSections";
import { BudgetCalculator } from "./BudgetCalculator";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export function BudgetPage({ content, config, route }: NativeRouteProps) {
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
            <p className="lede">{renderInline(content.heroText, "budget-intro")}</p>
            <div className="hero-ctas">
              <a href="#budget-estimator">Cost calculator</a>
              <a href="/before-you-go/">Alipay &amp; WeChat Pay guide</a>
              <a href="/trip-planner/">Draft itinerary</a>
            </div>
          </header>
          <BudgetCalculator />
          <ContentSections sections={content.sections} language={config.language} />
          <FaqList faq={content.faq} language={config.language} centred />
        </main>
        <UpdatedLine config={config} />
        <SiteFooter config={config} />
      </div>
    </div>
  );
}
