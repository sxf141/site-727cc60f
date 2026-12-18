// ChinaTips Arrival Readiness & Connectivity engine — pure data + logic, no DOM.
// Powers the interactive Before You Go checklist and eSIM vs. VPN recommender.

export const READINESS_CATEGORIES = [
  {
    id: "entry",
    title: "1. Entry & border documents",
    items: [
      {
        id: "entry-visa-check",
        label: "Confirm your passport eligibility and maximum stay window",
        detail: "Match direct 30-day entry vs 240-hour third-country transit before paying for flights.",
        href: "/#check",
      },
      {
        id: "entry-print-tickets",
        label: "Save offline & printed copies of onward ticket and first hotel booking",
        detail: "Essential at the 240-hour Temporary Entry Permit desk and airline check-in.",
      },
      {
        id: "entry-passport-validity",
        label: "Check passport validity (6+ months recommended) and blank pages",
        detail: "Airlines often enforce stricter passport validity rules than border minimums.",
      },
    ],
  },
  {
    id: "payments",
    title: "2. Cashless payments (Alipay & WeChat Pay)",
    items: [
      {
        id: "pay-alipay",
        label: "Install Alipay, verify passport ID, and link a foreign Visa/Mastercard",
        detail: "International card fees (3%) are waived on single merchant payments up to ¥200.",
      },
      {
        id: "pay-wechat",
        label: "Set up WeChat Pay as a backup wallet before departure",
        detail: "Some smaller food stalls, scenic kiosks, and mini-programs prefer WeChat.",
      },
      {
        id: "pay-fallback",
        label: "Pack small RMB cash + a physical card with PIN & bank overseas number",
        detail: "Never rely on a single phone or card for your first airport taxi or meal.",
      },
    ],
  },
  {
    id: "connectivity",
    title: "3. Mobile data, eSIM & firewall",
    items: [
      {
        id: "net-esim",
        label: "Install your international travel eSIM or confirm home roaming before boarding",
        detail: "International roaming data routes outside China's firewall without needing a VPN on cellular.",
      },
      {
        id: "net-offline-packs",
        label: "Download offline Chinese translation pack and city maps before takeoff",
        detail: "Covers dead zones in airport basements, high-speed rail tunnels, and subways.",
      },
      {
        id: "net-backup-vpn",
        label: "If using a laptop on hotel Wi-Fi, install & test a backup VPN before flying",
        detail: "VPN websites and app stores are difficult to reach once already on mainland Wi-Fi.",
      },
    ],
  },
  {
    id: "transit",
    title: "4. High-speed rail & local transport",
    items: [
      {
        id: "transit-rail",
        label: "Verify your passport on Railway 12306 (English) or Trip.com",
        detail: "High-speed train tickets release 15 days before departure; popular routes sell out fast.",
      },
      {
        id: "transit-metro",
        label: "Activate city subway Transport QR inside Alipay (Transport tab)",
        detail: "Tap in and out of Beijing, Shanghai, Guangzhou, and Chengdu metros without ticket machines.",
      },
      {
        id: "transit-didi",
        label: "Test opening Didi ride-hailing inside Alipay mini-programs",
        detail: "Built-in English interface, live map pin, and automatic payment from your linked foreign card.",
      },
    ],
  },
  {
    id: "bookings",
    title: "5. Maps, sights & Chinese address cards",
    items: [
      {
        id: "book-maps",
        label: "Install Apple Maps (iOS) or Amap (Gaode Maps English) for accurate navigation",
        detail: "Google Maps is outdated and misaligned inside mainland China due to GCJ-02 coordinates.",
      },
      {
        id: "book-sights",
        label: "Reserve passport-bound major sights 7–14 days ahead",
        detail: "Forbidden City, National Museum, Terracotta Army, and Zhangjiajie require advance timed slots.",
      },
      {
        id: "book-chinese-address",
        label: "Save your hotel name and street address in Chinese characters offline",
        detail: "Show directly to taxi drivers or immigration officers if mobile signal drops.",
      },
    ],
  },
];

export const APP_SWAP_ROWS = [
  {
    home: "Google Maps",
    china: "Apple Maps (iOS) or Amap / Gaode (English mode)",
    note: "Google Maps has broken coordinates and missing transit data in mainland China.",
  },
  {
    home: "Uber / Bolt / Grab",
    china: "Didi mini-program inside Alipay",
    note: "English UI built in; bills your linked foreign Visa/Mastercard automatically.",
  },
  {
    home: "Apple Pay / Contactless Card",
    china: "Alipay (primary) + WeChat Pay (backup)",
    note: "Accepted everywhere from metro gates to street dumplings; 3% foreign-card fee waived ≤ ¥200.",
  },
  {
    home: "WhatsApp / Gmail / Instagram",
    china: "International roaming eSIM (cellular) or pre-installed VPN (Wi-Fi)",
    note: "Roaming eSIMs route outside the firewall automatically; local Chinese SIMs do not.",
  },
  {
    home: "Eurail / Amtrak",
    china: "Railway 12306 (official English app) or Trip.com",
    note: "Passport acts as your e-ticket at station gates; tickets open 15 days in advance.",
  },
  {
    home: "Google Translate",
    china: "Offline Chinese pack + camera menu translate (or Pleco)",
    note: "Download Simplified Chinese offline before departure for menus and train signs.",
  },
];

/**
 * Deterministic 3-question connectivity recommendation for mainland China.
 * @param {{ esimReady: "yes" | "no" | "unsure", wifiNeed: "phone-only" | "laptop-wifi", tripLength: "short" | "long" }} input
 */
export function recommendConnectivity(input) {
  const esimReady = input?.esimReady ?? "yes";
  const wifiNeed = input?.wifiNeed ?? "phone-only";
  const tripLength = input?.tripLength ?? "short";

  if (esimReady === "no") {
    return {
      code: "roaming-plus-vpn",
      badge: "VPN + ROAMING",
      headline: "Use home-carrier roaming or a physical travel SIM + pre-installed VPN",
      summary:
        "Because your phone does not support eSIM, rely on your home carrier's international roaming pass (which routes outside the firewall on cellular) or buy a physical China/Hong Kong roaming SIM before you fly. Install and test a VPN before departure for hotel Wi-Fi.",
      steps: [
        "Confirm your phone is carrier-unlocked and check your home carrier's daily China roaming rate.",
        "Install and sign in to a China-compatible VPN before boarding — never wait until you land.",
        "If buying a local mainland SIM at the airport, expect local apps to work fast while Google, WhatsApp, and Instagram stay blocked without a VPN.",
      ],
      watchOut:
        "Mainland China airport SIM cards give you a local +86 number, which helps for some restaurant queues, but they sit behind the firewall.",
    };
  }

  if (wifiNeed === "laptop-wifi" || tripLength === "long") {
    return {
      code: "esim-plus-vpn",
      badge: "eSIM + BACKUP VPN",
      headline: "International travel eSIM for daily data + pre-installed VPN for laptop & hotel Wi-Fi",
      summary:
        "A roaming travel eSIM gives you instant, unblocked cellular access to Google, WhatsApp, Gmail, and maps the second your plane lands. Adding a pre-installed VPN covers work laptops and large uploads on hotel Wi-Fi.",
      steps: [
        "Buy and install a Greater China / Asia roaming eSIM while still on home Wi-Fi (activate data roaming only after landing).",
        "Install and test one reputable VPN on both phone and laptop before takeoff for hotel Wi-Fi sessions.",
        "Keep your home SIM active for incoming bank 3-D Secure SMS codes (turn off data roaming on your home line).",
      ],
      watchOut:
        "An eSIM only bypasses the firewall over cellular data — as soon as your phone connects to hotel Wi-Fi, standard firewall blocks apply unless your VPN is on.",
    };
  }

  return {
    code: "travel-esim",
    badge: "TRAVEL eSIM",
    headline: "International roaming eSIM — simplest, zero-VPN setup for short trips",
    summary:
      "For a phone-first trip under two weeks on an eSIM-capable device, a roaming travel eSIM (routed via Hong Kong or Singapore) is the lowest-friction option. Western apps (Google, WhatsApp, iMessage, Instagram) and Chinese apps (Alipay, WeChat, Amap) both work on cellular without toggling a VPN.",
    steps: [
      "Check your phone is carrier-unlocked and supports eSIM (Settings → Cellular/Mobile Data → Add eSIM).",
      "Install your China/Asia travel eSIM 1–2 days before departure; keep it switched off until arrival.",
      "Keep your home SIM enabled for SMS only so bank verification texts still arrive when linking or paying via Alipay.",
    ],
    watchOut:
      "Switch off hotel Wi-Fi (or keep a backup VPN) whenever you need Gmail, WhatsApp, or banking apps indoors, because Chinese hotel Wi-Fi does not route like a roaming eSIM.",
  };
}
