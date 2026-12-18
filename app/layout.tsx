// Importing globals.css is what pulls the Tailwind theme into Next's CSS
// pipeline (compiled, hashed, and linked into the document head). PageRenderer
// owns <html>/<head>, but Next 16 hoists imported stylesheets into the
// rendered head via React's stylesheet precedence, so the link lands beside
// the site's recipe sheet.
import "./globals.css";

import AnalyticsTags from "@/components/AnalyticsTags";

export const metadata = {
  title: "ChinaTips — China Visa-Free Checker & Trip Planner",
  description: "Check China visa-free entry and 240-hour transit eligibility by passport and route, then plan your days in China.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      {/* The site's measurement (lib/site-config.json analyticsTags), production only. */}
      <AnalyticsTags />
    </>
  );
}
