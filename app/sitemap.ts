import type { MetadataRoute } from "next";
import { absoluteSiteUrl, localePublicPath, normalizeRoutePath, siteConfig } from "../lib/site-config";
import { INDEXED_PSEO_PASSPORT_SLUGS, PSEO_PORTS, isIndexedPortSlug } from "../lib/pseo-data";
import { CHECKED_AT_ISO } from "../lib/visa-policy";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const primary: MetadataRoute.Sitemap = siteConfig.routes
    .filter((route) => route.index !== false)
    .map((route) => ({
      url: absoluteSiteUrl(route.path === "/" ? "/" : route.path),
      ...(route.lastModified ? { lastModified: route.lastModified } : {}),
      changeFrequency: route.path === "/" ? "weekly" : "monthly",
      priority: route.path === "/" ? 1 : 0.7,
    }));

  const passports: MetadataRoute.Sitemap = INDEXED_PSEO_PASSPORT_SLUGS.map((slug) => ({
    url: absoluteSiteUrl(`/visa-free/${slug}/`),
    lastModified: CHECKED_AT_ISO,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const ports: MetadataRoute.Sitemap = PSEO_PORTS.filter((port) => isIndexedPortSlug(port.slug)).map((port) => ({
    url: absoluteSiteUrl(`/ports/${port.slug}/`),
    lastModified: CHECKED_AT_ISO,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const locales: MetadataRoute.Sitemap = (siteConfig.locales ?? []).flatMap((locale) =>
    locale.routes
      .filter((route) => route.index !== false)
      .map((route) => ({
        url: absoluteSiteUrl(localePublicPath(locale.code, route.path)),
        ...(route.lastModified ? { lastModified: route.lastModified } : {}),
        changeFrequency: normalizeRoutePath(route.path) === "/" ? ("weekly" as const) : ("monthly" as const),
        priority: normalizeRoutePath(route.path) === "/" ? 0.8 : 0.6,
      })),
  );

  return [...primary, ...passports, ...ports, ...locales];
}
