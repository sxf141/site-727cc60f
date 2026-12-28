// Programmatic SEO (pSEO) data & page builders for ChinaTips.
// Generates 65 passport-specific entry guides (/visa-free/[slug]/) and 15 major
// 240-hour transit port guides (/ports/[slug]/), all derived directly from
// lib/policy-engine.mjs so rendered facts can never drift from the Visa Checker.

import type { PageContent } from "./content";
import type { Route } from "./site-config";
import {
  CHECKED_AT_DISPLAY,
  CHECKED_AT_ISO,
  PASSPORT_COUNTRIES,
  checkVisaEntry,
} from "./visa-policy";

/** 65 high-intent passport markets: unilateral-30, 240h transit, mutual treaties, and top visa-required inbound markets. */
export const PSEO_PASSPORT_SLUGS: readonly string[] = [
  // Top English-speaking & Americas
  "united-states",
  "united-kingdom",
  "canada",
  "australia",
  "new-zealand",
  "ireland",
  "brazil",
  "mexico",
  "argentina",
  "chile",
  "peru",
  "uruguay",
  "colombia",
  // Europe (unilateral-30 + 240h transit + bilateral)
  "germany",
  "france",
  "spain",
  "italy",
  "netherlands",
  "switzerland",
  "austria",
  "belgium",
  "portugal",
  "poland",
  "sweden",
  "norway",
  "denmark",
  "finland",
  "greece",
  "hungary",
  "czechia",
  "romania",
  "bulgaria",
  "croatia",
  "slovakia",
  "slovenia",
  "estonia",
  "latvia",
  "lithuania",
  "luxembourg",
  "iceland",
  "malta",
  "cyprus",
  "serbia",
  "russia",
  "ukraine",
  "belarus",
  // Asia-Pacific & Middle East
  "japan",
  "south-korea",
  "singapore",
  "malaysia",
  "thailand",
  "indonesia",
  "vietnam",
  "philippines",
  "india",
  "brunei",
  "kazakhstan",
  "united-arab-emirates",
  "qatar",
  "saudi-arabia",
  "oman",
  "kuwait",
  "bahrain",
  "turkey",
  "south-africa",
];

/**
 * Curated flagship passport guides kept indexable in Google & sitemap.xml.
 * Remaining passport pages stay live (200 OK) for visitors with `noindex, follow`
 * to prevent thin/scaled-content dampening on a young domain.
 */
export const INDEXED_PSEO_PASSPORT_SLUGS: readonly string[] = [
  "united-states",
  "united-kingdom",
  "canada",
  "australia",
  "new-zealand",
  "ireland",
  "germany",
  "france",
  "spain",
  "italy",
  "netherlands",
  "switzerland",
  "japan",
  "south-korea",
  "singapore",
  "malaysia",
  "brazil",
  "india",
];

const INDEXED_PASSPORT_SET = new Set<string>(INDEXED_PSEO_PASSPORT_SLUGS);

export function isIndexedPassportSlug(slug: string): boolean {
  return INDEXED_PASSPORT_SET.has(slug);
}

/** Top 8 high-volume 240-hour transit open ports kept indexable in Google & sitemap.xml. */
export const INDEXED_PSEO_PORT_SLUGS: readonly string[] = [
  "shanghai-pvg",
  "beijing-pek",
  "beijing-pkx",
  "guangzhou-can",
  "shenzhen-szx",
  "hong-kong-west-kowloon",
  "chengdu-tfu",
  "xian-xiy",
];

const INDEXED_PORT_SET = new Set<string>(INDEXED_PSEO_PORT_SLUGS);

export function isIndexedPortSlug(slug: string): boolean {
  return INDEXED_PORT_SET.has(slug);
}

export type PseoPort = {
  slug: string;
  portId: string;
  code: string;
  name: string;
  city: string;
  province: string;
  plannerHub: string;
  transferSummary: string;
  borderCounterNote: string;
  nearbyDestinations: string[];
  sampleValidRoutes: string[];
};

export const PSEO_PORTS: readonly PseoPort[] = [
  {
    slug: "shanghai-pvg",
    portId: "PVG",
    code: "PVG",
    name: "Shanghai Pudong International Airport",
    city: "Shanghai",
    province: "Shanghai",
    plannerHub: "shanghai",
    transferSummary: "Maglev (8 min to Longyang Rd + metro) or Metro Line 2 direct to downtown (~60 min, ¥7–¥50).",
    borderCounterNote: "Follow signs to the 24/240-Hour Visa-Free Transit lane before regular immigration. Fill out the Temporary Entry Card (blue/white) and present your confirmed onward ticket.",
    nearbyDestinations: ["Suzhou (30 min rail)", "Hangzhou (1h rail)", "Nanjing (1.5h rail)", "Beijing (4.5h rail)"],
    sampleValidRoutes: ["United States → Shanghai (PVG) → Tokyo", "London → Shanghai (PVG) → Hong Kong", "Sydney → Shanghai (PVG) → Seoul"],
  },
  {
    slug: "beijing-pek",
    portId: "PEK",
    code: "PEK",
    name: "Beijing Capital International Airport",
    city: "Beijing",
    province: "Beijing",
    plannerHub: "beijing",
    transferSummary: "Capital Airport Express train to Dongzhimen / Beixinqiao (~25–30 min, ¥25), connecting to the subway.",
    borderCounterNote: "Terminal 3 and Terminal 2 both have dedicated 240-hour temporary entry permit desks ahead of passport control. Bring printed onward flight and hotel confirmation.",
    nearbyDestinations: ["Tianjin (30 min rail)", "Xi'an (4.5h rail)", "Shanghai (4.5h rail)"],
    sampleValidRoutes: ["New York → Beijing (PEK) → Seoul", "Toronto → Beijing (PEK) → Hong Kong", "London → Beijing (PEK) → Tokyo"],
  },
  {
    slug: "beijing-pkx",
    portId: "PKX",
    code: "PKX",
    name: "Beijing Daxing International Airport",
    city: "Beijing",
    province: "Beijing",
    plannerHub: "beijing",
    transferSummary: "Daxing Airport Express train reaches Caoqiao Station in 19 minutes (¥35), connecting to Line 10 and Line 19.",
    borderCounterNote: "Daxing's international arrivals hall has clearly marked 240-hour transit permit windows; biometric fingerprinting kiosks sit directly in front of the counters.",
    nearbyDestinations: ["Beijing downtown", "Tianjin (high-speed rail from airport)", "Xi'an (4.5h rail)", "Shanghai (4.5h rail)"],
    sampleValidRoutes: ["London → Beijing (PKX) → Hong Kong", "Los Angeles → Beijing (PKX) → Tokyo", "Doha → Beijing (PKX) → Seoul"],
  },
  {
    slug: "guangzhou-can",
    portId: "CAN",
    code: "CAN",
    name: "Guangzhou Baiyun International Airport",
    city: "Guangzhou",
    province: "Guangdong",
    plannerHub: "guangzhou",
    transferSummary: "Metro Line 3 runs directly from Terminal 1 and Terminal 2 into central Tianhe (~40–50 min, ¥7).",
    borderCounterNote: "Dedicated 240-hour temporary entry counters operate in both T1 and T2. You may exit China via Guangzhou, Shenzhen, or any other eligible open port across the 24 permitted provinces.",
    nearbyDestinations: ["Shenzhen (35 min rail)", "Guilin (2.5h rail)", "Hong Kong (valid third-region exit)", "Macau (valid third-region exit)"],
    sampleValidRoutes: ["Sydney → Guangzhou (CAN) → Hong Kong", "Los Angeles → Guangzhou (CAN) → Bangkok", "Amsterdam → Guangzhou (CAN) → Singapore"],
  },
  {
    slug: "shenzhen-szx",
    portId: "SZX",
    code: "SZX",
    name: "Shenzhen Bao'an International Airport",
    city: "Shenzhen",
    province: "Guangdong",
    plannerHub: "guangzhou",
    transferSummary: "Metro Line 11 express reaches Futian CBD in ~30 minutes (¥7).",
    borderCounterNote: "Present your passport and confirmed onward flight or ferry ticket to a third region (such as Hong Kong, Macau, or Taiwan) at the 240-hour transit permit window before immigration.",
    nearbyDestinations: ["Guangzhou (30 min rail)", "Guilin (3h rail)", "Hong Kong via Shekou ferry / West Kowloon"],
    sampleValidRoutes: ["Singapore → Shenzhen (SZX) → Hong Kong", "London → Shenzhen (SZX) → Tokyo", "Bangkok → Shenzhen (SZX) → Macau"],
  },
  {
    slug: "hong-kong-west-kowloon",
    portId: "WESTKOWLOON",
    code: "WEK",
    name: "Hong Kong West Kowloon Station Port (Express Rail Link)",
    city: "Shenzhen",
    province: "Guangdong",
    plannerHub: "guangzhou",
    transferSummary: "14-minute high-speed train to Shenzhen Futian, 18 minutes to Shenzhen North, or 48 minutes direct to Guangzhou South.",
    borderCounterNote: "Clear Hong Kong exit and Mainland China Juxtaposed Immigration inside West Kowloon Station before boarding the bullet train. Apply at the 240-hour Temporary Entry Permit window with your confirmed onward ticket to a third region outside Hong Kong and mainland China.",
    nearbyDestinations: ["Shenzhen (14 min rail)", "Guangzhou (48 min rail)", "Guilin (3h direct rail)", "Changsha / Zhangjiajie (rail)"],
    sampleValidRoutes: ["Hong Kong (HSR) → Shenzhen / Guangzhou → Bangkok", "Hong Kong (HSR) → Guangzhou → Tokyo", "Hong Kong (HSR) → Shanghai → London"],
  },
  {
    slug: "hzmb-bridge-zhuhai",
    portId: "HZMB",
    code: "HZMB",
    name: "Hong Kong–Zhuhai–Macao Bridge Port (Zhuhai)",
    city: "Zhuhai",
    province: "Guangdong",
    plannerHub: "guangzhou",
    transferSummary: "40-minute Golden Bus shuttle across the sea bridge from Hong Kong Airport/Port into Zhuhai, then ~60 min intercity rail to Guangzhou.",
    borderCounterNote: "Officially added to China's 65-port 240-hour transit network. Ensure your arrival comes from Hong Kong or Macau and your confirmed onward exit departs to a different third country/region.",
    nearbyDestinations: ["Zhuhai & Hengqin", "Guangzhou (1h rail)", "Shenzhen (ferry/rail)", "Guilin (3.5h rail)"],
    sampleValidRoutes: ["Hong Kong (HZMB bus) → Zhuhai → Guangzhou → Singapore", "Macau (HZMB) → Zhuhai → Shenzhen → Seoul", "Hong Kong (HZMB) → Zhuhai → Shanghai → United States"],
  },
  {
    slug: "shenzhen-shekou",
    portId: "SHEKOU",
    code: "SHEKOU",
    name: "Shenzhen Shekou Cruise Home Port",
    city: "Shenzhen",
    province: "Guangdong",
    plannerHub: "guangzhou",
    transferSummary: "Connected to Metro Line 12 (Taiziwan Station); 30-minute ferry links to Hong Kong International Airport (HKIA) and Macau.",
    borderCounterNote: "Shekou Port is an NIA-approved maritime port for 240-hour visa-free transit. Ensure your arrival ferry comes from a different region than your onward flight out of mainland China.",
    nearbyDestinations: ["Shenzhen Bay & OCT-LOFT", "Guangzhou (1h rail)", "Guilin (3h rail)"],
    sampleValidRoutes: ["Hong Kong (ferry) → Shenzhen Shekou → Guangzhou → Tokyo", "Macau (ferry) → Shenzhen Shekou → Shanghai → United States", "Hong Kong (ferry) → Shenzhen Shekou → Seoul"],
  },
  {
    slug: "chengdu-tfu",
    portId: "TFU",
    code: "TFU",
    name: "Chengdu Tianfu International Airport",
    city: "Chengdu",
    province: "Sichuan",
    plannerHub: "chengdu",
    transferSummary: "Metro Line 18 express train takes ~40–55 minutes to Chengdu South Station (¥10–¥11).",
    borderCounterNote: "Tianfu (TFU) handles virtually all international flights for Chengdu. Complete the arrival card and visit the 240-hour Temporary Entry Permit counter before queuing for immigration.",
    nearbyDestinations: ["Chongqing (1.5h rail)", "Leshan Giant Buddha (1h rail)", "Xi'an (3.5h rail)", "Zhangjiajie (flight/rail)"],
    sampleValidRoutes: ["London → Chengdu (TFU) → Hong Kong", "Los Angeles → Chengdu (TFU) → Bangkok", "Frankfurt → Chengdu (TFU) → Tokyo"],
  },
  {
    slug: "chongqing-ckg",
    portId: "CKG",
    code: "CKG",
    name: "Chongqing Jiangbei International Airport",
    city: "Chongqing",
    province: "Chongqing",
    plannerHub: "chengdu",
    transferSummary: "CRT Metro Line 10 and Line 3 link Terminal 3 directly to Jiefangbei and Chongqing North Station (~45 min, ¥6).",
    borderCounterNote: "Terminal 3A houses international arrivals and the 240-hour transit permit counter. Cross-province travel into neighboring Sichuan (Chengdu) and beyond is permitted.",
    nearbyDestinations: ["Chengdu (1.5h rail)", "Zhangjiajie (rail)", "Guilin (4.5h rail)", "Xi'an (5h rail)"],
    sampleValidRoutes: ["Singapore → Chongqing (CKG) → Seoul", "Doha → Chongqing (CKG) → Hong Kong", "Sydney → Chongqing (CKG) → Tokyo"],
  },
  {
    slug: "xian-xiy",
    portId: "XIY",
    code: "XIY",
    name: "Xi'an Xianyang International Airport",
    city: "Xi'an",
    province: "Shaanxi",
    plannerHub: "beijing",
    transferSummary: "Metro Line 14 reaches Xi'an North High-Speed Rail Station in ~30 minutes (¥7), connecting to Line 2 for the Bell Tower.",
    borderCounterNote: "Follow 240-hour visa-free transit signage at international arrivals. Keep your printed onward ticket and hotel address in Xi'an handy.",
    nearbyDestinations: ["Terracotta Warriors", "Chengdu (3.5h rail)", "Beijing (4.5h rail)", "Shanghai (6h rail)"],
    sampleValidRoutes: ["Tokyo → Xi'an (XIY) → Hong Kong", "Seoul → Xi'an (XIY) → Singapore", "London → Xi'an (XIY) → Bangkok"],
  },
  {
    slug: "hangzhou-hgh",
    portId: "HGH",
    code: "HGH",
    name: "Hangzhou Xiaoshan International Airport",
    city: "Hangzhou",
    province: "Zhejiang",
    plannerHub: "shanghai",
    transferSummary: "Metro Line 19 express reaches Hangzhou East Station in ~20 minutes and West Lake area in ~35 minutes (¥7).",
    borderCounterNote: "Terminal 4 handles international flights and 240-hour temporary entry permits. Easy open-jaw combo with Shanghai (PVG/SHA) just 1 hour away by high-speed rail.",
    nearbyDestinations: ["Shanghai (1h rail)", "Suzhou (1.5h rail)", "Nanjing (1.5h rail)"],
    sampleValidRoutes: ["Tokyo → Hangzhou (HGH) → Hong Kong", "Singapore → Hangzhou (HGH) → Seoul", "Sydney → Hangzhou (HGH) → Osaka"],
  },
  {
    slug: "xiamen-xmn",
    portId: "XMN",
    code: "XMN",
    name: "Xiamen Gaoqi International Airport",
    city: "Xiamen",
    province: "Fujian",
    plannerHub: "guangzhou",
    transferSummary: "Located close to Xiamen Island's center — ~20–30 minutes by taxi or BRT/metro to Gulangyu ferry terminal.",
    borderCounterNote: "Terminal 3 processes international arrivals and 240-hour visa-free transit permits. Popular for Taiwan/Hong Kong third-region hops.",
    nearbyDestinations: ["Gulangyu Island", "Fujian Tulou earthen buildings", "Guangzhou / Shenzhen (3.5–4h rail)"],
    sampleValidRoutes: ["Los Angeles → Xiamen (XMN) → Taipei", "Amsterdam → Xiamen (XMN) → Hong Kong", "Melbourne → Xiamen (XMN) → Tokyo"],
  },
  {
    slug: "kunming-kmg",
    portId: "KMG",
    code: "KMG",
    name: "Kunming Changshui International Airport",
    city: "Kunming",
    province: "Yunnan",
    plannerHub: "chengdu",
    transferSummary: "Metro Line 6 links the terminal to eastern Kunming (~25 min) with easy transfer toward Kunming South rail station.",
    borderCounterNote: "Gateway to Yunnan's permitted transit zone (including Kunming, Dali, Lijiang, and more). Apply at the 240-hour transit counter before standard immigration.",
    nearbyDestinations: ["Dali (2h rail)", "Lijiang (3.5h rail)", "Chengdu (5.5h rail)", "Guilin (4.5h rail)"],
    sampleValidRoutes: ["Bangkok → Kunming (KMG) → Hong Kong", "Singapore → Kunming (KMG) → Seoul", "Kuala Lumpur → Kunming (KMG) → Taipei"],
  },
  {
    slug: "guilin-kwl",
    portId: "KWL",
    code: "KWL",
    name: "Guilin Liangjiang International Airport",
    city: "Guilin",
    province: "Guangxi",
    plannerHub: "guangzhou",
    transferSummary: "Airport shuttle bus or Didi reaches central Guilin in ~40–50 minutes (or Yangshuo in ~90 minutes).",
    borderCounterNote: "Guilin Liangjiang is an eligible 240-hour open port; international flight frequency is smaller than Guangzhou, so many transit travelers enter via Guangzhou (CAN) and ride the 2.5h high-speed train here.",
    nearbyDestinations: ["Li River & Yangshuo", "Longji Rice Terraces", "Guangzhou (2.5h rail)", "Hong Kong (3h direct rail)"],
    sampleValidRoutes: ["Kuala Lumpur → Guilin (KWL) → Hong Kong", "Bangkok → Guilin (KWL) → Seoul", "Singapore → Guilin (KWL) → Taipei"],
  },
  {
    slug: "zhangjiajie-dyg",
    portId: "DYG",
    code: "DYG",
    name: "Zhangjiajie Hehua International Airport",
    city: "Zhangjiajie",
    province: "Hunan",
    plannerHub: "chengdu",
    transferSummary: "15 minutes by taxi to Tianmen Mountain cableway station, or ~45 minutes to Wulingyuan National Forest Park gate.",
    borderCounterNote: "Zhangjiajie Hehua (DYG) is an NIA-approved 240-hour open port in Hunan Province, connecting seamlessly to Changsha, Chongqing, and Guilin inside the permitted zone.",
    nearbyDestinations: ["Zhangjiajie National Forest Park", "Tianmen Mountain", "Furong & Fenghuang Ancient Towns (rail)", "Chongqing / Changsha"],
    sampleValidRoutes: ["Seoul → Zhangjiajie (DYG) → Hong Kong", "Bangkok → Zhangjiajie (DYG) → Tokyo", "Hong Kong → Zhangjiajie (DYG) → Seoul"],
  },
  {
    slug: "wuhan-wuh",
    portId: "WUH",
    code: "WUH",
    name: "Wuhan Tianhe International Airport",
    city: "Wuhan",
    province: "Hubei",
    plannerHub: "shanghai",
    transferSummary: "Metro Line 2 runs straight from Terminal 3 into Hankou and Wuchang (~45 min, ¥7); direct rail connects to major hubs.",
    borderCounterNote: "Terminal 3 processes 240-hour visa-free transit permits. Wuhan sits at the geographic center of China's high-speed rail grid (4h to Beijing, Shanghai, or Guangzhou).",
    nearbyDestinations: ["Yellow Crane Tower & Yangtze River", "Shanghai (4h rail)", "Beijing (4.5h rail)", "Guangzhou (4h rail)"],
    sampleValidRoutes: ["London → Wuhan (WUH) → Hong Kong", "San Francisco → Wuhan (WUH) → Tokyo", "Singapore → Wuhan (WUH) → Seoul"],
  },
];

export function getPassportLabel(slug: string): string | null {
  return PASSPORT_COUNTRIES.find((c) => c.value === slug)?.label ?? null;
}

export function getPortBySlug(slug: string): PseoPort | null {
  return PSEO_PORTS.find((p) => p.slug === slug) ?? null;
}

export function buildPassportRouteAndContent(slug: string): {
  route: Route;
  content: PageContent;
  countryLabel: string;
  recommendedMode: "direct-30" | "transit-240" | "hainan";
  recommendedDays: number;
} | null {
  const countryLabel = getPassportLabel(slug);
  if (!countryLabel) return null;

  const direct = checkVisaEntry(slug, "direct-30");
  const transit = checkVisaEntry(slug, "transit-240");
  const hainan = checkVisaEntry(slug, "hainan");

  const directCovered = direct.status === "success" && direct.result !== "not-covered";
  const transitCovered = transit.status === "success" && transit.result !== "not-covered";
  const hainanCovered = hainan.status === "success" && hainan.result !== "not-covered";

  const recommendedMode: "direct-30" | "transit-240" | "hainan" = directCovered
    ? "direct-30"
    : transitCovered
      ? "transit-240"
      : "direct-30";

  const recommendedDays = directCovered ? 14 : transitCovered ? 10 : 10;

  const headlineSummary = directCovered
    ? `${countryLabel} ordinary passport holders can enter mainland China visa-free for up to 30 days.`
    : transitCovered
      ? `${countryLabel} passport holders do not have direct 30-day entry, but qualify for 240-hour (10-day) visa-free transit with a confirmed onward ticket to a third country or region.`
      : `${countryLabel} ordinary passport holders currently require a Chinese visa in advance for tourism or transit.`;

  const path = `/visa-free/${slug}/`;
  const title = `China Visa-Free Rules for ${countryLabel} Passports (2026–2027)`;
  const description = `${headlineSummary} Compare direct 30-day entry, 240-hour transit, and Hainan rules for ${countryLabel} citizens — verified ${CHECKED_AT_DISPLAY}.`;

  const route: Route = {
    path,
    contentKey: `visa-free-${slug}`,
    title,
    description,
    index: isIndexedPassportSlug(slug),
    canonical: path,
    navLabel: `${countryLabel} passport`,
    lastModified: CHECKED_AT_ISO,
  };

  const introSummary = slug === "united-states" && !directCovered && transitCovered
    ? "China’s general 30-day visa waiver does not cover ordinary US passports. You may apply for up to 240 hours of visa-free transit if you have confirmed onward travel to a third country or region. You must use eligible ports, stay within permitted areas and leave within the approved time limit. A ticket alone does not guarantee entry."
    : headlineSummary;
  const extensionSource = slug === "united-kingdom"
    ? "https://gb.china-embassy.gov.cn/eng/visa/qzxz/202612/t20261207_12074556.htm"
    : slug === "russia"
      ? "https://ru.china-embassy.gov.cn/chn/lsfw/zytz_142816/202612/t20261202_12072099.htm"
      : null;
  const sampleOrigin = slug === "united-states" ? "United States" : countryLabel;
  const sampleThird =
    slug === "japan" ? "South Korea or Hong Kong" : slug === "south-korea" ? "Japan or Hong Kong" : "Japan, South Korea, or Hong Kong";

  const content: PageContent = {
    title,
    description,
    h1: `China visa-free rules for ${countryLabel} passports`,
    heroText: `${introSummary} Last verified ${CHECKED_AT_DISPLAY} against official Chinese consular and National Immigration Administration notices.`,
    ctas: [
      { label: `Plan a ${recommendedDays}-day China trip`, href: `/trip-planner/?days=${recommendedDays}`, primary: true },
      { label: "Prepare Alipay & eSIM", href: "/before-you-go/", primary: false },
    ],
    sections: [
      {
        id: "eligibility-matrix",
        title: `${countryLabel} passport: all three visa-free routes compared`,
        body: extensionSource
          ? `See the [Chinese Embassy extension notice](${extensionSource}) for qualifying visits and dates.${slug === "united-kingdom" ? " This result is for British citizens with an ordinary UK passport. If you hold a different type of British passport, confirm eligibility with the Chinese embassy before travelling." : ""} Verify any ticket or port requirements for the entry route you use.`
          : `Ordinary passport holders from ${countryLabel} should match the exact rule below to their flight ticket. Holding an eligible passport alone does not override ticket or port requirements.`,
        table: {
          caption: `Policy record checked ${CHECKED_AT_DISPLAY} — verify with your local Chinese embassy or the [National Immigration Administration](https://en.nia.gov.cn/n147418/n147463/c183412/content.html).`,
          columns: ["Entry route", "Eligibility", "Max stay & key condition"],
          rows: [
            {
              cells: [
                "Direct entry (30-day waiver / bilateral)",
                directCovered ? `Eligible (${direct.exemption})` : "Not eligible — visa required for direct round trips",
                directCovered
                  ? `${direct.days ?? "30 days"} · ${direct.expiry ?? "Ordinary passports, tourism/business/family/exchange"}`
                  : "Apply for a standard Chinese L tourist visa if returning directly to your origin country.",
              ],
            },
            {
              cells: [
                "240-hour visa-free transit (TWOV)",
                transitCovered ? "Eligible (57-country NIA list)" : "Not on the 57-country transit list",
                transitCovered
                  ? "Up to 240 hours (10 days from 00:00 the next day) · Requires confirmed onward ticket to a third country/region (HK, Macau, Taiwan count) via 65 open ports."
                  : "Standard transit or tourist visa required.",
              ],
            },
            {
              cells: [
                "Hainan 30-day visa-free entry",
                hainanCovered ? "Eligible (Hainan Island only)" : "Not eligible",
                hainanCovered
                  ? "30 days · Direct entry to Haikou (HAK) or Sanya (SYX); travel restricted to Hainan Island unless covered by a mainland waiver."
                  : "Standard visa required.",
              ],
            },
          ],
          lastCheckedAt: CHECKED_AT_ISO,
        },
      },
      ...(slug === "united-states" ? [
        {
          id: "route-examples",
          title: "Can I fly home to the US after visiting Shanghai?",
          body: "Yes, but for 240-hour visa-free transit, compare the last stop before mainland China with the first stop after leaving it. They must be in different countries or regions. Your final destination can still be the United States.",
        },
        {
          id: "direct-return",
          title: "Los Angeles → Shanghai → Los Angeles",
          body: "**Fails the transit route test.** You arrive from the United States and fly straight back to the United States. That doesn’t make the ticket invalid. To visit Shanghai on this itinerary, you’ll need a visa or another basis for entry.",
        },
        {
          id: "tokyo-return",
          title: "Los Angeles → Shanghai → Tokyo → Los Angeles",
          body: "**Can meet the transit route test.** You arrive from the United States and fly next to Japan. The later flight home from Tokyo doesn’t change that comparison. Meeting the route test does not guarantee admission.",
        },
        {
          id: "exit-airport",
          title: "Did you check the airport you’re leaving from?",
          body: "**A blank exit port leaves your departure airport out of the check.** Selecting an entry airport doesn’t check it for both directions. Even if you’re flying out of the same building, the checker won’t copy your arrival airport into the exit field.\n\nTake the Los Angeles → Shanghai → Tokyo → Los Angeles trip above with an ordinary US passport. Assume the Los Angeles–Shanghai ticket says you land at Shanghai Pudong and the Shanghai–Tokyo ticket says you depart from Shanghai Pudong. We know that from two separate lines on the tickets, not from the city name.\n\n[Edit this trip in the 240-hour transit checker](#cvf-country). Keep United States as the passport country and the transit option under How you arrive. Open the route check and use these details to try the example, then replace them with your own.",
          table: {
            caption: "How to read the tickets for the Shanghai stop",
            columns: ["Where to look", "What to enter"],
            rows: [
              { cells: ["Los Angeles–Shanghai: From", "Choose United States for Arriving from. This field describes the flight into mainland China, even though the answer here also happens to match your passport."] },
              { cells: ["Los Angeles–Shanghai: To", "Select Shanghai Pudong Airport (PVG) as the mainland entry port. Match the airport code, not the terminal number."] },
              { cells: ["Shanghai–Tokyo: To", "Choose Japan as the next destination. Leave the Tokyo–Los Angeles ticket aside for this check."] },
              { cells: ["Plans between flights", "Choose Shanghai Municipality for a stay entirely in Shanghai. Leave the arrival date blank to compare ports without calculating a deadline."] },
              { cells: ["Shanghai–Tokyo: From", "Leave Exit port blank for the first run. For the second, select Shanghai Pudong Airport (PVG) from this ticket and run the check again."] },
            ],
            lastCheckedAt: CHECKED_AT_ISO,
          },
        },
        {
          id: "exit-port-results",
          title: "What changed on the second check?",
          body: "**With the exit blank**, the third-country route passed, but the result said: “No exit port was checked.” If you’re comparing flights before buying, that’s a useful place to pause. You can see how the route works while the departure airport is still undecided.\n\n**With Pudong selected**, the same route passed. This time the result also said: “Exit via Shanghai Pudong Airport (PVG) is on the 65-port list.” Only the scope of the port check changed. The checker compared the airport you selected with its list. It didn’t read your booking or approve admission.\n\nFor your own trip, open the flight details if the booking summary just says “Shanghai.” The [official NIA port list](https://en.nia.gov.cn/n147418/n147463/c183412/content.html) names Shanghai Hongqiao and Shanghai Pudong separately. If the departure airport is unclear, ask the airline which airport the flight leaves from before choosing one.\n\nIf the airline changes your booking, compare the new flight segments with the ones you checked. A new terminal at Pudong still means PVG. A different airport calls for a new port selection. An added connection before Tokyo could also change which flight actually takes you out of mainland China. Find that flight first, then use its departure airport and next destination together.",
        },
        {
          id: "before-booking",
          title: "What to check before booking",
          body: "Use the [passport checker above](#cvf-country) with United States selected to compare entry options and stay limits for an ordinary US passport. Check your actual connections, confirmed onward ticket, eligible ports and permitted travel areas against the official rules for your dates.",
        },
      ] : [
        {
          id: "route-examples",
          title: `How flights work for ${countryLabel} travelers`,
          body: transitCovered && !directCovered
            ? `Because ${countryLabel} relies on the 240-hour transit rule for visa-free mainland travel, your flight direction determines eligibility:`
            : directCovered
              ? `Because ${countryLabel} qualifies for 30-day direct entry, both round-trip flights and multi-country Asian routes work without a tourist visa (within the stay limit and notice dates):`
              : `Because ${countryLabel} is not on China's current visa-free lists, plan ahead for a standard L tourist visa:`,
          items: directCovered
            ? [
                slug === "canada" ? {
                  title: "Round trip · Vancouver → Shanghai → Vancouver",
                  body: "**You don’t need to buy a ticket to a third destination** if you travel on an ordinary Canadian passport and meet the [tourism waiver conditions](https://ca.china-embassy.gov.cn/eng/zytz_0/202612/t20261202_12072086.htm) while the policy is in force. You can fly nonstop from Vancouver to Shanghai, spend seven days sightseeing and fly nonstop back to Vancouver. The same ticket fails the [240-hour transit test](https://en.nia.gov.cn/n147418/n147463/c183412/content.html) because the country on both sides of mainland China is Canada, not a third country or region. That doesn’t mean you need a visa. In the [passport checker](#check), Canada is preselected. Use the country that issued your passport, not the country you fly from. Choose **Direct entry (30-day waiver)** and click **Check my passport**. The result shows a 30-day maximum for eligible visits, so seven days of tourism fits within the limit. The [Foreign Ministry’s extension](https://cs.mfa.gov.cn/zyxx/202612/t20261201_12070696.html) runs through December 31, 2028.",
                } : {
                  title: `Round trip · ${sampleOrigin} → Beijing / Shanghai → ${sampleOrigin}`,
                  body: `Covered under your 30-day entry rule (${direct.expiry ?? "check current notice"}). No third-country onward ticket is required.`,
                },
                {
                  title: `Multi-stop Asia · ${sampleOrigin} → Shanghai → ${sampleThird}`,
                  body: slug === "new-zealand"
                    ? "**Hong Kong to Beijing is a new mainland entry.** You need to qualify separately for that visit. Leaving Shanghai for Hong Kong ends your first stay, even if the airline issued one ticket for the whole trip. Keep your hotel confirmations and return or onward flight details ready for immigration."
                    : "Also covered. Keep your hotel confirmation and return/onward flight details ready at immigration.",
                },
              ]
            : transitCovered
              ? [
                  {
                    title: `Invalid round trip · ${sampleOrigin} → Shanghai → ${sampleOrigin}`,
                    body: "Does NOT qualify for 240-hour visa-free transit because your departure returns to the same country you flew in from.",
                  },
                  {
                    title: `Valid onward transit · ${sampleOrigin} → Shanghai (PVG) → ${sampleThird}`,
                    body: "Meets the third-country/region condition. Use the 240-hour route checker above to calculate your exact departure deadline.",
                  },
                ]
              : [
                  {
                    title: "Prepare a standard L tourist visa",
                    body: "Use our [China visa sample itinerary](/itineraries/china-visa-sample-itinerary/) and [2–30 day trip planner](/trip-planner/) to draft the day-by-day schedule required for your visa application.",
                  },
                  {
                    title: "Verify before booking non-refundable flights",
                    body: "Follow our [verification checklist](/how-we-verify/) to confirm processing times and document requirements at your local Chinese Visa Application Service Center.",
                  },
                ],
        },
      ]),
      ...(slug === "new-zealand" ? [
        {
          id: "shanghai-visit",
          title: "Auckland → Shanghai → Hong Kong",
          body: `Suppose you leave Auckland on 2 May 2027 and clear immigration in Shanghai on **3 May**. Mark 3 May as your first mainland entry and tourism as your purpose. You spend a few days sightseeing and leave Shanghai on **8 May** for Hong Kong. That’s your first mainland exit.

Use local dates at the border, not the departure date printed at the top of your Auckland booking. Under the [Chinese Embassy in New Zealand’s visa waiver FAQ](https://nz.china-embassy.gov.cn/lsfw/zytz/202612/t20261202_12071512.htm), counting begins the day after entry. Count 4 May as day one and 8 May as day five. Check Hong Kong’s own entry requirements separately.`,
        },
        {
          id: "beijing-visit",
          title: "Hong Kong → Beijing → Auckland",
          body: `On **12 May 2027** you enter Beijing to visit friends. Your flight home leaves Beijing on **20 May** and reaches Auckland the next day. Count 13 through 20 May inclusive: 20 − 13 + 1 = **eight days**. Neither the nights in Hong Kong nor the flight time after leaving Beijing belongs in this count.

The embassy notice covers both tourism and visiting friends on an ordinary New Zealand passport through 31 December 2028. Its FAQ allows multiple qualifying visits. Compare five days and eight days individually with the 30-day limit. Both visits fit on these facts. Border officers decide admission each time.`,
          table: {
            caption: "What if you change the flight home but still enter Beijing on 12 May?",
            columns: ["Beijing departure", "Days counted", "Decision"],
            rows: [
              { cells: ["11 June", "19 in May + 11 in June = 30", "At the limit. Fly earlier to leave room for delays."] },
              { cells: ["12 June", "19 in May + 12 in June = 31", "Too long. Shorten the visit or arrange the appropriate visa before travel."] },
            ],
            lastCheckedAt: CHECKED_AT_ISO,
          },
        },
        {
          id: "transit-by-leg",
          title: "If the ordinary exemption is unavailable, could you use transit?",
          body: `Only consider 240-hour transit for a visit that doesn’t qualify for ordinary visa-free entry. Check the rules in force on that date. Transit cannot cover a 31-day stay or authorise employment. For each visit, compare the place immediately before mainland China with the first place after it. Then check the [National Immigration Administration’s ports and permitted areas](https://en.nia.gov.cn/n147418/n147463/c183412/content.html).`,
          items: [
            {
              title: "Shanghai: New Zealand in, Hong Kong out",
              body: "These are different places for transit purposes. If you use Shanghai Pudong (PVG) both ways, verify it for entry and exit, keep your sightseeing within the permitted Shanghai area and show a confirmed 8 May ticket with a seat to Hong Kong. The five days fit the transit limit.",
            },
            {
              title: "Beijing: Hong Kong in, New Zealand out",
              body: "For direct flights via Beijing Capital (PEK), check that airport for both crossings and your friends’ address against the permitted Beijing area. The eight days fit, and your confirmed 20 May seat to Auckland shows onward travel to a different country. The Shanghai ticket proves nothing about this departure.",
            },
          ],
        },
        {
          id: "passport-comparison",
          title: "What the passport checker tells you",
          body: `For an ordinary passport, [select New Zealand in the checker above](#cvf-country), choose direct entry and run the check. Our result was **${direct.exemption}**, with a stay of **${direct.days}** and an expiry date of **${direct.expiry}**. That date refers to the policy, not permission to remain until then.

You supply the comparison with your bookings. If the airline reroutes Beijing → Auckland through Hong Kong, the Beijing transit comparison becomes Hong Kong → mainland China → Hong Kong. That fails the different-region test even though you still end up in Auckland. It doesn’t disqualify an otherwise eligible ordinary visit.`,
        },
        {
          id: "travel-documents",
          title: "What to take to each check-in",
          body: `Check the passport you’ll actually present. Living in Auckland doesn’t make a foreign passport eligible under New Zealand’s rules. If a companion holds another passport, run a separate check for its issuing country. For an emergency travel document, ask the embassy rather than relying on the ordinary passport result.

Save the Shanghai hotel address and booking offline. For Beijing, bring your host’s contact details and invitation so you can explain where you’ll stay. If your plans change from visiting friends to taking a job, ask the embassy which visa for China you need before flying. A short contract is still work.`,
        },
      ] : []),
      {
        id: "next-steps",
        title: "Next steps before you fly",
        body: "Before paying for flights or hotels, confirm three practical essentials:\n\n1. **Check official notices**: review [how we verify rules](/how-we-verify/) and confirm your travel dates against the [Chinese Embassy notice](https://sa.china-embassy.gov.cn/eng/lsfw/202612/t20261201_12070884.htm) or [NIA 240-hour port list](https://en.nia.gov.cn/n147418/n147463/c183412/content.html).\n2. **Draft a realistic route**: open the [China Trip Planner](/trip-planner/) with your allowed days to generate a printable border/visa itinerary.\n3. **Set up payments & eSIM before landing**: complete our [Before You Go Arrival Readiness Kit](/before-you-go/) so Alipay, WeChat Pay, maps, and mobile data work the moment you land.",
      },
    ],
    faq: [
      {
        question: `Do ${countryLabel} citizens need a visa for China in 2026–2027?`,
        answer: directCovered
          ? `For short ordinary-passport visits up to 30 days (tourism, business, family visits, exchanges, transit), ${countryLabel} citizens currently enter visa-free under ${direct.exemption} (${direct.expiry ?? "verify current notice dates"}). Work, study, and journalism still require a visa.`
          : transitCovered
            ? `Yes for direct round-trip visits. However, ${countryLabel} citizens can visit mainland China visa-free for up to 240 hours (10 days) when transiting to a confirmed third country or region (including Hong Kong, Macau, or Taiwan) through China's 65 open ports.`
            : `Yes. As of ${CHECKED_AT_DISPLAY}, ${countryLabel} ordinary passports are not on China's unilateral, bilateral, or 240-hour transit visa-free lists and require an advance visa.`,
      },
      {
        question: `Can ${countryLabel} travelers use Hong Kong or Macau for 240-hour visa-free transit?`,
        answer: transitCovered
          ? "Yes. Under National Immigration Administration rules, Hong Kong SAR, Macau SAR, and Taiwan qualify as distinct third regions outside mainland China (for example, home country → Shanghai → Hong Kong qualifies; Hong Kong → Shanghai → Hong Kong does not)."
          : `No — ${countryLabel} passports are not currently on the 57-country 240-hour transit list. Confirm Hong Kong/Macau separate entry rules independently.`,
      },
      {
        question: "How is the stay duration counted on arrival?",
        answer: slug === "united-states"
          ? `For Los Angeles–Shanghai–Tokyo, start with the [passport checker](#cvf-country). Select United States under Passport country and 240-hour visa-free transit under How you arrive. Press **Check my passport**. The result identifies 240-hour visa-free transit as a possible pathway for a US passport. It doesn’t approve a particular flight.

**Count from the entry date.** [Shanghai’s border inspection authority](https://english.shanghai.gov.cn/en-FAQ/20240513/b72110cf85b1442ea49a45360f3c1fb3.html) starts the clock at 00:00 on the day after entry. Use Shanghai local time, not the date you left Los Angeles. If you land late at night, check which date immigration recorded on your temporary entry permit.

Say you enter Shanghai on January 5. The remaining hours that evening don’t count toward the 240 hours. Start at 00:00 on January 6 and add ten full days by hand. January 6 is day one and January 15 is day ten. The window ends at midnight between January 15 and 16 (00:00 on January 16).

**January 15 at 18:00:** If you clear outbound immigration then, 234 hours have elapsed. You’re within the window with six hours to spare.

**January 16 at 18:00:** That’s 258 hours after the clock started. You’re 18 hours too late. Look for an earlier connection to Tokyo.

Those times refer to clearing outbound immigration, not scheduled takeoff. Before booking, check that your confirmed onward ticket shows a departure date and seat that meet the transit requirements. Don’t assume you can book a flight outside the permitted period by going through passport control early.

Work backward from your airline’s check-in and boarding deadlines. Leave room for traffic, bag drop and lines at immigration. Follow the deadline on your permit. If a cancellation puts it at risk, contact immigration before it expires rather than assuming a new booking extends your stay.`
          : "For 240-hour transit, the 10-day clock starts at 00:00 on the calendar day after you enter mainland China. Always allow a buffer before 23:59 on your final permitted day and double-check the exact stamp date given by immigration.",
      },
    ],
  };

  return { route, content, countryLabel, recommendedMode, recommendedDays };
}

export function buildPortRouteAndContent(slug: string): {
  route: Route;
  content: PageContent;
  port: PseoPort;
} | null {
  const port = getPortBySlug(slug);
  if (!port) return null;

  const path = `/ports/${port.slug}/`;
  const title = `${port.name} (${port.code}) 240-Hour Visa-Free Transit Guide — ChinaTips`;
  const description = `How to use China's 240-hour (10-day) visa-free transit at ${port.name} (${port.code}) in ${port.city}, ${port.province}. Eligible routes, counter steps, and cross-province travel.`;

  const route: Route = {
    path,
    contentKey: `port-${port.slug}`,
    title,
    description,
    index: isIndexedPortSlug(port.slug),
    canonical: path,
    navLabel: `${port.city} (${port.code})`,
    lastModified: CHECKED_AT_ISO,
  };

  const content: PageContent = {
    title,
    description,
    h1: `${port.name} (${port.code}): 240-hour visa-free transit guide`,
    heroText: `${port.name} is an official National Immigration Administration open port in ${port.province}. Eligible 57-country passport holders can stay up to 240 hours (10 days) and travel only within designated areas of China's 24 participating regions with a confirmed onward ticket to a third country or region.`,
    ctas: [
      { label: `Plan a trip starting in ${port.city}`, href: `/trip-planner/?days=10&hub=${port.plannerHub}`, primary: true },
      { label: "Arrival Readiness Kit", href: "/before-you-go/", primary: false },
    ],
    sections: [
      {
        id: "port-facts",
        title: `${port.city} (${port.code}) transit facts at a glance`,
        body: `Verified ${CHECKED_AT_DISPLAY} against the [National Immigration Administration 240-hour transit policy](https://en.nia.gov.cn/n147418/n147463/c183412/content.html).`,
        table: {
          caption: `Key entry details for ${port.name}`,
          columns: ["Item", "Details"],
          rows: [
            { cells: ["Port & Province", `${port.name} (${port.code}) · ${port.province}`] },
            { cells: ["Maximum transit stay", "240 hours (10 full days starting 00:00 the day after arrival)"] },
            { cells: ["Cross-province travel", "Allowed across China's 24 participating provinces & municipalities; you may exit from a different approved open port"] },
            { cells: ["City transfer", port.transferSummary] },
            { cells: ["On-arrival procedure", port.borderCounterNote] },
          ],
          lastCheckedAt: CHECKED_AT_ISO,
        },
      },
      {
        id: "sample-routes",
        title: `Valid onward routes through ${port.city} (${port.code})`,
        body: "To qualify under the third-country/region rule, the country or region immediately before China must differ from your first destination immediately after China. Hong Kong, Macau, and Taiwan count as valid third regions.",
        items: [
          ...port.sampleValidRoutes.map((r) => ({
            title: `Valid · ${r}`,
            body: "Origin and onward destination are different countries/regions. Bring a printed onward booking showing confirmed seat and departure date within 240 hours.",
          })),
          {
            title: `Nearby rail & cross-province connections from ${port.city}`,
            body: `Popular stops within the permitted 24-province area: ${port.nearbyDestinations.join(" · ")}.`,
          },
        ],
      },
      {
        id: "arrival-checklist",
        title: `What to have ready before landing at ${port.code}`,
        body: "Keep these four items accessible offline before you reach the temporary entry counter:\n\n- **Valid ordinary passport** (at least 3 months remaining validity recommended by NIA; airlines may require 6 months).\n- **Printed onward ticket** to a third country or region with confirmed seat and date within 240 hours.\n- **Hotel booking confirmation** showing your first night's address in Chinese and English.\n- **Working mobile data & payment app**: set up an eSIM plus Alipay/WeChat Pay in our [Before You Go Readiness Kit](/before-you-go/) before departure so you can buy airport metro tickets or call a Didi immediately after clearing customs.",
      },
    ],
    faq: [
      {
        question: `Can I enter at ${port.name} (${port.code}) and depart from another Chinese city?`,
        answer: "Yes. Under China's 240-hour visa-free transit rules, eligible travelers may cross provincial boundaries only within the designated stay areas and exit through a port permitted for their itinerary, provided their onward ticket goes to a third country or region within 240 hours.",
      },
      {
        question: `How long does the 240-hour transit counter take at ${port.code}?`,
        answer: "Plan 30 to 60 minutes depending on international arrival waves. Having a printed onward ticket and hotel address speeds up inspection significantly.",
      },
      {
        question: "Does a self-transfer on two separate airlines qualify?",
        answer: "Yes, as long as both flights have confirmed seats and dates showing a clear A → China → C third-country/region sequence within 240 hours and you confirm boarding rules with your inbound airline before departure.",
      },
    ],
  };

  return { route, content, port };
}
