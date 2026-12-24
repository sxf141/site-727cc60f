import { absoluteSiteUrl, siteConfig } from "../../lib/site-config";
import { loadPageContent } from "../../lib/content-loader";
import { INDEXED_PSEO_PASSPORT_SLUGS, PSEO_PORTS, getPassportLabel, isIndexedPortSlug } from "../../lib/pseo-data";

export const dynamic = "force-static";

function inline(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

export async function GET(): Promise<Response> {
  const routes = siteConfig.routes.filter((route) => route.index !== false);
  const pages = await Promise.all(
    routes.map(async (route) => {
      const content = await loadPageContent(route.contentKey, route);
      const title = inline(content.title || route.title || content.h1);
      const description = inline(
        content.description || route.description || content.heroText || content.h1,
      ).slice(0, 300);
      return `- [${title}](${absoluteSiteUrl(route.path)})${description ? `: ${description}` : ""}`;
    }),
  );

  const passportLines = INDEXED_PSEO_PASSPORT_SLUGS.map((slug) => {
    const label = getPassportLabel(slug) ?? slug;
    return `- [China Visa-Free Rules for ${label} Passports](${absoluteSiteUrl(`/visa-free/${slug}/`)})`;
  });

  const portLines = PSEO_PORTS.filter((port) => isIndexedPortSlug(port.slug)).map(
    (port) =>
      `- [${port.name} (${port.code}) 240-Hour Transit Guide](${absoluteSiteUrl(`/ports/${port.slug}/`)}): ${port.city}, ${port.province}.`,
  );

  const body = [
    `# ${inline(siteConfig.brandName)}`,
    "",
    `> ${inline(siteConfig.description)}`,
    "",
    "## Core Tools & Guides",
    "",
    ...pages,
    "",
    `## Visa-Free Entry Guides by Passport (${passportLines.length} countries)`,
    "",
    ...passportLines,
    "",
    `## 240-Hour Visa-Free Transit Open Port Guides (${portLines.length} ports)`,
    "",
    ...portLines,
    "",
    "## Full Text",
    "",
    `- [Full text of core pages](${absoluteSiteUrl("/llms-full.txt")})`,
    "",
  ].join("\n");

  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
