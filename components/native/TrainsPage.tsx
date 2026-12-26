import { SiteFooter, SiteHeader, UpdatedLine, chromeFontClass } from "../site/SiteChrome";
import { ContentSections, FaqList, renderInline } from "./ContentSections";
import { TrainsTool } from "./TrainsTool";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export function TrainsPage({ content, config, route }: NativeRouteProps) {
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
            <p className="lede">{renderInline(content.heroText, "trains-intro")}</p>
            <div className="hero-ctas">
              <a href="#rail-release-calculator">15-day ticket calculator</a>
              <a href="#rail-corridors">Route times &amp; fares</a>
              <a href="#where-to-book-trains">12306 vs. Trip.com</a>
            </div>
          </header>
          <TrainsTool />
          <ContentSections
            sections={content.sections}
            language={config.language}
            extras={{
              "12306-foreigner-tips": (
                <details>
                  <summary className="btn-quiet">Show Chinese term for the 12306 waitlist</summary>
                  <p>Look for <strong lang="zh">候补</strong> (hòubǔ) on 12306.</p>
                </details>
              ),
            }}
          />
          <FaqList faq={content.faq} language={config.language} centred />
        </main>
        <UpdatedLine config={config} />
        <SiteFooter config={config} />
      </div>
    </div>
  );
}
