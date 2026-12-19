// The site's chrome: header and footer, rendered by every page.
//
// The header is the stamp counter's front desk: brand left, the visitor-job
// links grouped beside it, the outlined action on the far right. On a phone
// the nav folds into one menu. The footer is the ink page edge: brand, the
// independence note, the link groups and the dated smallprint, with the
// seal mark.
//
// The header reads the live pathname itself (usePathname), so aria-current
// is right on every page without the page passing anything; a currentPath
// prop exists only as an override. The chrome is a client component for
// that hook alone; everything it renders is content the server knows.
"use client";

import { usePathname } from "next/navigation";
import type { SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import { chromeFontClass } from "./fonts";

export { chromeFontClass };

/** Site-local path normalizer (kept here, not in lib/site-config, so the
 * client chrome never imports that module). "/" keeps its own form; any
 * other path gets its trailing slash, matching the served routes. */
function normalizeRoutePath(path: string): string {
  const withRoot = path.startsWith("/") ? path : `/${path}`;
  return withRoot === "/" || withRoot === "" ? "/" : withRoot.endsWith("/") ? withRoot : `${withRoot}/`;
}

export function SiteHeader({
  config,
  currentPath,
}: {
  config: SiteConfig;
  /** Optional override for the current path; when left out the header
   * reads the real pathname, so aria-current never depends on the page. */
  currentPath?: string;
}) {
  const pathname = usePathname();
  const current = normalizeRoutePath(currentPath ?? pathname ?? "/");
  const t = uiStringsFor(config.language || "en");
  const isCurrent = (href: string) => normalizeRoutePath(href) === current;
  const isLocaleHome = config.locales?.some(({ code }) => isCurrent(`/${code}/`));
  const checkHref = isLocaleHome ? "#check" : "/#check";
  const links = [...(config.nav ?? []), { label: t.contactNavLink, href: "/contact/" }];

  const navList = (
    <ul>
      {links.map((link) => (
        <li key={link.href}>
          <a href={link.href} aria-current={isCurrent(link.href) ? "page" : undefined}>
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <header className="site-header">
      <div className="container header-row">
        <a className="brand" href="/">
          <img src={config.brandLogo || "/brand/logo.svg"} alt={config.brandName} width={30} height={30} />
          <span>{config.brandName}</span>
        </a>
        <nav className="site-nav" aria-label={t.navLabel}>
          {navList}
        </nav>
        <a className="btn btn-secondary header-action" href={checkHref}>
          {t.headerAction}
        </a>
        <details className="nav-menu">
          <summary aria-label={t.menuOpen}>
            <span className="menu-bars" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </summary>
          <div className="nav-menu-panel">
            {navList}
            <a
              className="btn btn-secondary"
              href={checkHref}
              onClick={(event) => {
                if (isLocaleHome) event.currentTarget.closest("details")?.removeAttribute("open");
              }}
            >
              {t.headerAction}
            </a>
          </div>
        </details>
      </div>
    </header>
  );
}

/** The page's freshness line: "Last updated" with a machine-readable date,
 * rendered above the footer on the content pages. The home page instead
 * stamps its policy table with the record's own checked date. */
export function UpdatedLine({ config }: { config: SiteConfig }) {
  const t = uiStringsFor(config.language || "en");
  return (
    <p className="doc-updated container">
      {t.updatedLabel} <time dateTime={t.updatedIso}>{t.updatedDate}</time>
    </p>
  );
}

export function SiteFooter({ config, policyDateInBody = false }: { config: SiteConfig; policyDateInBody?: boolean }) {
  const t = uiStringsFor(config.language || "en");
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <a className="brand brand--footer" href="/">
            <img src={config.brandLogo || "/brand/logo.svg"} alt={config.brandName} width={30} height={30} />
            <span>{config.brandName}</span>
            <span className="footer-seal" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 22 22">
                <circle cx="11" cy="11" r="9.5" fill="none" stroke="#A82A26" strokeWidth="2" />
                <circle cx="11" cy="11" r="4" fill="#A82A26" />
              </svg>
            </span>
          </a>
          {config.footerNote ? <p className="footer-note">{config.footerNote}</p> : null}
        </div>
        {(config.footerGroups ?? []).map((group) => (
          <nav className="footer-group" aria-label={group.title} key={group.title}>
            <h2>{group.title}</h2>
            <ul>
              {group.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container footer-small">
        {!policyDateInBody && <p>{t.footerCheckedLine}</p>}
        <nav className="footer-locales" aria-label="Languages">
          <a href="/" aria-current={(config.language || "en") === "en" ? "page" : undefined}>English</a>
          {(config.locales ?? []).map((loc) => (
            <a
              key={loc.code}
              href={`/${loc.code}/`}
              hrefLang={loc.code}
              aria-current={config.language === loc.code ? "page" : undefined}
            >
              {loc.label}
            </a>
          ))}
        </nav>
        <p>
          <a href="https://chinatips.app" rel="noopener">
            {t.footerCredit}
          </a>
        </p>
      </div>
    </footer>
  );
}
