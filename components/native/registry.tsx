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

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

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
  "/before-you-go/": TravelGuidePage,
  "/countries/": TravelGuidePage,
  "/about/": TravelGuidePage,
  "/how-we-verify/": TravelGuidePage,
};
