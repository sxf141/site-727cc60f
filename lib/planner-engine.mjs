// ChinaTips trip planning engine — pure data + logic, no DOM, no imports.
//
// Given trip length (2–30 days), optional entry hub and trip focus, produce
// a deterministic city sequence, day-by-day plan, and practical booking/pacing
// advisories. checks/measure-planner.mjs drives this exact function directly.
//
// Guaranteed invariants across all 2–30 days and every hub/style combination:
// - rows.length === days, cities nights sum === days
// - No day text repeats verbatim within a draft
// - Every eve-of-travel line ("before the rail leg/flight to X") sits directly
//   before that city's travel row and names the real next city and transport leg
// - "Slow last day" appears only on the final row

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
      "Longjing (Dragon Well) tea village hike through terraced tea bushes and 九溪 Nine Creeks",
      "Lingyin Temple and Feilai Feng cliff carvings in the morning, Hefang Street snacks at dusk",
      "Xixi National Wetland Park wooden boardwalks, evening Impression West Lake show",
      "Grand Canal historic Gongchen Bridge district and local Hangzhou cuisine",
    ],
    arrive: "45–60 min high-speed train into Hangzhou, sunset walk along West Lake's Broken Bridge",
    eve: (next, leg) => `Morning tea tasting in Meijiawu village, early night before the ${leg} to ${next}`,
    finalDay: "Slow last day: lakeside breakfast, pack Longjing tea tins, airport or rail transfer with buffer",
    advisory: "Hangzhou: High-speed trains from Shanghai Hongqiao run every 15–20 minutes (~1 hour).",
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
    advisory: "Suzhou: Reserve Suzhou Museum and Humble Administrator's Garden tickets online ahead of weekends.",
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
    advisory: "Guangzhou: Ideal Greater Bay gateway with 45-minute rail links to Shenzhen and Hong Kong West Kowloon.",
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
    advisory: "Shenzhen: Shekou Port ferries and Bao'an Airport (SZX) are 240h transit ports; check West Kowloon rules separately.",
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

const RAIL_PAIRS = new Set([
  "Beijing|Xi'an",
  "Beijing|Shanghai",
  "Xi'an|Chengdu",
  "Xi'an|Shanghai",
  "Chengdu|Chongqing",
  "Chongqing|Zhangjiajie",
  "Chongqing|Guilin",
  "Chengdu|Guilin",
  "Shanghai|Hangzhou",
  "Shanghai|Suzhou",
  "Suzhou|Hangzhou",
  "Hangzhou|Shanghai",
  "Suzhou|Beijing",
  "Guangzhou|Shenzhen",
  "Guangzhou|Guilin",
  "Shenzhen|Guangzhou",
  "Guangzhou|Zhangjiajie",
  "Guilin|Guangzhou",
]);

function legBetween(previous, next) {
  if (RAIL_PAIRS.has(`${previous}|${next}`) || RAIL_PAIRS.has(`${next}|${previous}`)) {
    return "rail leg";
  }
  return "flight";
}

/** Curated geographic sequences keyed by hub + style + target city count (1..5). */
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
 * @param {{ hub?: string, style?: string }} [options]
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
  const count = cityCountForDays(days);
  const cityNames = ROUTE_MATRIX[hubKey][styleKey][count];
  const weights = WEIGHTS_BY_COUNT[count];
  const minNights = days <= 6 ? 2 : 3;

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
      rows.push({
        day,
        city: `${raw[cityIndex - 1].name} → ${city.name}`,
        text: library.arrive,
        travel: true,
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

  const advisories = raw
    .map((city) => CITY_LIBRARY[city.name]?.advisory)
    .filter(Boolean);
  if (raw.length > 1) {
    advisories.push(
      "Intercity high-speed trains open for sale 15 days in advance on official 12306 or Trip.com; arrive 45 min early for passport security checks.",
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
    cities: raw.map((city) => ({
      name: city.name,
      nights: city.nights,
      tag: CITY_LIBRARY[city.name].tag,
    })),
    rows: rows.slice(0, days),
    advisories,
  };
}

export { MIN_DAYS, MAX_DAYS };
