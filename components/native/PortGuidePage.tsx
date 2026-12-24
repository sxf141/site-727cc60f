// Programmatic 240-hour open port guide page (/ports/[slug]/).
// Renders a pre-filled VisaChecker locked to 240-hour transit + this open port,
// airport arrival counter steps, valid onward routes, and related ports.
import { SiteFooter, SiteHeader, UpdatedLine, chromeFontClass } from "../site/SiteChrome";
import { ContentSections, FaqList, renderInline } from "./ContentSections";
import { VisaChecker } from "./VisaChecker";
import { uiStringsFor } from "@/lib/ui-strings";
import { PSEO_PORTS, getPortBySlug, isIndexedPortSlug } from "@/lib/pseo-data";
import type { NativeRouteProps } from "./registry";

export function PortGuidePage({ content, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language || "en");
  const spec = config.toolSpecs?.find((tool) => tool.id === "visa-checker");
  const slug = route.path.replace(/^\/ports\//, "").replace(/\/$/, "");
  const port = getPortBySlug(slug);
  const otherPorts = PSEO_PORTS.filter((p) => p.slug !== slug && isIndexedPortSlug(p.slug));

  return (
    <div className={chromeFontClass}>
      <div className="cvf-page">
        <a className="skip-link" href="#main">
          {t.skipToContent}
        </a>
        <SiteHeader config={config} currentPath={route.path} />
        <main id="main">
          <section className="container hero" aria-labelledby="page-title">
            <div className="hero-head">
              <p className="fine">
                <a href="/countries/#open-ports">240-hour open ports</a> · {port?.province ?? "Mainland China"}
              </p>
              <h1 id="page-title">{content.h1}</h1>
            </div>
            <div className="hero-lede">
              <p className="lede">{renderInline(content.heroText, "port-hero")}</p>
              <div className="hero-ctas">
                {content.ctas.map((cta) => (
                  <a key={cta.href} href={cta.href}>
                    {cta.label}
                  </a>
                ))}
              </div>
            </div>
            <div className="hero-tool">
              {spec ? (
                <>
                  <VisaChecker
                    spec={spec}
                    strings={t}
                    initialCountry="united-states"
                    initialMode="transit-240"
                    initialPortId={port?.portId ?? "PVG"}
                  />
                  <p className="fine">{t.visaPrivacyLine}</p>
                </>
              ) : null}
            </div>
          </section>

          <ContentSections sections={content.sections} language={config.language} />

          <section className="container page-section" aria-labelledby="other-ports-heading">
            <h2 id="other-ports-heading">Other major 240-hour transit ports in China</h2>
            <ul className="pseo-chip-grid">
              {otherPorts.map((other) => (
                <li key={other.slug}>
                  <a href={`/ports/${other.slug}/`}>
                    {other.city} ({other.code}) — {other.province}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <FaqList faq={content.faq} language={config.language} centred />
        </main>
        <UpdatedLine config={config} />
        <SiteFooter config={config} />
      </div>
    </div>
  );
}
