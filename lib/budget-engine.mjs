// ChinaTips trip budget calculator engine — pure data + math, no DOM.
// Estimates realistic mainland China ground costs in CNY, USD, and EUR.

export const BUDGET_TIERS = {
  budget: {
    label: "Backpacker / Smart Budget",
    hotelCnyPerRoom: 260,
    foodCnyPerPerson: 110,
    localTransitCnyPerPerson: 35,
    sightsCnyPerPerson: 85,
  },
  midrange: {
    label: "Mid-Range Independent",
    hotelCnyPerRoom: 550,
    foodCnyPerPerson: 220,
    localTransitCnyPerPerson: 70,
    sightsCnyPerPerson: 130,
  },
  comfort: {
    label: "Comfort / Boutique",
    hotelCnyPerRoom: 1200,
    foodCnyPerPerson: 420,
    localTransitCnyPerPerson: 140,
    sightsCnyPerPerson: 220,
  },
};

const CNY_PER_USD = 7.2;
const CNY_PER_EUR = 7.8;
const AVG_HSR_LEG_CNY = 340;
const ESIM_PER_DAY_CNY = 18;

/**
 * Estimate mainland China ground budget (excluding international flights).
 * @param {{ days: number, tier: "budget" | "midrange" | "comfort", travelers: number, hsrLegs: number }} input
 */
export function estimateBudget(input) {
  const days = Math.max(2, Math.min(30, Math.round(Number(input?.days) || 10)));
  const travelers = Math.max(1, Math.min(6, Math.round(Number(input?.travelers) || 1)));
  const hsrLegs = Math.max(0, Math.min(6, Math.round(Number(input?.hsrLegs) ?? 2)));
  const tierKey = BUDGET_TIERS[input?.tier] ? input.tier : "midrange";
  const tier = BUDGET_TIERS[tierKey];

  const rooms = Math.ceil(travelers / 2);
  const nights = Math.max(1, days - 1);

  const hotelsCny = nights * rooms * tier.hotelCnyPerRoom;
  const foodCny = days * travelers * tier.foodCnyPerPerson;
  const localTransitCny = days * travelers * tier.localTransitCnyPerPerson;
  const sightsCny = days * travelers * tier.sightsCnyPerPerson;
  const railCny = hsrLegs * travelers * AVG_HSR_LEG_CNY;
  const esimCny = days * travelers * ESIM_PER_DAY_CNY;

  const totalCny = hotelsCny + foodCny + localTransitCny + sightsCny + railCny + esimCny;
  const perDayCny = Math.round(totalCny / days);
  const perPersonCny = Math.round(totalCny / travelers);

  // Estimate Alipay/WeChat 3% foreign-card fee only on big single charges (>¥200: hotels + rail)
  const feeExposedCny = hotelsCny + railCny;
  const estimatedCardFeeCny = Math.round(feeExposedCny * 0.03);

  return {
    days,
    travelers,
    hsrLegs,
    tier: tierKey,
    tierLabel: tier.label,
    breakdown: [
      { label: `Hotels (${nights} nights, ${rooms} ${rooms === 1 ? "room" : "rooms"})`, cny: hotelsCny },
      { label: "Meals, coffee & street food", cny: foodCny },
      { label: `High-speed rail (${hsrLegs} intercity legs)`, cny: railCny },
      { label: "Metro, airport express & Didi rides", cny: localTransitCny },
      { label: "Museums, sights & park tickets", cny: sightsCny },
      { label: "Roaming eSIM data", cny: esimCny },
    ],
    totalCny,
    totalUsd: Math.round(totalCny / CNY_PER_USD),
    totalEur: Math.round(totalCny / CNY_PER_EUR),
    perDayCny,
    perDayUsd: Math.round(perDayCny / CNY_PER_USD),
    perPersonCny,
    perPersonUsd: Math.round(perPersonCny / CNY_PER_USD),
    estimatedCardFeeCny,
  };
}
