import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";

import { HomePage } from "./HomePage";
import { ContactPage } from "./ContactPage";
import { PrivacyPage } from "./PrivacyPage";
import { TermsPage } from "./TermsPage";
import { TripPlannerPage } from "./TripPlannerPage";
import { Itineraries10DayChinaPage } from "./Itineraries10DayChinaPage";
import { TravelGuidePage } from "./TravelGuidePage";
import { BeforeYouGoPage } from "./BeforeYouGoPage";
import { CountriesIndexPage } from "./CountriesIndexPage";
import { PassportGuidePage } from "./PassportGuidePage";
import { PortGuidePage } from "./PortGuidePage";
import { TrainsPage } from "./TrainsPage";
import { BudgetPage } from "./BudgetPage";

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/contact/": ContactPage,
  "/privacy/": PrivacyPage,
  "/terms/": TermsPage,
  "/trip-planner/": TripPlannerPage,
  "/itineraries/10-day-china-itinerary/": Itineraries10DayChinaPage,
  "/itineraries/2-week-china-itinerary/": TravelGuidePage,
  "/itineraries/china-visa-sample-itinerary/": TravelGuidePage,
  "/before-you-go/": BeforeYouGoPage,
  "/countries/": CountriesIndexPage,
  "/trains/": TrainsPage,
  "/arrival-card/": TravelGuidePage,
  "/budget/": BudgetPage,
  "/changelog/": TravelGuidePage,
  "/about/": TravelGuidePage,
  "/how-we-verify/": TravelGuidePage,
};

export function resolveNativeRoute(path: string): ComponentType<NativeRouteProps> | undefined {
  const normalized = path.endsWith("/") ? path : `${path}/`;
  if (nativeRoutes[normalized]) return nativeRoutes[normalized];
  if (nativeRoutes[path]) return nativeRoutes[path];
  if (/^\/(de|fr|es|ja|ko)\/$/.test(normalized)) return HomePage;
  if (/^\/(de|fr|es|ja|ko)\/trip-planner\/$/.test(normalized)) return TripPlannerPage;
  if (/^\/(de|fr|es|ja|ko)\/before-you-go\/$/.test(normalized)) return BeforeYouGoPage;
  if (normalized.startsWith("/visa-free/")) return PassportGuidePage;
  if (normalized.startsWith("/ports/")) return PortGuidePage;
  return undefined;
}
