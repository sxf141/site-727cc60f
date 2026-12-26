// Verifies P4-1 & P4-2 deliverables:
// 1) Official NIA Digital Arrival Card portal URLs & 8 exemption categories in content/arrival-card.json.
// 2) All 31 mainland regions (24 permitted + 7 restricted) present in TRANSIT_PROVINCE_ZONES.
// 3) Bilingual allergy/dietary & custom taxi card builders in lib/survival-cards.mjs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TRANSIT_PROVINCE_ZONES, TRANSIT_OPEN_PORTS } from "../lib/policy-engine.mjs";
import {
  DIETARY_RESTRICTIONS,
  QUICK_SURVIVAL_CARDS,
  buildCombinedDietaryCard,
  buildCustomTaxiCard,
} from "../lib/survival-cards.mjs";

function measure(name, ok, value, detail) {
  console.log(`MEASURE ${JSON.stringify({ name, ok, value, unit: "exact", detail })}`);
  assert.equal(ok, true, `${name}: ${detail}`);
}

// 1. Arrival card official NIA accuracy
const arrivalCard = JSON.parse(readFileSync("content/arrival-card.json", "utf8"));
const arrivalRaw = JSON.stringify(arrivalCard);
const hasMobilePortal = arrivalRaw.includes("https://s.nia.gov.cn/ArrivalCardFillingPhone/");
const hasPcPortal = arrivalRaw.includes("https://s.nia.gov.cn/ArrivalCardFillingPC/");
const hasMiniProgram = arrivalRaw.includes("NIA 12367");
const exemptionSection = arrivalCard.sections.find((s) => s.id === "exemptions");
const exemptionCount = exemptionSection?.table?.rows?.length ?? 0;

measure(
  "arrival-card official NIA portals & 8 exemptions",
  hasMobilePortal && hasPcPortal && hasMiniProgram && exemptionCount === 8,
  `portals=ok, exemptions=${exemptionCount}`,
  "P4-1 NIA factual freshness",
);

// 2. 24 permitted + 7 restricted provinces = 31 mainland regions & 65 ports
const permitted = TRANSIT_PROVINCE_ZONES.filter((z) => z.allowed);
const restricted = TRANSIT_PROVINCE_ZONES.filter((z) => !z.allowed);
measure(
  "24-province transit map coverage",
  permitted.length === 24 && restricted.length === 7 && TRANSIT_OPEN_PORTS.length === 65,
  `${permitted.length} permitted, ${restricted.length} restricted, ${TRANSIT_OPEN_PORTS.length} ports`,
  "P4-2A map data integrity",
);

// 3. Survival cards builder
const combined = buildCombinedDietaryCard(["peanut", "no-spicy"]);
measure(
  "combined allergy + preference card",
  Boolean(combined && combined.hasAllergy && combined.count === 2 && combined.plainText.includes("花生") && combined.plainText.includes("辣椒")),
  `${combined?.count} items, allergy=${combined?.hasAllergy}`,
  "P4-2B dietary card builder",
);

const customTaxi = buildCustomTaxiCard("北京王府井希尔顿酒店", "北京市东城区王府井东街8号");
measure(
  "custom offline hotel taxi card",
  Boolean(customTaxi && customTaxi.headerZh.includes("师傅您好") && customTaxi.destination.includes("希尔顿")),
  customTaxi?.destination ?? "",
  "P4-2B taxi card builder",
);

measure(
  "survival card catalog completeness",
  DIETARY_RESTRICTIONS.length === 8 && QUICK_SURVIVAL_CARDS.length === 6,
  `${DIETARY_RESTRICTIONS.length} dietary + ${QUICK_SURVIVAL_CARDS.length} quick-show cards`,
  "P4-2B catalog",
);
