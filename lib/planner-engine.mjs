// ChinaTips trip planning engine — pure data + logic, no DOM, no imports.
//
// Supports 2–30 days, 4 hubs × 4 focuses OR user-selected custom cities (1–5),
// real intercity HSR durations & 2nd-class CNY fares, optional real start date
// with automatic Monday museum-closure detection + 15-day 12306 ticket release
// date calculation, and Reddit r/chinatravel Markdown export.

const MIN_DAYS = 2;
const MAX_DAYS = 30;

export const PLANNER_HUBS = [
  { value: "beijing", label: "Beijing (North–South Classic)" },
  { value: "shanghai", label: "Shanghai (East China Entry)" },
  { value: "guangzhou", label: "Guangzhou / Shenzhen (South Entry)" },
  { value: "chengdu", label: "Chengdu (West & Nature Entry)" },
];

export const PLANNER_STYLES = [
  { value: "classic", label: "Classic Highlights" },
  { value: "modern", label: "Modern & Cyberpunk" },
  { value: "nature", label: "Nature & Karst" },
  { value: "food", label: "Food & Tea Culture" },
];

/** Real high-speed rail corridors (typical fastest G-train time & 2nd-class CNY fare). */
export const HSR_CORRIDORS = [
  { from: "Beijing", to: "Shanghai", duration: "4h 30m", fareCny: 553, frequency: "Every 15–30 min" },
  { from: "Beijing", to: "Xi'an", duration: "4h 20m", fareCny: 515, frequency: "Hourly" },
  { from: "Xi'an", to: "Chengdu", duration: "3h 30m", fareCny: 263, frequency: "Every 30–45 min" },
  { from: "Xi'an", to: "Shanghai", duration: "6h 10m", fareCny: 670, frequency: "Multiple daily" },
  { from: "Chengdu", to: "Chongqing", duration: "1h 15m", fareCny: 154, frequency: "Every 15–20 min" },
  { from: "Chongqing", to: "Zhangjiajie", duration: "4h 30m", fareCny: 250, frequency: "Daily" },
  { from: "Chongqing", to: "Guilin", duration: "4h 20m", fareCny: 270, frequency: "Multiple daily" },
  { from: "Chengdu", to: "Guilin", duration: "6h 00m", fareCny: 405, frequency: "Daily" },
  { from: "Shanghai", to: "Hangzhou", duration: "55m", fareCny: 73, frequency: "Every 10–15 min" },
  { from: "Shanghai", to: "Suzhou", duration: "30m", fareCny: 40, frequency: "Every 10 min" },
  { from: "Suzhou", to: "Hangzhou", duration: "1h 25m", fareCny: 118, frequency: "Hourly" },
  { from: "Suzhou", to: "Beijing", duration: "4h 30m", fareCny: 525, frequency: "Hourly" },
  { from: "Guangzhou", to: "Shenzhen", duration: "32m", fareCny: 75, frequency: "Every 10–15 min" },
  { from: "Guangzhou", to: "Guilin", duration: "2h 30m", fareCny: 212, frequency: "Every 30–45 min" },
  { from: "Guangzhou", to: "Zhangjiajie", duration: "5h 40m", fareCny: 420, frequency: "Multiple daily" },
  { from: "Shenzhen", to: "Hong Kong (West Kowloon)", duration: "14m", fareCny: 75, frequency: "Every 15–20 min" },
  { from: "Guangzhou", to: "Hong Kong (West Kowloon)", duration: "48m", fareCny: 215, frequency: "Every 30 min" },
  { from: "Guilin", to: "Hong Kong (West Kowloon)", duration: "3h 10m", fareCny: 380, frequency: "Daily direct" },
];

const CITY_LIBRARY = {
  Beijing: {
    tag: "imperial capital",
    days: [
      "Forbidden City early, then Jingshan Park for the roofline view over the gates",
      "Great Wall at Mutianyu — first bus out, back by late afternoon",
      "Temple of Heaven in the morning, hutong lanes around Nanluoguxiang after lunch",
      "Summer Palace lake circuit, then the 798 art district if the legs allow",
      "Relaxed pace: breakfast jianbing, Beihai Park paddle boats, Peking duck for dinner",
      "Drum and Bell towers square at dusk, then a lamb-hotpot supper",
      "Olympic Green at dusk — Bird's Nest and Water Cube lit up, dumplings after",
      "Lama Temple's incense courts, then the cafes of Wudaoying hutong",
      "Second wall stretch at Juyongguan or the Ming Tombs road, early dinner near the hotel",
    ],
    arrive: "high-speed train or flight into Beijing, evening stroll near Qianmen or your hutong block",
    eve: (next, leg) => `National Museum and Tiananmen square, early night before the ${leg} to ${next}`,
    finalDay: "Slow last day: pack, pick up tea or snacks near Wangfujing, airport express with hours to spare",
    advisory: "Beijing: Book Forbidden City tickets online with your passport 7 days ahead (closed Mondays).",
  },
  Shanghai: {
    tag: "river metropolis",
    days: [
      "The Bund at sunrise, Yu Garden and the old town bazaar before the crowds",
      "Former French Concession lanes, plane trees and coffee, Tianzifang by evening",
      "Shanghai Museum, then Nanjing Road east to the river for the skyline light show",
      "Zhujiajiao water town half-day, back for riverside dinner as the lights come on",
      "Qibao old town's canal lanes, then a rooftop view under the Pudong towers",
      "Shanghai Tower observation deck at dusk, acrobatics show after",
      "West Bund art museums along the Huangpu, sunset ferry across the river",
    ],
    arrive: "into Shanghai by early afternoon, first Bund walk at dusk — the skyline does the talking",
    eve: (next, leg) => `Jing'an Temple and neighborhood bakeries, early night before the ${leg} to ${next}`,
    finalDay: "Slow last day: pack, mail postcards, maglev or airport metro with hours to spare",
    advisory: "Shanghai: Shanghai Museum closes Mondays; Pudong (PVG) takes ~60 min by metro or maglev + transfer.",
  },
  "Xi'an": {
    tag: "ancient capital",
    days: [
      "Terracotta Army at opening time, back into the city for the Muslim Quarter night market",
      "Bike the full circuit of the Ming-era City Wall, then the Bell Tower at dusk",
      "Shaanxi History Museum in the morning, Big Wild Goose Pagoda square fountain after dark",
      "Han Yang Ling's miniature terracotta armies, half a day out east",
      "Small Wild Goose Pagoda and Xi'an Museum, biangbiang noodles near Yongxingfang",
    ],
    arrive: "morning high-speed train into Xi'an, afternoon on the City Wall while the light is kind",
    eve: (next, leg) => `Beilin Museum's stone tablets in the morning, early night before the ${leg} to ${next}`,
    finalDay: "Slow last day: morning pastry walk by the Drum Tower, airport transfer with hours to spare",
    advisory: "Xi'an: Reserve Terracotta Warriors and Shaanxi History Museum online in advance using your passport.",
  },
  Chengdu: {
    tag: "sichuan basin",
    days: [
      "Giant pandas at the breeding centre at opening (07:30) — they nap by late morning",
      "People's Park teahouse, mahjong watching, then an authentic Sichuan hotpot dinner",
      "Jinli old street and Wuhou Shrine, Sichuan opera face-changing show at night",
      "Day trip to the Leshan Giant Buddha by rail, boat view if the cliff queue is long",
      "Qingcheng Mountain's shaded pilgrim path, back for mapo tofu and dan dan noodles",
      "Sanxingdui Bronze Museum half-day trip by high-speed train, relaxed evening at Taikoo Li",
    ],
    arrive: "midday flight or high-speed train into Chengdu, quiet evening around Kuanzhai Alley",
    eve: (next, leg) => `Wenshu Monastery's tea garden for a slow morning, early night before the ${leg} to ${next}`,
    finalDay: "Slow last day: one last bamboo-chair tea at People's Park, metro to Tianfu Airport with buffer",
    advisory: "Chengdu: Enter the Panda Base right at opening; Tianfu Airport (TFU) is ~60–75 min from downtown.",
  },
  Chongqing: {
    tag: "cyberpunk mountain city",
    days: [
      "Liziba monorail-through-building viewpoint, Eling Park Testbed 2, and Hongyadong lit up at dusk",
      "Yangtze River Cableway across the gorge, Raffles City Chaotianmen deck, and nine-grid hotpot",
      "Ciqikou ancient river town in the morning, Shibati hillside stairways in the afternoon",
      "Day trip to the UNESCO Dazu Rock Carvings by high-speed train",
      "Nanshan One Tree Hill night skyline overlook, late-night Chongqing xiao mian noodles",
    ],
    arrive: "high-speed train or flight into Chongqing, evening neon walk around Jiefangbei and Hongyadong",
    eve: (next, leg) => `Kuixinglou's multi-level plaza and riverside coffee, early night before the ${leg} to ${next}`,
    finalDay: "Slow last day: riverside coffee at Longmenhao old street, metro to Jiangbei Airport early",
    advisory: "Chongqing: Wear grippy walking shoes and expect vertical stairways; Apple Maps or Amap beats Google Maps here.",
  },
  Guilin: {
    tag: "karst south",
    days: [
      "Li River cruise to Yangshuo through the limestone karst peaks",
      "Yangshuo countryside by bike or bamboo raft on the Yulong River",
      "Longji rice terraces day trip — Ping'an village ridge loop on foot",
      "Xianggong Hill sunrise over the river bend, afternoon cafe by West Street",
      "Reed Flute Cave and Two Rivers & Four Lakes evening walk in Guilin",
    ],
    arrive: "flight or high-speed rail into Guilin, riverside evening by the Sun and Moon Pagodas",
    eve: (next, leg) => `Elephant Trunk Hill at first light, early night before the ${leg} to ${next}`,
    finalDay: "Slow last day: Guilin rice noodles for breakfast, unhurried transfer to airport or rail station",
    advisory: "Guilin: Book Li River cruise boats with passport ID ahead in peak months (April–October).",
  },
  Zhangjiajie: {
    tag: "quartzite pillars",
    days: [
      "Zhangjiajie National Forest Park: Bailong Elevator up to Yuanjiajie (Avatar peaks) and Tianzi Mountain",
      "Golden Whip Stream valley walk in the morning, Ten-Mile Gallery tram in the afternoon",
      "Tianmen Mountain cableway, cliffside glass skywalk, and the 999 steps to Heaven's Gate",
      "Zhangjiajie Grand Canyon glass bridge or afternoon rail trip to Furong Waterfall Ancient Town",
      "Huangshi Village loop for panoramic pillars without the heaviest crowds",
    ],
    arrive: "flight or high-speed train into Zhangjiajie, check in near Wulingyuan gate for an early start",
    eve: (next, leg) => `Quiet Tujia dinner in Wulingyuan town, early night before the ${leg} to ${next}`,
    finalDay: "Slow last day: pack rain gear, morning coffee by the mountains, airport transfer with buffer",
    advisory: "Zhangjiajie: Reserve National Forest Park and Tianmen Mountain timed entry slots online with your passport.",
  },
  Hangzhou: {
    tag: "west lake & tea hills",
    days: [
      "West Lake early walk along Su Causeway, boat to Three Pools Mirroring the Moon",
      "Longjing (Dragon Well) tea village hike through terraced tea bushes and Nine Creeks",
      "Lingyin Temple and Feilai Feng cliff carvings in the morning, Hefang Street snacks at dusk",
      "Xixi National Wetland Park wooden boardwalks, evening Impression West Lake show",
      "Grand Canal historic Gongchen Bridge district and local Hangzhou cuisine",
    ],
    arrive: "45–60 min high-speed train into Hangzhou, sunset walk along West Lake's Broken Bridge",
    eve: (next, leg) => `Morning tea tasting in Meijiawu village, early night before the ${leg} to ${next}`,
    finalDay: "Slow last day: lakeside breakfast, pack Longjing tea tins, airport or rail transfer with buffer",
    advisory: "Hangzhou: High-speed trains from Shanghai Hongqiao run every 15–20 minutes (~55 min, ¥73).",
  },
  Suzhou: {
    tag: "classical gardens & canals",
    days: [
      "Humble Administrator's Garden at opening, Suzhou Museum (I.M. Pei), and Pingjiang Road canals",
      "Tiger Hill pagoda in the morning, Master of the Nets Garden and Shantang Street lantern walk",
      "Tongli water town half-day excursion, Suzhou-style sweet squirrel fish for dinner",
      "Lion Grove rockery labyrinth and Jinji Lake modern skyline stroll at dusk",
    ],
    arrive: "30-minute high-speed train from Shanghai, afternoon stroll along Pingjiang Road's stone canals",
    eve: (next, leg) => `Quiet morning at Master of the Nets Garden, early night before the ${leg} to ${next}`,
    finalDay: "Slow last day: morning noodle soup by the canal, short train back to Shanghai for departure",
    advisory: "Suzhou: Reserve Suzhou Museum (closed Mondays) and Humble Administrator's Garden online ahead of weekends.",
  },
  Guangzhou: {
    tag: "cantonese culinary capital",
    days: [
      "Traditional morning dim sum (yum cha), Chen Clan Ancestral Hall, and Shamian Island colonnades",
      "Yongqing Fang heritage lanes, Cantonese Opera Art Museum, and Pearl River night cruise by Canton Tower",
      "Yuexiu Park and Museum of the Nanyue King, claypot rice dinner in Xiguan",
      "Baiyun Mountain cableway view, Zhujiang New Town library and Guangdong Museum",
      "Day trip to Shunde (UNESCO City of Gastronomy) for double-skin milk and roast goose",
    ],
    arrive: "flight or rail into Guangzhou, first Cantonese dinner and Pearl River skyline walk",
    eve: (next, leg) => `Morning yum cha tea house and Liwan Lake walk, early night before the ${leg} to ${next}`,
    finalDay: "Slow last day: final dim sum brunch, pack pastries, metro direct to Baiyun Airport",
    advisory: "Guangzhou: 48-minute high-speed rail link to Hong Kong West Kowloon (an approved 240h transit port).",
  },
  Shenzhen: {
    tag: "tech & coastal bay",
    days: [
      "Huaqiangbei electronics market, Civic Center skyline, and Lianhuashan Park dusk panorama",
      "OCT-LOFT creative park cafes and galleries, sunset bike path along Shenzhen Bay Park",
      "Nantou Ancient City's restored alleys and design shops, Sea World Shekou waterfront at night",
      "Dafen Oil Painting Village in the morning, Futian futuristic malls and drone-delivery park",
    ],
    arrive: "14-minute high-speed rail from Hong Kong West Kowloon or flight into SZX, evening bay walk",
    eve: (next, leg) => `Morning coffee at OCT-LOFT, early night before the ${leg} to ${next}`,
    finalDay: "Slow last day: bayfront stroll, easy ferry from Shekou or rail exit to Hong Kong / SZX airport",
    advisory: "Shenzhen: Hong Kong West Kowloon HSR, Shekou Port ferries, and Bao'an Airport (SZX) are all on China's 65-port 240h transit list.",
  },
  "Yunnan (Dali)": {
    tag: "alpine lakes & old towns",
    days: [
      "Cycle the car-free ecological corridor along Erhai Lake from Longkan Pier to Xizhou",
      "Xizhou Bai minority architecture, tie-dye workshop in Zhoucheng, and Dali Ancient Town dusk",
      "Cangshan Mountain cableway above the clouds, Three Pagodas reflection pool",
      "Shaxi Ancient Town day trip along the historic Tea Horse Road",
      "Shuanglang lakeside cafes and Yunnan wild-mushroom hotpot dinner",
    ],
    arrive: "flight into Kunming/Dali or high-speed train up to Dali, sunset over Erhai Lake",
    eve: (next, leg) => `Morning coffee in Dali Ancient Town, early night before the ${leg} to ${next}`,
    finalDay: "Slow last day: lakeside walk and flower cakes for the bag, unhurried airport or rail transfer",
    advisory: "Yunnan: Altitude in Dali (~2,000m) brings strong UV and cool evenings; pack sunscreen and a light jacket.",
  },
};

export const ALL_CITIES = Object.keys(CITY_LIBRARY);

function findHsrCorridor(a, b) {
  return (
    HSR_CORRIDORS.find(
      (c) => (c.from === a && c.to === b) || (c.from === b && c.to === a),
    ) ?? null
  );
}

function legBetween(previous, next) {
  return findHsrCorridor(previous, next) ? "rail leg" : "flight";
}

function legMetaBetween(previous, next) {
  const rail = findHsrCorridor(previous, next);
  if (rail) return `${rail.duration} HSR · ~¥${rail.fareCny}`;
  return "~2–3h domestic flight";
}

const MONDAY_CLOSED_RE = /Forbidden City|National Museum|Shaanxi History Museum|Shanghai Museum|Suzhou Museum|Xi'an Museum|Guangdong Museum/i;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parseIsoUtc(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate ?? "").trim());
  if (!match) return null;
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return !Number.isNaN(dt.getTime()) && formatIsoDate(dt) === match[0] ? dt : null;
}

function formatShortDate(dt) {
  return `${WEEKDAYS[dt.getUTCDay()]}, ${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}`;
}

function formatIsoDate(dt) {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Standard 12306 release date: the travel day is included in the 15-day window. */
export function hsrBookingOpenDate(travelIsoDate) {
  const dt = parseIsoUtc(travelIsoDate);
  if (!dt) return null;
  dt.setUTCDate(dt.getUTCDate() - 14);
  return formatIsoDate(dt);
}

const ROUTE_MATRIX = {
  beijing: {
    classic: {
      1: ["Beijing"],
      2: ["Beijing", "Shanghai"],
      3: ["Beijing", "Xi'an", "Shanghai"],
      4: ["Beijing", "Xi'an", "Chengdu", "Shanghai"],
      5: ["Beijing", "Xi'an", "Chengdu", "Guilin", "Shanghai"],
    },
    modern: {
      1: ["Beijing"],
      2: ["Beijing", "Shanghai"],
      3: ["Beijing", "Chongqing", "Shanghai"],
      4: ["Beijing", "Chongqing", "Shenzhen", "Shanghai"],
      5: ["Beijing", "Xi'an", "Chongqing", "Shenzhen", "Shanghai"],
    },
    nature: {
      1: ["Beijing"],
      2: ["Beijing", "Guilin"],
      3: ["Beijing", "Zhangjiajie", "Guilin"],
      4: ["Beijing", "Xi'an", "Zhangjiajie", "Guilin"],
      5: ["Beijing", "Chengdu", "Zhangjiajie", "Guilin", "Yunnan (Dali)"],
    },
    food: {
      1: ["Beijing"],
      2: ["Beijing", "Chengdu"],
      3: ["Beijing", "Xi'an", "Chengdu"],
      4: ["Beijing", "Xi'an", "Chengdu", "Guangzhou"],
      5: ["Beijing", "Xi'an", "Chengdu", "Chongqing", "Guangzhou"],
    },
  },
  shanghai: {
    classic: {
      1: ["Shanghai"],
      2: ["Shanghai", "Beijing"],
      3: ["Shanghai", "Hangzhou", "Beijing"],
      4: ["Shanghai", "Suzhou", "Xi'an", "Beijing"],
      5: ["Shanghai", "Hangzhou", "Xi'an", "Chengdu", "Beijing"],
    },
    modern: {
      1: ["Shanghai"],
      2: ["Shanghai", "Chongqing"],
      3: ["Shanghai", "Chongqing", "Shenzhen"],
      4: ["Shanghai", "Hangzhou", "Chongqing", "Shenzhen"],
      5: ["Shanghai", "Hangzhou", "Chongqing", "Shenzhen", "Beijing"],
    },
    nature: {
      1: ["Shanghai"],
      2: ["Shanghai", "Hangzhou"],
      3: ["Shanghai", "Zhangjiajie", "Guilin"],
      4: ["Shanghai", "Hangzhou", "Zhangjiajie", "Guilin"],
      5: ["Shanghai", "Hangzhou", "Zhangjiajie", "Guilin", "Yunnan (Dali)"],
    },
    food: {
      1: ["Shanghai"],
      2: ["Shanghai", "Hangzhou"],
      3: ["Shanghai", "Chengdu", "Guangzhou"],
      4: ["Shanghai", "Hangzhou", "Chengdu", "Guangzhou"],
      5: ["Shanghai", "Suzhou", "Hangzhou", "Chengdu", "Guangzhou"],
    },
  },
  guangzhou: {
    classic: {
      1: ["Guangzhou"],
      2: ["Guangzhou", "Guilin"],
      3: ["Guangzhou", "Guilin", "Shanghai"],
      4: ["Guangzhou", "Guilin", "Xi'an", "Beijing"],
      5: ["Guangzhou", "Guilin", "Chengdu", "Xi'an", "Beijing"],
    },
    modern: {
      1: ["Shenzhen"],
      2: ["Guangzhou", "Shenzhen"],
      3: ["Guangzhou", "Shenzhen", "Chongqing"],
      4: ["Guangzhou", "Shenzhen", "Chongqing", "Shanghai"],
      5: ["Guangzhou", "Shenzhen", "Chongqing", "Shanghai", "Beijing"],
    },
    nature: {
      1: ["Guangzhou"],
      2: ["Guangzhou", "Guilin"],
      3: ["Guangzhou", "Guilin", "Zhangjiajie"],
      4: ["Guangzhou", "Guilin", "Zhangjiajie", "Yunnan (Dali)"],
      5: ["Guangzhou", "Guilin", "Zhangjiajie", "Chengdu", "Yunnan (Dali)"],
    },
    food: {
      1: ["Guangzhou"],
      2: ["Guangzhou", "Chengdu"],
      3: ["Guangzhou", "Chengdu", "Chongqing"],
      4: ["Guangzhou", "Shenzhen", "Chengdu", "Chongqing"],
      5: ["Guangzhou", "Chengdu", "Chongqing", "Xi'an", "Shanghai"],
    },
  },
  chengdu: {
    classic: {
      1: ["Chengdu"],
      2: ["Chengdu", "Xi'an"],
      3: ["Chengdu", "Xi'an", "Beijing"],
      4: ["Chengdu", "Xi'an", "Beijing", "Shanghai"],
      5: ["Chengdu", "Chongqing", "Xi'an", "Beijing", "Shanghai"],
    },
    modern: {
      1: ["Chengdu"],
      2: ["Chengdu", "Chongqing"],
      3: ["Chengdu", "Chongqing", "Shanghai"],
      4: ["Chengdu", "Chongqing", "Shenzhen", "Shanghai"],
      5: ["Chengdu", "Chongqing", "Shenzhen", "Shanghai", "Beijing"],
    },
    nature: {
      1: ["Chengdu"],
      2: ["Chengdu", "Yunnan (Dali)"],
      3: ["Chengdu", "Zhangjiajie", "Guilin"],
      4: ["Chengdu", "Chongqing", "Zhangjiajie", "Guilin"],
      5: ["Chengdu", "Yunnan (Dali)", "Zhangjiajie", "Guilin", "Hangzhou"],
    },
    food: {
      1: ["Chengdu"],
      2: ["Chengdu", "Chongqing"],
      3: ["Chengdu", "Chongqing", "Xi'an"],
      4: ["Chengdu", "Chongqing", "Xi'an", "Guangzhou"],
      5: ["Chengdu", "Chongqing", "Xi'an", "Guangzhou", "Shanghai"],
    },
  },
};

function cityCountForDays(days) {
  if (days <= 4) return 1;
  if (days <= 13) return 2;
  if (days <= 19) return 3;
  if (days <= 24) return 4;
  return 5;
}

const WEIGHTS_BY_COUNT = {
  1: [1.0],
  2: [0.55, 0.45],
  3: [0.42, 0.3, 0.28],
  4: [0.36, 0.24, 0.22, 0.18],
  5: [0.3, 0.2, 0.2, 0.16, 0.14],
};

/**
 * Draft a day-by-day China trip.
 * @param {string | number} rawDays 2–30 whole days
 * @param {{ hub?: string, style?: string, cities?: string[], startDate?: string }} [options]
 */
export function buildDraft(rawDays, options = {}) {
  const value = typeof rawDays === "number" ? rawDays : Number(String(rawDays ?? "").trim());
  if (String(rawDays ?? "").trim() === "") {
    return { status: "error", reason: "empty" };
  }
  if (!Number.isFinite(value) || !Number.isInteger(value) || value < MIN_DAYS || value > MAX_DAYS) {
    return { status: "error", reason: "range" };
  }
  const days = value;

  const hubKey = ROUTE_MATRIX[options?.hub] ? options.hub : "beijing";
  const styleKey = ROUTE_MATRIX[hubKey][options?.style] ? options.style : "classic";

  // Custom city list (1–5 valid unique cities) overrides hub × style matrix
  const requestedCities = Array.isArray(options?.cities)
    ? [...new Set(options.cities.filter((c) => Boolean(CITY_LIBRARY[c])))].slice(0, Math.min(5, days))
    : [];
  const customMode = requestedCities.length > 0;
  const count = customMode ? requestedCities.length : cityCountForDays(days);
  const cityNames = customMode ? requestedCities : ROUTE_MATRIX[hubKey][styleKey][count];
  const weights = WEIGHTS_BY_COUNT[count] ?? cityNames.map(() => 1 / cityNames.length);
  const minNights = customMode ? (days < count * 2 ? 1 : 2) : days <= 6 ? 2 : 3;

  const raw = cityNames.map((name, i) => ({
    name,
    nights: Math.max(minNights, Math.round(days * weights[i])),
  }));

  let total = raw.reduce((sum, city) => sum + city.nights, 0);
  while (total > days) {
    const largest = raw.reduce((best, city) => (city.nights > best.nights ? city : best), raw[0]);
    if (largest.nights <= minNights) break;
    largest.nights -= 1;
    total -= 1;
  }
  while (total < days) {
    raw[total % raw.length].nights += 1;
    total += 1;
  }

  const startDt = parseIsoUtc(options?.startDate);
  const stays = raw.map((city) => ({ name: city.name, nights: city.nights }));
  const rows = [];
  let day = 0;
  const activityCursor = {};

  stays.forEach((city, cityIndex) => {
    const library = CITY_LIBRARY[city.name];
    const isLastCity = cityIndex === stays.length - 1;
    if (cityIndex === 0) {
      day += 1;
      rows.push({ day, city: city.name, text: library.days[0] });
      activityCursor[city.name] = 1;
      city.nights -= 1;
    } else {
      day += 1;
      const prevCity = raw[cityIndex - 1].name;
      rows.push({
        day,
        city: `${prevCity} → ${city.name}`,
        text: library.arrive,
        travel: true,
        travelMode: findHsrCorridor(prevCity, city.name) ? "rail" : "flight",
        legMeta: legMetaBetween(prevCity, city.name),
      });
      city.nights -= 1;
      activityCursor[city.name] = 0;
    }
    for (let i = 0; i < city.nights; i += 1) {
      day += 1;
      const isStayEnd = i === city.nights - 1;
      let text;
      if (isStayEnd && !isLastCity) {
        const nextName = raw[cityIndex + 1].name;
        text = library.eve(nextName, legBetween(city.name, nextName));
      } else if (isStayEnd && isLastCity) {
        text =
          library.finalDay ??
          `Slow last day: pack in ${city.name}, keep a calm morning and head to departure with hours to spare`;
      } else {
        const list = library.days;
        const k = activityCursor[city.name];
        const offset = cityIndex === 0 ? 1 : 0;
        text =
          k < list.length
            ? list[Math.max(offset, k)]
            : `${city.name} at your own pace — a free day for neighborhoods, parks and local dishes you skipped (day ${day})`;
        activityCursor[city.name] = k + 1;
      }
      rows.push({ day, city: city.name, text });
    }
  });

  // Attach real calendar dates + Monday museum-closure warnings when startDate is provided
  const mondayAlerts = [];
  const railAlerts = [];
  const finalRows = rows.slice(0, days).map((row, idx) => {
    if (!startDt) return row;
    const d = new Date(startDt.getTime());
    d.setUTCDate(d.getUTCDate() + idx);
    const isMonday = d.getUTCDay() === 1;
    const dateLabel = formatShortDate(d);
    if (row.travelMode === "rail") {
      const travelDate = formatIsoDate(d);
      const openDate = hsrBookingOpenDate(travelDate);
      if (openDate) {
        railAlerts.push(
          `12306 rail booking alert: Day ${row.day}, ${row.city} (${travelDate}) usually opens on ${openDate}; check the departure station's release time.`,
        );
      }
    }
    const mondayWarning = isMonday && MONDAY_CLOSED_RE.test(row.text);
    if (mondayWarning) {
      mondayAlerts.push(
        `Day ${row.day} (${dateLabel}, ${row.city}): major state museums (e.g., Forbidden City / National / Shaanxi / Shanghai / Suzhou Museum) close on Mondays — swap this day with an adjacent day.`,
      );
    }
    return { ...row, dateLabel, mondayWarning };
  });

  const advisories = [];
  for (const alert of mondayAlerts) advisories.push(`⚠ Monday closure alert — ${alert}`);
  advisories.push(...railAlerts);
  for (const city of raw) {
    if (CITY_LIBRARY[city.name]?.advisory) advisories.push(CITY_LIBRARY[city.name].advisory);
  }
  if (finalRows.some((row) => row.travelMode === "rail")) {
    advisories.push(
      "12306's usual 15-day booking window includes the travel day. Release times vary by station and the window can change.",
    );
  }
  if (days <= 10) {
    advisories.push(
      "240-hour transit note: carry printed hotel confirmations and your confirmed onward ticket to a third country or region.",
    );
  }

  return {
    status: "success",
    days,
    hub: hubKey,
    style: styleKey,
    customCities: customMode ? requestedCities : [],
    startDate: startDt ? formatIsoDate(startDt) : "",
    cities: raw.map((city) => ({
      name: city.name,
      nights: city.nights,
      tag: CITY_LIBRARY[city.name].tag,
    })),
    rows: finalRows,
    advisories,
    mondayAlerts,
  };
}

/** Format a clean Markdown summary ready to paste into r/chinatravel for itinerary feedback. */
export function formatRedditSummary(draft) {
  if (!draft || draft.status !== "success") return "";
  const route = draft.cities.map((c) => `${c.name} (${c.nights}n)`).join(" → ");
  const lines = [
    `**${draft.days}-Day China Itinerary Draft — Feedback Welcome**`,
    `- **Route:** ${route}`,
    ...(draft.startDate ? [`- **Start date:** ${draft.startDate}`] : []),
    "",
    ...draft.rows.map((r) => {
      const datePart = r.dateLabel ? ` (${r.dateLabel})` : "";
      const legPart = r.legMeta ? ` _[${r.legMeta}]_` : "";
      const warnPart = r.mondayWarning ? " ⚠ _(Monday museum closure — swap day)_" : "";
      return `- **Day ${r.day}${datePart} — ${r.city}:** ${r.text}${legPart}${warnPart}`;
    }),
    "",
    "---",
    "_Drafted with [ChinaTips](https://chinatips.app/trip-planner/) (ad-free China visa & itinerary checker)_",
  ];
  return lines.join("\n");
}

export { MIN_DAYS, MAX_DAYS };
