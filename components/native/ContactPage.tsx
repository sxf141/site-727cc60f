// The contact page. One split first screen: headline and the promise of a
// reply on the left, the working form card on the right. Sections below are
// the boundary cards (what to write, what we cannot help with).
import { SiteFooter, SiteHeader, UpdatedLine, chromeFontClass } from "../site/SiteChrome";
import { ContactForm } from "./ContactForm";
import { ContentSections, renderInline } from "./ContentSections";
import type { NativeRouteProps } from "./registry";
import { uiStringsFor } from "@/lib/ui-strings";

export function ContactPage({ route, content, config }: NativeRouteProps) {
  const strings = uiStringsFor(config.language || "en");
  return (
    <div className={chromeFontClass}>
      <div className="cvf-page">
        <a className="skip-link" href="#main">
          {strings.skipToContent}
        </a>
        <SiteHeader config={config} />
        <main id="main">
          <section className="container hero hero--contact">
            <div className="hero-head">
              <h1 id="page-title">{content.h1}</h1>
            </div>
            <div className="hero-tool">
              <ContactForm strings={strings} />
            </div>
            <div className="hero-lede">
              <p className="lede">{renderInline(content.heroText, "hero")}</p>
              {content.ctas.length ? (
                <div className="hero-ctas">
                  {content.ctas.map((cta) => (
                    <a key={cta.href} href={cta.href}>
                      {cta.label}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
          <ContentSections sections={content.sections} language={config.language} />
        </main>
        <UpdatedLine config={config} />
        <SiteFooter config={config} />
      </div>
    </div>
  );
}
