// ChinaTips visa-free policy engine — pure data + logic, no DOM, no imports.
//
// Single source of truth for the Visa Checker, 240-hour Transit Route Checker,
// and Passport Reference table. checks/measure-policy.mjs drives these exact
// functions directly in Node, so tested paths and shipped UI never drift.
//
// Official sources verified 18 December 2026:
// - Chinese Embassy consular notice (1 December 2026): unilateral 30-day waiver
//   extended through 31 December 2028 for ordinary passports of ~50 countries.
// - UK temporary measure: 17 February 2026 – 31 December 2026 (British citizens only).
// - Russia unilateral notice: valid through 31 December 2027.
// - National Immigration Administration (NIA): 240-hour (10-day) visa-free
//   transit for 57 countries across 65 open ports in 24 permitted provinces,
//   clock starting 00:00 the day following entry.
// - Bilateral mutual visa-exemption agreements: 31 countries (ordinary passports).
// - Hainan 30-day visa-free entry: 61 countries (island only).

export const CHECKED_AT_DISPLAY = "18 December 2026";
export const CHECKED_AT_ISO = "2026-12-18";
export const NOTICE_EXPIRY_DISPLAY = "31 December 2028";
export const UK_EXPIRY_DISPLAY = "31 December 2026";
export const RUSSIA_EXPIRY_DISPLAY = "31 December 2027";

/** Full ordinary-passport country list (~195 countries & territories), sorted alphabetically. */
export const PASSPORT_COUNTRIES = [
  { value: "afghanistan", label: "Afghanistan" },
  { value: "albania", label: "Albania" },
  { value: "algeria", label: "Algeria" },
  { value: "andorra", label: "Andorra" },
  { value: "angola", label: "Angola" },
  { value: "antigua-and-barbuda", label: "Antigua and Barbuda" },
  { value: "argentina", label: "Argentina" },
  { value: "armenia", label: "Armenia" },
  { value: "australia", label: "Australia" },
  { value: "austria", label: "Austria" },
  { value: "azerbaijan", label: "Azerbaijan" },
  { value: "bahamas", label: "Bahamas" },
  { value: "bahrain", label: "Bahrain" },
  { value: "bangladesh", label: "Bangladesh" },
  { value: "barbados", label: "Barbados" },
  { value: "belarus", label: "Belarus" },
  { value: "belgium", label: "Belgium" },
  { value: "belize", label: "Belize" },
  { value: "benin", label: "Benin" },
  { value: "bhutan", label: "Bhutan" },
  { value: "bolivia", label: "Bolivia" },
  { value: "bosnia-and-herzegovina", label: "Bosnia and Herzegovina" },
  { value: "botswana", label: "Botswana" },
  { value: "brazil", label: "Brazil" },
  { value: "brunei", label: "Brunei" },
  { value: "bulgaria", label: "Bulgaria" },
  { value: "burkina-faso", label: "Burkina Faso" },
  { value: "burundi", label: "Burundi" },
  { value: "cabo-verde", label: "Cabo Verde" },
  { value: "cambodia", label: "Cambodia" },
  { value: "cameroon", label: "Cameroon" },
  { value: "canada", label: "Canada" },
  { value: "central-african-republic", label: "Central African Republic" },
  { value: "chad", label: "Chad" },
  { value: "chile", label: "Chile" },
  { value: "colombia", label: "Colombia" },
  { value: "comoros", label: "Comoros" },
  { value: "congo", label: "Congo" },
  { value: "costa-rica", label: "Costa Rica" },
  { value: "cote-divoire", label: "Côte d'Ivoire" },
  { value: "croatia", label: "Croatia" },
  { value: "cuba", label: "Cuba" },
  { value: "cyprus", label: "Cyprus" },
  { value: "czechia", label: "Czechia (Czech Republic)" },
  { value: "democratic-republic-of-the-congo", label: "Democratic Republic of the Congo" },
  { value: "denmark", label: "Denmark" },
  { value: "djibouti", label: "Djibouti" },
  { value: "dominica", label: "Dominica" },
  { value: "dominican-republic", label: "Dominican Republic" },
  { value: "ecuador", label: "Ecuador" },
  { value: "egypt", label: "Egypt" },
  { value: "el-salvador", label: "El Salvador" },
  { value: "equatorial-guinea", label: "Equatorial Guinea" },
  { value: "eritrea", label: "Eritrea" },
  { value: "estonia", label: "Estonia" },
  { value: "eswatini", label: "Eswatini" },
  { value: "ethiopia", label: "Ethiopia" },
  { value: "fiji", label: "Fiji" },
  { value: "finland", label: "Finland" },
  { value: "france", label: "France" },
  { value: "gabon", label: "Gabon" },
  { value: "gambia", label: "Gambia" },
  { value: "georgia", label: "Georgia" },
  { value: "germany", label: "Germany" },
  { value: "ghana", label: "Ghana" },
  { value: "greece", label: "Greece" },
  { value: "grenada", label: "Grenada" },
  { value: "guatemala", label: "Guatemala" },
  { value: "guinea", label: "Guinea" },
  { value: "guinea-bissau", label: "Guinea-Bissau" },
  { value: "guyana", label: "Guyana" },
  { value: "haiti", label: "Haiti" },
  { value: "honduras", label: "Honduras" },
  { value: "hungary", label: "Hungary" },
  { value: "iceland", label: "Iceland" },
  { value: "india", label: "India" },
  { value: "indonesia", label: "Indonesia" },
  { value: "iran", label: "Iran" },
  { value: "iraq", label: "Iraq" },
  { value: "ireland", label: "Ireland" },
  { value: "israel", label: "Israel" },
  { value: "italy", label: "Italy" },
  { value: "jamaica", label: "Jamaica" },
  { value: "japan", label: "Japan" },
  { value: "jordan", label: "Jordan" },
  { value: "kazakhstan", label: "Kazakhstan" },
  { value: "kenya", label: "Kenya" },
  { value: "kiribati", label: "Kiribati" },
  { value: "kuwait", label: "Kuwait" },
  { value: "kyrgyzstan", label: "Kyrgyzstan" },
  { value: "laos", label: "Laos" },
  { value: "latvia", label: "Latvia" },
  { value: "lebanon", label: "Lebanon" },
  { value: "lesotho", label: "Lesotho" },
  { value: "liberia", label: "Liberia" },
  { value: "libya", label: "Libya" },
  { value: "liechtenstein", label: "Liechtenstein" },
  { value: "lithuania", label: "Lithuania" },
  { value: "luxembourg", label: "Luxembourg" },
  { value: "madagascar", label: "Madagascar" },
  { value: "malawi", label: "Malawi" },
  { value: "malaysia", label: "Malaysia" },
  { value: "maldives", label: "Maldives" },
  { value: "mali", label: "Mali" },
  { value: "malta", label: "Malta" },
  { value: "marshall-islands", label: "Marshall Islands" },
  { value: "mauritania", label: "Mauritania" },
  { value: "mauritius", label: "Mauritius" },
  { value: "mexico", label: "Mexico" },
  { value: "micronesia", label: "Micronesia" },
  { value: "moldova", label: "Moldova" },
  { value: "monaco", label: "Monaco" },
  { value: "mongolia", label: "Mongolia" },
  { value: "montenegro", label: "Montenegro" },
  { value: "morocco", label: "Morocco" },
  { value: "mozambique", label: "Mozambique" },
  { value: "myanmar", label: "Myanmar" },
  { value: "namibia", label: "Namibia" },
  { value: "nauru", label: "Nauru" },
  { value: "nepal", label: "Nepal" },
  { value: "netherlands", label: "Netherlands" },
  { value: "new-zealand", label: "New Zealand" },
  { value: "nicaragua", label: "Nicaragua" },
  { value: "niger", label: "Niger" },
  { value: "nigeria", label: "Nigeria" },
  { value: "north-korea", label: "North Korea" },
  { value: "north-macedonia", label: "North Macedonia" },
  { value: "norway", label: "Norway" },
  { value: "oman", label: "Oman" },
  { value: "pakistan", label: "Pakistan" },
  { value: "palau", label: "Palau" },
  { value: "palestine", label: "Palestine" },
  { value: "panama", label: "Panama" },
  { value: "papua-new-guinea", label: "Papua New Guinea" },
  { value: "paraguay", label: "Paraguay" },
  { value: "peru", label: "Peru" },
  { value: "philippines", label: "Philippines" },
  { value: "poland", label: "Poland" },
  { value: "portugal", label: "Portugal" },
  { value: "qatar", label: "Qatar" },
  { value: "romania", label: "Romania" },
  { value: "russia", label: "Russia" },
  { value: "rwanda", label: "Rwanda" },
  { value: "saint-kitts-and-nevis", label: "Saint Kitts and Nevis" },
  { value: "saint-lucia", label: "Saint Lucia" },
  { value: "saint-vincent-and-the-grenadines", label: "Saint Vincent and the Grenadines" },
  { value: "samoa", label: "Samoa" },
  { value: "san-marino", label: "San Marino" },
  { value: "sao-tome-and-principe", label: "São Tomé and Príncipe" },
  { value: "saudi-arabia", label: "Saudi Arabia" },
  { value: "senegal", label: "Senegal" },
  { value: "serbia", label: "Serbia" },
  { value: "seychelles", label: "Seychelles" },
  { value: "sierra-leone", label: "Sierra Leone" },
  { value: "singapore", label: "Singapore" },
  { value: "slovakia", label: "Slovakia" },
  { value: "slovenia", label: "Slovenia" },
  { value: "solomon-islands", label: "Solomon Islands" },
  { value: "somalia", label: "Somalia" },
  { value: "south-africa", label: "South Africa" },
  { value: "south-korea", label: "South Korea" },
  { value: "south-sudan", label: "South Sudan" },
  { value: "spain", label: "Spain" },
  { value: "sri-lanka", label: "Sri Lanka" },
  { value: "sudan", label: "Sudan" },
  { value: "suriname", label: "Suriname" },
  { value: "sweden", label: "Sweden" },
  { value: "switzerland", label: "Switzerland" },
  { value: "syria", label: "Syria" },
  { value: "tajikistan", label: "Tajikistan" },
  { value: "tanzania", label: "Tanzania" },
  { value: "thailand", label: "Thailand" },
  { value: "timor-leste", label: "Timor-Leste" },
  { value: "togo", label: "Togo" },
  { value: "tonga", label: "Tonga" },
  { value: "trinidad-and-tobago", label: "Trinidad and Tobago" },
  { value: "tunisia", label: "Tunisia" },
  { value: "turkey", label: "Turkey" },
  { value: "turkmenistan", label: "Turkmenistan" },
  { value: "tuvalu", label: "Tuvalu" },
  { value: "uganda", label: "Uganda" },
  { value: "ukraine", label: "Ukraine" },
  { value: "united-arab-emirates", label: "United Arab Emirates" },
  { value: "united-kingdom", label: "United Kingdom" },
  { value: "united-states", label: "United States" },
  { value: "uruguay", label: "Uruguay" },
  { value: "uzbekistan", label: "Uzbekistan" },
  { value: "vanuatu", label: "Vanuatu" },
  { value: "vatican-city", label: "Vatican City" },
  { value: "venezuela", label: "Venezuela" },
  { value: "vietnam", label: "Vietnam" },
  { value: "yemen", label: "Yemen" },
  { value: "zambia", label: "Zambia" },
  { value: "zimbabwe", label: "Zimbabwe" },
];

/** Regions outside mainland China for the 240h transit A → China → C checker.
 * Hong Kong, Macau, and Taiwan qualify as distinct third regions under NIA rules. */
export const TRANSIT_REGIONS = [
  { value: "hong-kong", label: "Hong Kong SAR (valid third region)" },
  { value: "macau", label: "Macau SAR (valid third region)" },
  { value: "taiwan", label: "Taiwan, China (valid third region)" },
  { value: "united-states", label: "United States" },
  { value: "united-kingdom", label: "United Kingdom" },
  { value: "japan", label: "Japan" },
  { value: "south-korea", label: "South Korea" },
  { value: "singapore", label: "Singapore" },
  { value: "thailand", label: "Thailand" },
  { value: "malaysia", label: "Malaysia" },
  { value: "vietnam", label: "Vietnam" },
  { value: "australia", label: "Australia" },
  { value: "new-zealand", label: "New Zealand" },
  { value: "canada", label: "Canada" },
  { value: "germany", label: "Germany" },
  { value: "france", label: "France" },
  { value: "netherlands", label: "Netherlands" },
  { value: "italy", label: "Italy" },
  { value: "spain", label: "Spain" },
  { value: "switzerland", label: "Switzerland" },
  { value: "united-arab-emirates", label: "United Arab Emirates" },
  { value: "qatar", label: "Qatar" },
  { value: "turkey", label: "Turkey" },
  { value: "indonesia", label: "Indonesia" },
  { value: "philippines", label: "Philippines" },
  { value: "india", label: "India" },
  { value: "brazil", label: "Brazil" },
  { value: "mexico", label: "Mexico" },
  { value: "other-origin", label: "Other country / region A" },
  { value: "other-onward", label: "Other country / region B" },
];

/** Curated major NIA-approved open ports for 240-hour visa-free transit across
 * the 24 permitted provinces/municipalities (cross-province travel allowed). */
export const TRANSIT_OPEN_PORTS = [
  { id: "PEK", label: "Beijing Capital Airport (PEK)", city: "Beijing", province: "Beijing" },
  { id: "PKX", label: "Beijing Daxing Airport (PKX)", city: "Beijing", province: "Beijing" },
  { id: "PVG", label: "Shanghai Pudong Airport (PVG)", city: "Shanghai", province: "Shanghai" },
  { id: "SHA", label: "Shanghai Hongqiao Airport (SHA)", city: "Shanghai", province: "Shanghai" },
  { id: "CAN", label: "Guangzhou Baiyun Airport (CAN)", city: "Guangzhou", province: "Guangdong" },
  { id: "SZX", label: "Shenzhen Bao'an Airport (SZX)", city: "Shenzhen", province: "Guangdong" },
  { id: "SHEKOU", label: "Shenzhen Shekou Port (Ferry from HK/Macau)", city: "Shenzhen", province: "Guangdong" },
  { id: "TFU", label: "Chengdu Tianfu Airport (TFU)", city: "Chengdu", province: "Sichuan" },
  { id: "CKG", label: "Chongqing Jiangbei Airport (CKG)", city: "Chongqing", province: "Chongqing" },
  { id: "XIY", label: "Xi'an Xianyang Airport (XIY)", city: "Xi'an", province: "Shaanxi" },
  { id: "HGH", label: "Hangzhou Xiaoshan Airport (HGH)", city: "Hangzhou", province: "Zhejiang" },
  { id: "NKG", label: "Nanjing Lukou Airport (NKG)", city: "Nanjing", province: "Jiangsu" },
  { id: "XMN", label: "Xiamen Gaoqi Airport (XMN)", city: "Xiamen", province: "Fujian" },
  { id: "KMG", label: "Kunming Changshui Airport (KMG)", city: "Kunming", province: "Yunnan" },
  { id: "KWL", label: "Guilin Liangjiang Airport (KWL)", city: "Guilin", province: "Guangxi" },
  { id: "DYG", label: "Zhangjiajie Hehua Airport (DYG)", city: "Zhangjiajie", province: "Hunan" },
  { id: "CSX", label: "Changsha Huanghua Airport (CSX)", city: "Changsha", province: "Hunan" },
  { id: "WUH", label: "Wuhan Tianhe Airport (WUH)", city: "Wuhan", province: "Hubei" },
  { id: "TAO", label: "Qingdao Jiaodong Airport (TAO)", city: "Qingdao", province: "Shandong" },
  { id: "TSN", label: "Tianjin Binhai Airport (TSN)", city: "Tianjin", province: "Tianjin" },
  { id: "HRB", label: "Harbin Taiping Airport (HRB)", city: "Harbin", province: "Heilongjiang" },
  { id: "DLC", label: "Dalian Zhoushuizi Airport (DLC)", city: "Dalian", province: "Liaoning" },
  { id: "CGO", label: "Zhengzhou Xinzheng Airport (CGO)", city: "Zhengzhou", province: "Henan" },
  { id: "HAK", label: "Haikou Meilan Airport (HAK)", city: "Haikou", province: "Hainan" },
  { id: "SYX", label: "Sanya Phoenix Airport (SYX)", city: "Sanya", province: "Hainan" },
];

/** 30-day unilateral visa-free waiver countries (~50 ordinary passports).
 * Extended through 31 December 2028 on 1 December 2026; UK temporary notice
 * runs through 31 December 2026 (British citizens only); Russia through 31 Dec 2027. */
export const UNILATERAL_30 = new Set([
  // Europe (35)
  "andorra",
  "austria",
  "belgium",
  "bulgaria",
  "croatia",
  "cyprus",
  "denmark",
  "estonia",
  "finland",
  "france",
  "germany",
  "greece",
  "hungary",
  "iceland",
  "ireland",
  "italy",
  "latvia",
  "liechtenstein",
  "luxembourg",
  "malta",
  "monaco",
  "montenegro",
  "netherlands",
  "north-macedonia",
  "norway",
  "poland",
  "portugal",
  "romania",
  "russia",
  "slovakia",
  "slovenia",
  "spain",
  "sweden",
  "switzerland",
  "united-kingdom",
  // Asia-Pacific (9)
  "australia",
  "bahrain",
  "brunei",
  "japan",
  "kuwait",
  "new-zealand",
  "oman",
  "saudi-arabia",
  "south-korea",
  // Americas (6)
  "argentina",
  "brazil",
  "canada",
  "chile",
  "peru",
  "uruguay",
]);

/** Passports on unilateral-30 with country-specific notice caveats. */
const UNILATERAL_SPECIAL_NOTE = new Map([
  ["united-kingdom", "uk-temporary"],
  ["russia", "russia-2027"],
]);

/** Bilateral mutual visa-exemption agreements for ordinary passports (31 countries). */
export const MUTUAL_AGREEMENTS = new Set([
  "albania",
  "antigua-and-barbuda",
  "armenia",
  "azerbaijan",
  "bahamas",
  "barbados",
  "belarus",
  "bosnia-and-herzegovina",
  "brunei",
  "dominica",
  "ecuador",
  "fiji",
  "georgia",
  "grenada",
  "kazakhstan",
  "malaysia",
  "maldives",
  "mauritius",
  "qatar",
  "samoa",
  "san-marino",
  "serbia",
  "seychelles",
  "singapore",
  "solomon-islands",
  "suriname",
  "thailand",
  "tonga",
  "united-arab-emirates",
  "uzbekistan",
]);

/** 240-hour (10-day) visa-free transit eligible countries (57 countries per NIA). */
export const TRANSIT_57 = new Set([
  // Europe (40)
  "albania",
  "austria",
  "belarus",
  "belgium",
  "bosnia-and-herzegovina",
  "bulgaria",
  "croatia",
  "cyprus",
  "czechia",
  "denmark",
  "estonia",
  "finland",
  "france",
  "germany",
  "greece",
  "hungary",
  "iceland",
  "ireland",
  "italy",
  "latvia",
  "lithuania",
  "luxembourg",
  "malta",
  "monaco",
  "montenegro",
  "netherlands",
  "north-macedonia",
  "norway",
  "poland",
  "portugal",
  "romania",
  "russia",
  "serbia",
  "slovakia",
  "slovenia",
  "spain",
  "sweden",
  "switzerland",
  "ukraine",
  "united-kingdom",
  // Americas (6)
  "argentina",
  "brazil",
  "canada",
  "chile",
  "mexico",
  "united-states",
  // Oceania (2)
  "australia",
  "new-zealand",
  // Asia (9)
  "brunei",
  "indonesia",
  "japan",
  "kyrgyzstan",
  "qatar",
  "singapore",
  "south-korea",
  "united-arab-emirates",
  "vietnam",
]);

/** Hainan 30-day visa-free entry list (61 countries — island only). */
export const HAINAN_61 = new Set([
  "albania",
  "argentina",
  "australia",
  "austria",
  "belarus",
  "belgium",
  "bosnia-and-herzegovina",
  "brazil",
  "brunei",
  "bulgaria",
  "canada",
  "chile",
  "croatia",
  "cyprus",
  "czechia",
  "denmark",
  "estonia",
  "finland",
  "france",
  "germany",
  "greece",
  "hungary",
  "iceland",
  "indonesia",
  "ireland",
  "italy",
  "japan",
  "kazakhstan",
  "kyrgyzstan",
  "latvia",
  "lithuania",
  "luxembourg",
  "malaysia",
  "malta",
  "mexico",
  "monaco",
  "montenegro",
  "netherlands",
  "new-zealand",
  "north-macedonia",
  "norway",
  "philippines",
  "poland",
  "portugal",
  "qatar",
  "romania",
  "russia",
  "serbia",
  "singapore",
  "slovakia",
  "slovenia",
  "south-korea",
  "spain",
  "sweden",
  "switzerland",
  "thailand",
  "ukraine",
  "united-arab-emirates",
  "united-kingdom",
  "united-states",
  "vietnam",
]);

/**
 * Resolve one visa-free eligibility check.
 * @param {string} countryId select value, "" when empty
 * @param {string} modeId "direct-30" | "transit-240" | "hainan"
 */
export function checkVisa(countryId, modeId) {
  const country = String(countryId ?? "").trim().toLowerCase();
  const mode = String(modeId ?? "").trim();

  if (!country) {
    return { status: "error", reason: "missing-country" };
  }
  if (!mode) {
    return { status: "error", reason: "missing-mode" };
  }

  const mutual = MUTUAL_AGREEMENTS.has(country);

  if (mode === "direct-30") {
    if (mutual) {
      return {
        status: "success",
        reason: "covered",
        result: "mutual",
        exemption: "Mutual visa-exemption agreement",
        days: "30 days per visit",
        note: "mutual",
        expiry: "Bilateral treaty (no unilateral sunset)",
      };
    }
    if (UNILATERAL_30.has(country)) {
      const specialNote = UNILATERAL_SPECIAL_NOTE.get(country) ?? null;
      const expiry =
        specialNote === "uk-temporary"
          ? UK_EXPIRY_DISPLAY
          : specialNote === "russia-2027"
            ? RUSSIA_EXPIRY_DISPLAY
            : NOTICE_EXPIRY_DISPLAY;
      return {
        status: "success",
        reason: "covered",
        result: "unilateral30",
        exemption: "30-day unilateral visa-free entry",
        days: "30 days",
        note: specialNote,
        expiry,
      };
    }
    return {
      status: "success",
      reason: "honest",
      result: "not-covered",
      exemption: "Not on the visa-free list",
      days: null,
      note: null,
    };
  }

  if (mode === "transit-240") {
    if (TRANSIT_57.has(country)) {
      return {
        status: "success",
        reason: "covered",
        result: "transit",
        exemption: "240-hour visa-free transit",
        days: "10 days",
        note: "transit",
        expiry: "Standing NIA policy (65 open ports, 24 provinces)",
      };
    }
    return {
      status: "success",
      reason: "honest",
      result: "not-covered",
      exemption: "Not on the visa-free list",
      days: null,
      note: null,
    };
  }

  if (mode === "hainan") {
    if (mutual) {
      return {
        status: "success",
        reason: "covered",
        result: "mutual",
        exemption: "Mutual visa-exemption agreement",
        days: "30 days per visit",
        note: "mutual",
        expiry: "Bilateral treaty (covers Hainan and mainland China)",
      };
    }
    if (HAINAN_61.has(country)) {
      return {
        status: "success",
        reason: "covered",
        result: "hainan",
        exemption: "Hainan visa-free entry",
        days: "30 days",
        note: "hainan",
        expiry: "Standing Hainan policy (island only)",
      };
    }
    return {
      status: "success",
      reason: "honest",
      result: "not-covered",
      exemption: "Not on the visa-free list",
      days: null,
      note: null,
    };
  }

  return { status: "error", reason: "unknown-mode" };
}

/** Add whole calendar days to a YYYY-MM-DD date string in UTC. */
function addIsoDays(isoDate, deltaDays) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate ?? "").trim());
  if (!match) return null;
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (Number.isNaN(dt.getTime())) return null;
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Validate a 240-hour visa-free transit itinerary (Country A → China Port → Country C)
 * and compute the official 240-hour stay deadline starting 00:00 the day after arrival.
 */
export function checkTransitRoute({
  countryId,
  originRegion,
  entryPortId,
  onwardRegion,
  arrivalDate = "",
}) {
  const country = String(countryId ?? "").trim().toLowerCase();
  const origin = String(originRegion ?? "").trim().toLowerCase();
  const onward = String(onwardRegion ?? "").trim().toLowerCase();
  const portId = String(entryPortId ?? "").trim().toUpperCase();

  if (!country) {
    return { status: "error", reason: "missing-country" };
  }
  if (!TRANSIT_57.has(country)) {
    return {
      status: "invalid",
      reason: "passport-not-eligible",
      summary: "This passport is not on the 57-country 240-hour transit list.",
    };
  }

  const port = TRANSIT_OPEN_PORTS.find((p) => p.id === portId) ?? null;

  let windowInfo = null;
  if (arrivalDate && String(arrivalDate).trim() !== "") {
    const clockStart = addIsoDays(arrivalDate, 1);
    const latestExit = addIsoDays(arrivalDate, 10);
    if (clockStart && latestExit) {
      windowInfo = {
        arrivalDate: String(arrivalDate).trim(),
        clockStart: `${clockStart} 00:00`,
        latestExit: `${latestExit} 23:59`,
      };
    }
  }

  if (!origin || !onward) {
    return {
      status: "incomplete",
      reason: "missing-route",
      port,
      window: windowInfo,
      summary: "Pick both where you arrive from and your next destination after China to validate the third-country rule.",
    };
  }

  if (origin === onward) {
    return {
      status: "invalid",
      reason: "round-trip",
      port,
      window: windowInfo,
      summary: "Round-trip flights back to the same country or region do not qualify for 240-hour visa-free transit.",
    };
  }

  return {
    status: "valid",
    reason: "third-country-confirmed",
    port,
    window: windowInfo,
    summary: port
      ? `Route satisfies the third-country rule via ${port.label}. Cross-province travel across China's 24 permitted provinces is allowed within 240 hours.`
      : "Route satisfies the third-country rule. Confirm that both entry and exit ports are on the NIA 65-port list.",
  };
}
