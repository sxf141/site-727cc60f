// Privacy policy: a plain legal document. One reading column, sections in
// the approved order, items as plainly-titled paragraphs (not cards), and
// links into the tools where the prose names them.
import { SiteFooter, SiteHeader, UpdatedLine, chromeFontClass } from "../site/SiteChrome";
import { ContentSections, renderInline } from "./ContentSections";
import type { NativeRouteProps } from "./registry";
import { uiStringsFor } from "@/lib/ui-strings";

export function PrivacyPage({ route, content, config }: NativeRouteProps) {
  const strings = uiStringsFor(config.language || "en");
  return (
    <div className={chromeFontClass}>
      <div className="cvf-page">
        <a className="skip-link" href="#main">
          {strings.skipToContent}
        </a>
        <SiteHeader config={config} />
        <main id="main">
          <div className="container doc">
            <h1 id="page-title">{content.h1}</h1>
            <p className="lede">{renderInline(content.heroText, "hero", true)}</p>
            <ContentSections sections={content.sections} language={config.language} mode="doc" />
            {content.ctas.length ? (
              <div className="doc-ctas">
                {content.ctas.map((cta) => (
                  <a key={cta.href} href={cta.href}>
                    {cta.label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </main>
        <UpdatedLine config={config} />
        <SiteFooter config={config} />
      </div>
    </div>
  );
}
