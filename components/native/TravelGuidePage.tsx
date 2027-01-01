import { SiteFooter, SiteHeader, chromeFontClass } from "../site/SiteChrome";
import { ContentSections, FaqList, renderInline } from "./ContentSections";
import { CHECKED_AT_DISPLAY, CHECKED_AT_ISO } from "@/lib/visa-policy";
import type { NativeRouteProps } from "./registry";

export function TravelGuidePage({ content, config, route }: NativeRouteProps) {
  return (
    <div className={chromeFontClass}>
      <div className="cvf-page">
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteHeader config={config} />
        <main id="main">
          <header className="container page-section">
            <h1>{content.h1}</h1>
            {content.sections.some(section => section.id === "check-the-local-instructions") ? (
              <div className="ss-flow"><p className="lede">{renderInline(content.heroText, 'guide-intro')}</p></div>
            ) : <p className="lede">{renderInline(content.heroText, 'guide-intro')}</p>}
            {route.path === "/about/" && config.language === "en" ? (
              <p>
                {route.lastModified && <>
                  Page last updated: <time dateTime={route.lastModified}>{new Date(route.lastModified).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" })}</time>
                  <br />
                </>}
                Policy record last checked: <time dateTime={CHECKED_AT_ISO}>{CHECKED_AT_DISPLAY}</time>
              </p>
            ) : <p>Updated <time dateTime={route.lastModified}>{route.lastModified}</time></p>}
          </header>
          <ContentSections sections={content.sections} language={config.language} />
          <FaqList faq={content.faq} language={config.language} centred />
        </main>
        <SiteFooter config={config} />
      </div>
    </div>
  );
}
