// China trip planning engine — pure data + logic, no DOM, no imports.
//
// Given the visitor's visa-free days (10–30), produce a city sequence and a
// day-by-day plan fitted to that exact count. lib/trip-planner.ts wraps it
// for the site's components; checks/measure-planner.mjs drives it directly,
// so the measured path and the shipped path are the same function.
//
// Templates follow the stays China's routes actually allow (content/
// trip-planner.json "templates"): 10-day transit two-city, 15-day first visit
// north-to-south, 20-24 with the west, 25-30 deep trip adding the south.
//
// Two rules the row builder never breaks (QA run 569ef6b7-b1d):
// - No day text repeats inside a draft. When a stay outgrows its library the
//   builder keeps pulling distinct nearby activities — never a modulo wrap —
//   and each library is sized so 10–30 days never needs the fallback.
// - Cross-references tell the truth. The eve-of-travel row ("early night
//   before the rail leg to Xi'an") is reserved for the day immediately
//   before that city's own travel row and names the real next city and leg;
//   "slow last day" is reserved for the trip's final row.

const CITY_LIBRARY = {
  Beijing: {
    tag: "imperial capital",
    days: [
      "Forbidden City early, then Jingshan Park for the roofline view over the gates",
      "Great Wall at Mutianyu — first bus out, back by late afternoon",
      "Temple of Heaven in the morning, hutong lanes around Nanluoguxiang after lunch",
      "Summer Palace lake circuit, then the 798 art district if the legs allow",
      "Slow day: breakfast jianbing, Beihai Park paddle boats, Peking duck for dinner",
      "Drum and Bell towers square at dusk, then a lamb-hotpot supper",
      "Olympic Green at dusk — Bird's Nest and Water Cube lit up, dumplings after",
      "Lama Temple's incense courts, then the cafes of Wudaoying hutong",
      "Second wall stretch at Juyongguan or the Ming Tombs road, early dinner near the hotel",
    ],
    arrive: "settle in, evening walk around the hotel block to beat the jet lag",
    eve: (next, leg) => `National Museum and Tiananmen square, early night before the ${leg} to ${next}`,
  },
  "Xi'an": {
    tag: "ancient capital",
    days: [
      "Terracotta Army at opening time, back into the city for the Muslim Quarter night market",
      "Bike the full circuit of the Ming-era City Wall, then the Bell Tower at dusk",
      "Shaanxi History Museum in the morning, Big Wild Goose Pagoda square fountain after dark",
      "Han Yang Ling's miniature terracotta armies, half a day out east",
    ],
    arrive: "morning high-speed train in, afternoon on the City Wall while the light is kind",
    eve: (next, leg) => `Beilin Museum's stone tablets in the morning, early night before the ${leg} to ${next}`,
  },
  Chengdu: {
    tag: "sichuan basin",
    days: [
      "Giant pandas at the breeding centre early — they nap by eleven",
      "People's Park teahouse, ear-cleaning and mahjong, then a hotpot that means it",
      "Jinli old street and Wuhou Shrine, Sichuan opera face-changing show at night",
      "Day trip to the Leshan Giant Buddha, boat view if the queue is long",
      "Qingcheng Mountain's shaded pilgrim path, back for a quiet mapo tofu",
    ],
    arrive: "midday flight or rail in, quiet evening around Kuanzhai Alley",
    eve: (next, leg) => `Wenshu Monastery's tea garden for a slow morning, early night before the ${leg} to ${next}`,
  },
  Guilin: {
    tag: "karst south",
    days: [
      "Li River cruise to Yangshuo through the karst peaks",
      "Yangshuo countryside by bike or bamboo raft on the Yulong River",
      "Longji rice terraces day trip — Ping'an village loop on foot",
      "Cormorant fishing at dusk on the Li River, lanterns out on the water",
    ],
    arrive: "morning flight in, riverside evening in Guilin town",
    eve: (next, leg) => `Elephant Trunk Hill at first light, early night before the ${leg} to ${next}`,
  },
  Shanghai: {
    tag: "river city finish",
    days: [
      "the Bund at sunrise, Yu Garden and the old town bazaar before the crowds",
      "former French Concession lanes, plane trees and coffee, Tianzifang by evening",
      "Shanghai Museum, then Nanjing Road east to the river for the skyline light show",
      "Zhujiajiao water town half-day, back for riverside dinner as the lights come on",
      "Qibao old town's canal lanes, then a rooftop bar under the Pudong towers",
      "Shanghai Tower observation deck at dusk, acrobatics show after",
    ],
    arrive: "into the city by early afternoon, first Bund walk at dusk — the skyline does the talking",
    finalDay: "Slow last day: pack, mail the postcards, airport metro with hours to spare",
  },
};

/** How the visitor arrives in each city. The eve-of-travel row names the leg
 * ("before the rail leg to Xi'an"), so it must match the arrival it points
 * at; Shanghai's own arrive wording stays leg-agnostic because the trip may
 * come in by rail (from Beijing or Xi'an) or by flight (up from Guilin). */
const LEG_INTO = {
  "Xi'an": "rail leg",
  Chengdu: "flight",
  Guilin: "flight",
  Shanghai: (_name, previous) => (previous === "Guilin" ? "flight" : "rail leg"),
};

function legInto(name, previous) {
  const leg = LEG_INTO[name];
  return typeof leg === "function" ? leg(name, previous) : (leg ?? "leg");
}

/** Route templates keyed by total day count. */
const TEMPLATES = [
  { max: 13, cities: ["Beijing", "Shanghai"], weights: [0.55, 0.45] },
  { max: 19, cities: ["Beijing", "Xi'an", "Shanghai"], weights: [0.42, 0.3, 0.28] },
  { max: 24, cities: ["Beijing", "Xi'an", "Chengdu", "Shanghai"], weights: [0.36, 0.24, 0.22, 0.18] },
  { max: 30, cities: ["Beijing", "Xi'an", "Chengdu", "Guilin", "Shanghai"], weights: [0.3, 0.2, 0.2, 0.16, 0.14] },
];

const MIN_DAYS = 10;
const MAX_DAYS = 30;

/**
 * Draft the trip.
 * @param {string | number} rawDays the visitor's granted visa-free days
 * @returns {{ status: "success", days: number,
 *   cities: { name: string, nights: number, tag: string }[],
 *   rows: { day: number, city: string, text: string, travel?: boolean }[] }
 *   | { status: "error", reason: "empty" | "range" }}
 */
export function buildDraft(rawDays) {
  const value = typeof rawDays === "number" ? rawDays : Number(String(rawDays ?? "").trim());
  if (String(rawDays ?? "").trim() === "") {
    return { status: "error", reason: "empty" };
  }
  if (!Number.isFinite(value) || !Number.isInteger(value) || value < MIN_DAYS || value > MAX_DAYS) {
    return { status: "error", reason: "range" };
  }
  const days = value;

  const template = TEMPLATES.find((t) => days <= t.max) ?? TEMPLATES[TEMPLATES.length - 1];

  // Proportional allocation, minimum 3 nights per city, remainder to the
  // earliest cities so longer trips deepen the anchors first.
  const raw = template.cities.map((name, i) => ({ name, nights: Math.max(3, Math.round(days * template.weights[i])) }));
  let total = raw.reduce((sum, city) => sum + city.nights, 0);
  while (total > days) {
    const largest = raw.reduce((best, city) => (city.nights > best.nights ? city : best), raw[0]);
    if (largest.nights <= 3) break;
    largest.nights -= 1;
    total -= 1;
  }
  while (total < days) {
    raw[total % raw.length].nights += 1;
    total += 1;
  }

  // Day rows: each city consumes its nights; the arrival day of every city
  // after the first is the travel day that got the visitor there. The row
  // builder works on a copy so the cities' reported nights stay intact.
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
      rows.push({ day, city: `${raw[cityIndex - 1].name} → ${city.name}`, text: library.arrive, travel: true });
      city.nights -= 1;
      activityCursor[city.name] = 0;
    }
    for (let i = 0; i < city.nights; i += 1) {
      day += 1;
      const isStayEnd = i === city.nights - 1;
      let text;
      if (isStayEnd && !isLastCity) {
        // The stay's last day is the eve of its departure — it names the
        // real next city and the leg the arrive row then delivers.
        text = library.eve(raw[cityIndex + 1].name, legInto(raw[cityIndex + 1].name, city.name));
      } else if (isStayEnd && isLastCity) {
        text = library.finalDay ?? `${city.name} at your own pace — one last day for the streets, parks and dishes you skipped`;
      } else {
        // Distinct nearby activities: the first city's day one owns days[0],
        // every later city starts from the top of its library, and past the
        // library the draft composes a distinct free day — no repeats.
        const list = library.days;
        const k = activityCursor[city.name];
        const offset = cityIndex === 0 ? 1 : 0;
        text = k < list.length
          ? list[Math.max(offset, k)]
          : `${city.name} at your own pace — a free day for the streets, parks and dishes you skipped (pick ${k})`;
        activityCursor[city.name] = k + 1;
      }
      rows.push({ day, city: city.name, text });
    }
  });

  // rows.length always equals the requested days by construction; checks/
  // measure-planner.mjs holds that for every count from 10 to 30.
  return {
    status: "success",
    days,
    cities: raw.map((city) => ({ name: city.name, nights: city.nights, tag: CITY_LIBRARY[city.name].tag })),
    rows: rows.slice(0, days),
  };
}

export { MIN_DAYS, MAX_DAYS };
