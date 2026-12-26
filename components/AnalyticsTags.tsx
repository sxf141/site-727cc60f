"use client";

// AdSense reads the page's publisher meta. Measurement reads lib/site-config.json (key analyticsTags) and
// appends each connected vendor's tag to document.head on the production
// build only — a preview never carries the tags.
//
// Shipsite keeps analyticsTags current from the owner's settings, so a later
// id change needs no code: every id and address lives in the config, never
// written into this file and never read from the environment at build time.
// Renders nothing; the tags install the globals lib/events.ts (the site's one
// event helper) pushes to: window.gtag, window.plausible, window.clarity.
//
// Every address named in this file is one of the four vendors' own script
// addresses (Plausible's comes from the config).

import { useEffect } from "react";
import { isPreviewDeployment, siteConfig } from "@/lib/site-config";
import { trackPageView } from "@/lib/events";

type AnalyticsTags = {
  ga4?: string;
  clarity?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

type ClarityQueue = ((...args: unknown[]) => void) & { q?: unknown[] };

function appendScript(key: string, src: string, attrs: Record<string, string>, defer: boolean): void {
  // A guard against a second copy: React dev may run the effect twice; the
  // built page runs it once, but the guard keeps even that idempotent.
  if (document.head.querySelector(`script[data-shipsite-analytics="${key}"]`)) return;
  const script = document.createElement("script");
  script.dataset.shipsiteAnalytics = key;
  script.src = src;
  if (defer) script.defer = true;
  else script.async = true;
  for (const [name, value] of Object.entries(attrs)) script.setAttribute(name, value);
  document.head.appendChild(script);
}

export default function AnalyticsTags() {
  // The visit itself is recorded on every build: the page_view goes to the
  // site's own Worker (/api/_site/events) wherever the Worker serves the page,
  // and to the vendors only on production (where they are loaded below).
  useEffect(() => {
    trackPageView();
  }, []);

  useEffect(() => {
    // Only the production build carries the vendor tags.
    if (isPreviewDeployment()) return;

    const publisher = document.querySelector<HTMLMetaElement>('meta[name="google-adsense-account"]')?.content;
    const loader = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";
    if (publisher && !document.querySelector(`script[src^="${loader}"]`)) {
      appendScript("adsense", `${loader}?client=${encodeURIComponent(publisher)}`, { crossorigin: "anonymous" }, false);
    }

    const tags = (siteConfig.analyticsTags ?? {}) as AnalyticsTags;

    // Google Analytics 4: the gtag bootstrap is ordinary code, never script
    // text; the queue is installed before gtag.js loads so no event is lost.
    const ga4 = tags.ga4?.trim();
    if (ga4) {
      const w = window as typeof window & {
        dataLayer?: unknown[];
        gtag?: (...args: unknown[]) => void;
      };
      w.dataLayer = w.dataLayer || [];
      w.gtag = function gtag() {
        w.dataLayer!.push(arguments);
      };
      w.gtag("js", new Date());
      w.gtag("config", ga4);
      appendScript("ga4", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`, {}, false);
    }

    // Microsoft Clarity.
    const clarityId = tags.clarity?.trim();
    if (clarityId) {
      const w = window as typeof window & { clarity?: ClarityQueue };
      if (!w.clarity) {
        w.clarity = function clarity() {
          const fn = w.clarity as ClarityQueue;
          fn.q = fn.q || [];
          fn.q.push(arguments);
        } as ClarityQueue;
      }
      appendScript("clarity", `https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`, {}, false);
    }

    // Cloudflare Web Analytics: the beacon carries its token as data-cf-beacon.
    const cloudflareToken = tags.cloudflare?.trim();
    if (cloudflareToken) {
      appendScript(
        "cloudflare",
        "https://static.cloudflareinsights.com/beacon.min.js",
        { "data-cf-beacon": JSON.stringify({ token: cloudflareToken }) },
        true,
      );
    }

    // Plausible: the script's address is read from the config, never written.
    const plausible = tags.plausible;
    const plausibleSrc = plausible?.src?.trim();
    if (plausibleSrc) {
      const attrs: Record<string, string> = {};
      const plausibleDomain = plausible?.domain?.trim();
      if (plausibleDomain) attrs["data-domain"] = plausibleDomain;
      appendScript("plausible", plausibleSrc, attrs, true);
    }
  }, []);

  return null;
}
