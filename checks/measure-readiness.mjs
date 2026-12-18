// Measure: arrival readiness checklist + eSIM vs. VPN connectivity recommender.
import { READINESS_CATEGORIES, APP_SWAP_ROWS, recommendConnectivity } from "../lib/readiness-engine.mjs";

let failed = 0;
const measure = (name, ok, value, detail) => {
  console.log(`MEASURE {"name":"${name}","ok":${ok},"value":"${String(value).replace(/"/g, "'")}","unit":"exact","detail":"${detail}"}`);
  if (!ok) failed += 1;
};

const totalItems = READINESS_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0);
const uniqueIds = new Set(READINESS_CATEGORIES.flatMap((cat) => cat.items.map((i) => i.id)));
measure("readiness checklist completeness", totalItems === 15 && uniqueIds.size === 15, `${totalItems} unique items across ${READINESS_CATEGORIES.length} categories`, "checklist integrity");
measure("app swap guide rows", APP_SWAP_ROWS.length >= 6, `${APP_SWAP_ROWS.length} app swaps`, "practical arrival guide");

const shortEsim = recommendConnectivity({ esimReady: "yes", wifiNeed: "phone-only", tripLength: "short" });
measure("connectivity short + eSIM", shortEsim.code === "travel-esim" && shortEsim.steps.length === 3, shortEsim.code, "recommender");

const laptopEsim = recommendConnectivity({ esimReady: "yes", wifiNeed: "laptop-wifi", tripLength: "short" });
measure("connectivity laptop Wi-Fi + eSIM", laptopEsim.code === "esim-plus-vpn", laptopEsim.code, "recommender");

const longEsim = recommendConnectivity({ esimReady: "yes", wifiNeed: "phone-only", tripLength: "long" });
measure("connectivity long trip + eSIM", longEsim.code === "esim-plus-vpn", longEsim.code, "recommender");

const noEsim = recommendConnectivity({ esimReady: "no", wifiNeed: "phone-only", tripLength: "short" });
measure("connectivity non-eSIM phone", noEsim.code === "roaming-plus-vpn", noEsim.code, "recommender");

process.exitCode = failed === 0 ? 0 : 1;
