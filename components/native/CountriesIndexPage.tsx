// /countries/ — Passport & Open Port directory hub.
// Preserves all editorial comparison sections and exposes clean internal links
// to all 65 individual passport guides (/visa-free/[slug]/) and 15 major
// 240-hour open port guides (/ports/[slug]/).
import { SiteFooter, SiteHeader, UpdatedLine, chromeFontClass } from "../site/SiteChrome";
import { ContentSections, FaqList, renderInline } from "./ContentSections";
import { TransitZoneMap } from "./TransitZoneMap";
import { uiStringsFor } from "@/lib/ui-strings";
import { PSEO_PASSPORT_SLUGS, PSEO_PORTS, getPassportLabel } from "@/lib/pseo-data";
import { checkVisaEntry } from "@/lib/visa-policy";
import type { NativeRouteProps } from "./registry";

export function CountriesIndexPage({ content, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language || "en");

  const passportCards = PSEO_PASSPORT_SLUGS.map((slug) => {
    const label = getPassportLabel(slug) ?? slug;
    const direct = checkVisaEntry(slug, "direct-30");
    const transit = checkVisaEntry(slug, "transit-240");
    let badge = "Visa required";
    let tone: "ok" | "transit" | "ink" = "ink";
    if (direct.status === "success" && direct.result !== "not-covered") {
      badge = direct.result === "mutual" ? "30d bilateral" : "30d visa-free";
      tone = "ok";
    } else if (transit.status === "success" && transit.result !== "not-covered") {
      badge = "240h transit";
      tone = "transit";
    }
    return { slug, label, badge, tone };
  });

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
            <p className="lede">{renderInline(content.heroText, "countries-intro")}</p>
            <p className="fine">
              Updated <time dateTime={route.lastModified}>{route.lastModified}</time>
            </p>
          </header>

          <TransitZoneMap />

          <section className="container page-section" id="passport-directory" aria-labelledby="passport-dir-title">
            <h2 id="passport-dir-title">Visa-free guides by passport ({passportCards.length} countries)</h2>
            <p className="section-body">
              Select your passport for a dedicated entry summary, 240-hour transit route validator, and official notice links.
            </p>
            <ul className="pseo-dir-grid">
              {passportCards.map((item) => (
                <li key={item.slug}>
                  <a href={`/visa-free/${item.slug}/`} className="pseo-dir-card">
                    <span className="pseo-dir-name">{item.label}</span>
                    <span className={`pseo-badge pseo-badge--${item.tone}`}>{item.badge}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className="container page-section" id="open-ports" aria-labelledby="ports-dir-title">
            <h2 id="ports-dir-title">Major 240-hour visa-free transit ports ({PSEO_PORTS.length} guides)</h2>
            <p className="section-body">
              Entering mainland China on 240-hour transit? Check counter steps, city rail transfers, and valid third-country routes by port.
            </p>
            <ul className="pseo-dir-grid">
              {PSEO_PORTS.map((port) => (
                <li key={port.slug}>
                  <a href={`/ports/${port.slug}/`} className="pseo-dir-card">
                    <span className="pseo-dir-name">
                      {port.city} ({port.code})
                    </span>
                    <span className="pseo-badge pseo-badge--transit">{port.province}</span>
                  </a>
                </li>
              ))}
            </ul>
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
