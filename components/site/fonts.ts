// The site's two faces, self-hosted at build time by next/font (no runtime
// request, no FOUT beyond the swap). Display: Schibsted Grotesk — the
// headline voice. Text: Hanken Grotesk — the reading voice. The CSS
// variables land on each page's shell div (chromeFontClass), because
// PageRenderer owns <html>/<head> and the layout must not wrap it.
import { Schibsted_Grotesk, Hanken_Grotesk } from "next/font/google";

export const fontDisplay = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const fontText = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-text",
  display: "swap",
});

export const chromeFontClass = `${fontDisplay.variable} ${fontText.variable}`;
