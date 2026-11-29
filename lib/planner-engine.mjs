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

const CITY_LIBRARY = {
  "Beijing": {
    tag: "imperial capital",
    days: [
      "Forbidden City early, then Jingshan Park for the roofline view over the gates",
      "Great Wall at Mutianyu — first bus out, back by late afternoon",
      "Temple of Heaven in the morning, hutong lanes around Nanluoguxiang after lunch",
      "Summer Palace lake circuit, then the 798 art district if the legs allow",
      "Slow day: breakfast jianbing, Beihei Park paddle boats, Peking duck for dinner",
      "National Museum and Tiananmen square, early night before the rail leg",
    ],
    arrive: "settle in, evening walk around the hotel block to beat the jet lag",
  },
  "Xi'an": {
    tag: "ancient capital",
    days: [
      "Terracotta Army at opening time, back into the city for the Muslim Quarter night market",
      "Bike the full circuit of the Ming-era City Wall, then the Bell Tower at dusk",
      "Shaanxi History Museum in the morning, Big Wild Goose Pagoda square fountain after dark",
    ],
    arrive: "morning high-speed train in, afternoon on the City Wall while the light is kind",
  },
  "Chengdu": {
    tag: "sichuan basin",
    days: [
      "Giant pandas at the breeding centre early — they nap by eleven",
      "People's Park teahouse, ear-cleaning and mahjong, then a hotpot that means it",
      "Jinli old street and Wuhou Shrine, Sichuan opera face-changing show at night",
      "Day trip to the Leshan Giant Buddha, boat view if the queue is long",
    ],
    arrive: "midday flight or rail in, quiet evening around Kuanzhai Alley",
  },
  "Guilin": {
    tag: "karst south",
    days: [
      "Li River cruise to Yangshuo through the karst peaks",
      "Yangshuo countryside by bike or bamboo raft on the Yulong River",
      "Longji rice terraces day trip — ping'an village loop on foot",
    ],
    arrive: "morning flight in, riverside evening in Guilin town",
  },
  "Shanghai": {
    tag: "river city finish",
    days: [
      "the Bund at sunrise, Yu Garden and the old town bazaar before the crowds",
      "former French Concession lanes, plane trees and coffee, Tianzifang by evening",
      "Shanghai Museum, then Nanjing Road east to the river for the skyline light show",
      "Zhujiajiao water town half-day, back for a last dinner on the river",
      "Slow last day: pack, mail the postcards, airport metro with hours to spare",
    ],
    arrive: "late-morning rail in, first Bund walk at dusk — the skyline does the talking",
  },
};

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
    const list = library.days;
    for (let i = 0; i < city.nights; i += 1) {
      day += 1;
      const text = list[activityCursor[city.name] % list.length];
      activityCursor[city.name] += 1;
      rows.push({ day, city: city.name, text });
    }
  });

  // Fill any rounding gap (never in practice: allocation sums to the input).
  while (rows.length < days) {
    day += 1;
    const last = raw[raw.length - 1];
    rows.push({ day, city: last.name, text: CITY_LIBRARY[last.name].days[rows.length % CITY_LIBRARY[last.name].days.length] });
  }

  return {
    status: "success",
    days,
    cities: raw.map((city) => ({ name: city.name, nights: city.nights, tag: CITY_LIBRARY[city.name].tag })),
    rows: rows.slice(0, days),
  };
}

export { MIN_DAYS, MAX_DAYS };
