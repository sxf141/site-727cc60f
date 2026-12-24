// The shared section renderer. A page maps over content.sections in array
// order (the owner reorders from the Studio without touching code); each
// section is laid out by its shape — prose, steps, cards, a dated table,
// media — never by its id. Two modes: "page" (sections of a product page)
// and "doc" (the plain legal pages).
import { Fragment, type ReactNode } from "react";
import type { PageImage, PageSection, PageTable } from "@/lib/content";
import { uiStringsFor } from "@/lib/ui-strings";

/** Long date in the page language ("25 November 2026"). Local to this
 * module: the platform scaffold's ui-strings module exports no formatter. */
function formatDate(iso: string, language: string): string {
  const value = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(value.getTime())) return iso;
  return new Intl.DateTimeFormat(language || "en", { day: "numeric", month: "long", year: "numeric" }).format(value);
}

const TOOL_LINKS: Record<string, string> = {
  "the trip planner": "/trip-planner/",
  "the checker": "/#check",
  "the contact form": "/contact/",
};

/** Markdown links [label](href) become anchors; where linkifyTools is set
 * (the legal pages), the exact phrases "the checker", "the trip planner"
 * and "the contact form" link into the tools, words unchanged. */
export function renderInline(text: string, keyBase: string, linkifyTools = false): ReactNode {
  const phrases = text.split(/\*\*([^*]+)\*\*/g);
  if (phrases.length > 1) {
    return phrases.map((phrase, i) => {
      const key = `${keyBase}-phrase-${i}`;
      const content = renderInline(phrase, key, linkifyTools);
      return i % 2 ? <strong key={key}>{content}</strong> : <Fragment key={key}>{content}</Fragment>;
    });
  }
  const nodes: ReactNode[] = [];
  const link = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let index = 0;
  let match: RegExpExecArray | null;

  const linkifyPlain = (segment: string, segKey: string): ReactNode => {
    if (!linkifyTools) return segment;
    const parts: ReactNode[] = [];
    const pattern = /(the trip planner|the checker|the contact form)/g;
    let cursor = 0;
    let found: RegExpExecArray | null;
    let j = 0;
    while ((found = pattern.exec(segment))) {
      if (found.index > cursor) parts.push(segment.slice(cursor, found.index));
      parts.push(
        <a key={`${segKey}-${j}`} href={TOOL_LINKS[found[1]]}>
          {found[1]}
        </a>,
      );
      cursor = found.index + found[0].length;
      j += 1;
    }
    parts.push(segment.slice(cursor));
    return parts;
  };

  while ((match = link.exec(text))) {
    if (match.index > last) {
      nodes.push(<Fragment key={`${keyBase}-t${index}`}>{linkifyPlain(text.slice(last, match.index), `${keyBase}-t${index}`)}</Fragment>);
    }
    nodes.push(
      <a key={`${keyBase}-l${index}`} href={match[2]}>
        {match[1]}
      </a>,
    );
    last = match.index + match[0].length;
    index += 1;
  }
  if (last < text.length) {
    nodes.push(<Fragment key={`${keyBase}-t${index}`}>{linkifyPlain(text.slice(last), `${keyBase}-t${index}`)}</Fragment>);
  }
  return nodes;
}

function paragraphs(body: string, keyBase: string): ReactNode {
  return body
    .split(/\n\n+/)
    .filter((part) => part.trim())
    .map((part, i) => <p key={`${keyBase}-p${i}`}>{renderInline(part.trim(), `${keyBase}-p${i}`)}</p>);
}

export function DatedTable({ table, language }: { table: PageTable; language: string }) {
  const checked = table.lastCheckedAt ? formatDate(table.lastCheckedAt, language) : null;
  const captionSaysIt = Boolean(table.caption && checked && table.caption.includes(checked));
  return (
    <figure className="table-fig">
      <table>
        {table.caption ? <caption>{renderInline(table.caption, "tcap")}</caption> : null}
        <thead>
          <tr>
            {table.columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={i}>
              {row.cells.map((cell, j) => {
                const isStatus = j === row.cells.length - 1 && Boolean(row.status);
                return (
                  <td key={j} data-label={table.columns[j]}>
                    {isStatus ? (
                      <span className="status-cell">
                        <span className={row.status === "working" ? "roundel" : "roundel roundel--ink"} aria-hidden="true" />
                        <span>{renderInline(cell, `r${i}c${j}`)}</span>
                      </span>
                    ) : (
                      renderInline(cell, `r${i}c${j}`)
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {table.lastCheckedAt && !captionSaysIt ? (
        <p className="table-checked fine">
          Checked <time dateTime={table.lastCheckedAt}>{checked}</time>.
        </p>
      ) : null}
    </figure>
  );
}

export function MediaFigure({ image, tall = false, band = false }: { image: PageImage; tall?: boolean; band?: boolean }) {
  return (
    <figure className={band ? "media-fig media-fig--band" : tall ? "media-fig media-fig--tall" : image.fit === "cover" ? "media-fig media-fig--cover" : "media-fig"}>
      <img src={image.src} alt={image.alt} loading="lazy" />
      {image.caption ? <figcaption>{image.caption}</figcaption> : null}
    </figure>
  );
}

function Cards({ section, doc }: { section: PageSection; doc: boolean }) {
  if (section.id === "what-we-cannot-help") {
    return (
      <dl className="ss-stack" aria-label={section.title}>
        {section.items?.map((item, i) => (
          <div className="ss-sidebar" key={i}>
            <dt><strong>{item.title}</strong></dt>
            <dd>
              <p>{renderInline(item.body, `${section.id}-i${i}`)}</p>
              {item.points?.length ? (
                <ul className="card-points">
                  {item.points.map((point, j) => (
                    <li key={j}>{renderInline(point, `${section.id}-i${i}-p${j}`)}</li>
                  ))}
                </ul>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  if (doc) {
    return (
      <div className="doc-items">
        {section.items?.map((item, i) => (
          <div key={i}>
            <h3>{item.title}</h3>
            <p>{renderInline(item.body, `${section.id}-i${i}`, true)}</p>
          </div>
        ))}
      </div>
    );
  }
  if (section.id === "what-to-write" && section.items) {
    return (
      <div className="ss-scroll">
        <table className="guidance" aria-label={section.title}>
          <tbody>{section.items.map((item, i) => (
            <tr key={i}>
              <th scope="row">{item.title}</th>
              <td>{renderInline(item.body, `${section.id}-i${i}`)}</td>
              <td><ul className="card-points">
                {item.points?.map((point, j) => (
                  <li key={j}>{renderInline(point, `${section.id}-i${i}-p${j}`)}</li>
                ))}
              </ul></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    );
  }
  return (
    <ul className={section.items?.length === 2 ? "card-grid card-grid--two" : "card-grid"}>
      {section.items?.map((item, i) => (
        <li className="card" key={i}>
          <h3>{item.title}</h3>
          <p>{renderInline(item.body, `${section.id}-i${i}`)}</p>
          {item.points?.length ? (
            <ul className="card-points">
              {item.points.map((point, j) => (
                <li key={j}>{renderInline(point, `${section.id}-i${i}-p${j}`)}</li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function Steps({ section }: { section: PageSection }) {
  // A real <ol> carries the order semantically; the rendered page lets
  // hierarchy and rhythm carry it (no visible 01/02/03 counter labels).
  return (
    <ol className="steps-list">
      {section.steps?.map((step, i) => (
        <li key={i}>
          <h3>{step.title}</h3>
          <p>{renderInline(step.body, `${section.id}-s${i}`)}</p>
        </li>
      ))}
    </ol>
  );
}

function SectionBlock({
  section,
  media,
  mode,
  language,
  extra,
}: {
  section: PageSection;
  media?: PageImage;
  mode: "page" | "doc";
  language: string;
  /** A page-owned block (the home's quick-reference table) rendered inside
   * its named section, after the section's own content. */
  extra?: ReactNode;
}) {
  if (mode === "doc") {
    return (
      <section id={section.id} className="doc-section">
        <h2>{section.title}</h2>
        <div className="section-body">{paragraphs(section.body, section.id)}</div>
        {section.items?.length ? <Cards section={section} doc /> : null}
        {section.table ? <DatedTable table={section.table} language={language} /> : null}
      </section>
    );
  }

  if (media) {
    return (
      <section id={section.id} className="page-section">
        <div className="container split">
          <div>
            <h2>{section.title}</h2>
            <div className="section-body">{paragraphs(section.body, section.id)}</div>
            {section.items?.length ? <Cards section={section} doc={false} /> : null}
          </div>
          <MediaFigure image={media} tall />
        </div>
      </section>
    );
  }

  if (section.table) {
    const insetBand = section.id === "money-basics" || section.id === "limitations";
    const band = (
      <div className="band">
        <section id={section.id} className="page-section">
          <div className={insetBand ? undefined : "container"}>
            <div className={section.id === "policy-summary" || ["limitations", "templates", "money-basics"].includes(section.id) ? "reading-col" : "reading-col reading-col-faq"}>
              <h2 id={section.headingId} tabIndex={section.headingId ? -1 : undefined}>{section.title}</h2>
              <div className="ss-flow">{paragraphs(section.body, section.id)}</div>
            </div>
            {section.steps?.length ? <Steps section={section} /> : null}
            {section.items?.length ? <Cards section={section} doc={false} /> : null}
            <DatedTable table={section.table} language={language} />
            {extra}
          </div>
        </section>
      </div>
    );
    return insetBand ? <div className="container">{band}</div> : band;
  }

  return (
    <section id={section.id} className="page-section">
      <div className="container">
        <div className={["how-it-works", "templates", "money-basics"].includes(section.id) ? "reading-col" : section.steps || section.id === "your-draft" ? "reading-col reading-col-faq" : undefined}>
          <h2>{section.title}</h2>
          <div className={["return-or-onward", "at-a-glance", "entry-window", "shorter-stay"].includes(section.id) ? "section-body" : "ss-flow"}>{paragraphs(section.body, section.id)}</div>
        </div>
        {section.steps?.length ? <Steps section={section} /> : null}
        {section.items?.length ? <Cards section={section} doc={false} /> : null}
        {section.image ? <MediaFigure image={section.image} /> : null}
        {extra}
      </div>
    </section>
  );
}

export function ContentSections({
  sections,
  media,
  mode = "page",
  language = "en",
  pairings,
  extras,
}: {
  sections: PageSection[];
  media?: Record<string, PageImage>;
  mode?: "page" | "doc";
  language?: string;
  /** The comp may lay two neighbouring sections side by side (the counter
   * steps beside the dated policy table). The pair keeps the array's DOM
   * order: left column first, right column second. */
  pairings?: [string, string][];
  /** Page-owned blocks keyed by section id, rendered inside their section
   * (the home hangs its quick-reference table under policy-summary). */
  extras?: Record<string, ReactNode>;
}) {
  const blocks: ReactNode[] = [];
  let index = 0;
  while (index < sections.length) {
    const partnerId = pairings?.find(([first]) => first === sections[index].id)?.[1];
    const next = sections[index + 1];
    if (partnerId && next?.id === partnerId) {
      blocks.push(
        <div className="duo" key={`duo-${sections[index].id}`}>
          <SectionBlock section={sections[index]} media={media?.[sections[index].id]} mode={mode} language={language} extra={extras?.[sections[index].id]} />
          <SectionBlock section={next} media={media?.[next.id]} mode={mode} language={language} extra={extras?.[next.id]} />
        </div>,
      );
      index += 2;
      continue;
    }
    blocks.push(
      <SectionBlock
        key={sections[index].id}
        section={sections[index]}
        media={media?.[sections[index].id]}
        mode={mode}
        language={language}
        extra={extras?.[sections[index].id]}
      />,
    );
    index += 1;
  }
  return <>{blocks}</>;
}

export function FaqList({ faq, language = "en", closing, centred = false, tabular = false }: { tabular?: boolean; faq?: { question: string; answer: string }[]; language?: string; closing?: { line: string; label: string; href: string }; centred?: boolean }) {
  if (!faq?.length) return null;
  const t = uiStringsFor(language);
  return (
    <>
    <section className="page-section">
      <div className="container">
        <div className={tabular ? "ss-flow" : centred ? "reading-col reading-col-faq" : "reading-col"}>
          <div className={tabular ? "reading-col reading-col-faq" : undefined}><h2 id="common-questions">{t.faqHeading}</h2></div>
          {tabular ? (
            <div className="ss-scroll">
              <table className="guidance" aria-labelledby="common-questions">
                <tbody>{faq.map((item, i) => (
                  <tr key={i}>
                    <th scope="row">{item.question}</th>
                    <td>{paragraphs(item.answer, `faq-${i}`)}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : (
          <div className="faq-list">
            {faq.map((item, i) => (
              <div key={i}>
                <h3>{item.question}</h3>
                {item.answer.split(/\n\n+/).map((part, j) => (
                  <p key={j}>{renderInline(part, `faq-${i}-${j}`, true)}</p>
                ))}
              </div>
            ))}
          </div>
          )}
        </div>
      </div>
    </section>
    {closing ? <ClosingCta {...closing} /> : null}
    </>
  );
}

/** The page's last block: one line and one action in the tool's own verb,
 * back to the tool on this page. */
export function ClosingCta({ line, label, href }: { line: string; label: string; href: string }) {
  return (
    <section className="page-section closing" aria-label={label}>
      <div className="container">
        <div className="closing-row">
          <p>{line}</p>
          <a className="btn btn-primary" href={href}>
            {label}
          </a>
        </div>
      </div>
    </section>
  );
}
