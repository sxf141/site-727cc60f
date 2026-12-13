"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { mayReport } from "../lib/shipsite-events";

// Paid checkout CTAs supply the offer and moment. Leave static paywall marks
// off these cards: the kit's initial scan checks layout, not the viewport.
export function watchPaidCards() {
  if (typeof IntersectionObserver === "undefined" || !Element.prototype.checkVisibility) return;
  const seen = new Set<string>();
  const selector = '.ss-plan, [data-paid-card]';
  const inView = new Set<Element>();
  const observed = new Set<Element>();
  function scan() {
    if (document.visibilityState !== 'visible' || !mayReport()) return;
    const kit = (window as Window & { __shipsiteFunnel?: { refresh(): void } }).__shipsiteFunnel;
    if (!kit) return;
    for (const card of inView) {
      const cta = card.querySelector('[data-shipsite-cta][data-shipsite-offer][data-shipsite-moment]');
      const offer = cta?.getAttribute('data-shipsite-offer');
      if (!cta || !offer || !/^[a-z0-9][a-z0-9_.-]{0,39}$/i.test(offer) || /^free$/i.test(offer)) continue;
      if (cta.closest('[disabled],[aria-disabled=true],[hidden],[aria-hidden=true],[inert],[data-shipsite-paywall]')) continue;
      if (/^free$/i.test(cta.getAttribute("data-product") || "")) continue;
      const rect = card.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.right <= 0 || rect.top >= innerHeight || rect.left >= innerWidth) continue;
      const visible = { opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true };
      if (!card.checkVisibility(visible) || !cta.checkVisibility(visible)) continue;
      const moment = cta.getAttribute('data-shipsite-moment')!;
      const key = card.getAttribute('data-paid-card') || `${moment}:${offer}`;
      if (seen.has(key)) continue;
      seen.add(key);
      // Give the existing delegate one synchronous scan. Never leave a mark
      // behind for a second impression after a hide/show or a remount.
      const attrs = ['moment', 'offer', 'variant'].map(t => `data-shipsite-${t}`);
      const previous = attrs.map(a => card.getAttribute(a));
      try {
        for (const attr of attrs) {
          const value = cta.getAttribute(attr);
          if (value) card.setAttribute(attr, value);
        }
        card.setAttribute('data-shipsite-paywall', '');
        kit.refresh();
      } finally {
        card.removeAttribute('data-shipsite-paywall');
        attrs.forEach((a,i) => previous[i] === null ? card.removeAttribute(a) : card.setAttribute(a, previous[i]));
      }
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const {target, intersectionRect: r} of entries) {
      if (observed.has(target) && r.width > 0 && r.height > 0) inView.add(target);
      else inView.delete(target);
    }
    scan();
  }, { threshold: [0, Number.EPSILON] });
  function sync() {
    for (const card of observed) if (!card.isConnected) {
      observer.unobserve(card);
      observed.delete(card);
      inView.delete(card);
    }
    document.querySelectorAll(selector).forEach(card => {
      if (!observed.has(card)) observer.observe(card);
      observed.add(card);
    });
    scan();
  }
  const mutations = new MutationObserver(sync);
  mutations.observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:['hidden','aria-hidden','class','style','disabled','aria-disabled','inert','open']});
  const events = ['visibilitychange','transitionend','animationend'];
  events.forEach(e => document.addEventListener(e, scan, true));
  sync();
  return () => {
    observer.disconnect();
    mutations.disconnect();
    events.forEach(e => document.removeEventListener(e, scan, true));
  };
}

export function PaidCardViews() {
  const page = usePathname();
  useEffect(() => watchPaidCards(), [page]);
  return null;
}
