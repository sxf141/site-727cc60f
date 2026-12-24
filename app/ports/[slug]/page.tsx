import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageRenderer } from "@/components/PageRenderer";
import { isPreviewDeployment, siteConfig } from "@/lib/site-config";
import { PSEO_PORTS, buildPortRouteAndContent } from "@/lib/pseo-data";

type Params = { slug: string };

export async function generateStaticParams() {
  return PSEO_PORTS.map((port) => ({ slug: port.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const built = buildPortRouteAndContent(slug);
  if (!built) return {};
  return {
    robots: isPreviewDeployment()
      ? { index: false, follow: false }
      : built.route.index === false
        ? { index: false, follow: true }
        : { index: true, follow: true },
  };
}

export default async function PortPseoPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const built = buildPortRouteAndContent(slug);
  if (!built) return notFound();
  return <PageRenderer route={{ ...built.route, language: siteConfig.language }} content={built.content} config={siteConfig} />;
}
