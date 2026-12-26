// Programmatic passport guide page (/visa-free/[slug]/).
// Renders a pre-filled VisaChecker for that passport, complete eligibility table,
// sample flight routes, FAQ, and internal cross-links to ports and other passports.
import { SiteFooter, SiteHeader, UpdatedLine, chromeFontClass } from "../site/SiteChrome";
import { ContentSections, FaqList, renderInline } from "./ContentSections";
import { VisaChecker } from "./VisaChecker";
import { uiStringsFor } from "@/lib/ui-strings";
import { INDEXED_PSEO_PASSPORT_SLUGS, PSEO_PORTS, getPassportLabel, isIndexedPortSlug } from "@/lib/pseo-data";
import { checkVisaEntry } from "@/lib/visa-policy";
import type { NativeRouteProps } from "./registry";

export function PassportGuidePage({ content, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language || "en");
  const spec = config.toolSpecs?.find((tool) => tool.id === "visa-checker");
  const slug = route.path.replace(/^\/visa-free\//, "").replace(/\/$/, "");
  const direct = checkVisaEntry(slug, "direct-30");
  const transit = checkVisaEntry(slug, "transit-240");
  const initialMode =
    direct.status === "success" && direct.result !== "not-covered"
      ? "direct-30"
      : transit.status === "success" && transit.result !== "not-covered"
        ? "transit-240"
        : "direct-30";

  const relatedPassports = INDEXED_PSEO_PASSPORT_SLUGS.filter((s) => s !== slug).slice(0, 12);
  const featuredPorts = PSEO_PORTS.filter((port) => isIndexedPortSlug(port.slug));

  const stacked = slug === "united-states" || slug === "canada";
  const checkerFirst = stacked || slug === "new-zealand";
  const breadcrumb = (
    <p className="fine">
      <a href="/countries/">All passports</a> · Entry policy guide
    </p>
  );
  const intro = (
    <div className="hero-lede">
      <p className="lede">{renderInline(content.heroText, "passport-hero")}</p>
      <div className="hero-ctas">
        {content.ctas.map((cta) => (
          <a key={cta.href} href={cta.href}>
            {cta.label}
          </a>
        ))}
      </div>
    </div>
  );

  return (
    <div className={chromeFontClass}>
      <div className="cvf-page">
        <a className="skip-link" href="#main">
          {t.skipToContent}
        </a>
        <SiteHeader config={config} currentPath={route.path} />
        <main id="main">
          <section className={stacked ? "container ss-stack" : checkerFirst ? "container hero hero--home" : "container hero"} aria-labelledby="page-title">
            <div className="hero-head">
              {!checkerFirst && breadcrumb}
              <h1 id="page-title">{content.h1}</h1>
              {slug === "canada" && <span className="fine">For tourism, choose Direct entry.</span>}
              {slug === "united-states" && <span className="fine">Check how you’ll arrive.</span>}
            </div>
            {!checkerFirst && intro}
            <div className="hero-tool">
              {spec ? (
                <>
                  <VisaChecker
                    spec={spec}
                    strings={t}
                    headingAfterForm={slug === "canada"}
                    initialCountry={slug}
                    initialMode={initialMode}
                  />
                  <p className="fine">{t.visaPrivacyLine}</p>
                </>
              ) : null}
            </div>
            {checkerFirst && (
              <div className="hero-rest">
                {breadcrumb}
                {intro}
              </div>
            )}
          </section>

          <ContentSections sections={content.sections} language={config.language} />

          <section className="container page-section" aria-labelledby="popular-ports-heading">
            <h2 id="popular-ports-heading">Popular 240-hour transit entry ports</h2>
            <ul className="pseo-chip-grid">
              {featuredPorts.map((port) => (
                <li key={port.slug}>
                  <a href={`/ports/${port.slug}/`}>
                    {port.city} ({port.code})
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className="container page-section" aria-labelledby="related-passports-heading">
            <h2 id="related-passports-heading">Compare other passport rules</h2>
            <ul className="pseo-chip-grid">
              {relatedPassports.map((other) => (
                <li key={other}>
                  <a href={`/visa-free/${other}/`}>{getPassportLabel(other) ?? other}</a>
                </li>
              ))}
              <li>
                <a href="/countries/">View all 65 passport guides →</a>
              </li>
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
