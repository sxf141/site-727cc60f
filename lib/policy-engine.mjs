// ChinaTips visa-free policy engine — pure data + logic, no DOM, no imports.
//
// Single source of truth for the Visa Checker, 240-hour Transit Route + 65-Port
// + 24-Province Zone Validator, and Passport Reference table.
// checks/measure-policy.mjs drives these exact functions directly in Node.
//
// Official sources verified 22 December 2026:
// - Chinese Embassy consular notice (1 December 2026): unilateral 30-day waiver
//   extended through 31 December 2028 for ordinary passports of ~50 countries.
// - UK temporary measure: 17 February 2026 – 31 December 2026 (British citizens only).
// - Russia unilateral notice: valid through 31 December 2027.
// - National Immigration Administration (NIA): 240-hour (10-day) visa-free
//   transit for 57 countries across 65 open ports (including Hong Kong West
//   Kowloon HSR Station & Hong Kong-Zhuhai-Macao Bridge Port) in 24 permitted
//   provinces, clock starting 00:00 the day following entry.
// - Bilateral mutual visa-exemption agreements: 31 countries (ordinary passports).
// - Hainan 30-day visa-free entry: 61 countries (island only).

export const CHECKED_AT_DISPLAY = "22 December 2026";
export const CHECKED_AT_ISO = "2026-12-22";
export const NOTICE_EXPIRY_DISPLAY = "31 December 2028";
export const UK_EXPIRY_DISPLAY = "31 December 2026";
export const RUSSIA_EXPIRY_DISPLAY = "31 December 2027";

/** Full ordinary-passport country list (194 countries & territories), sorted alphabetically. */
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

// Official open ports and stay areas, NIA table, 20 August 2026.
export const TRANSIT_NIA_SOURCE = "https://www.nia.gov.cn/n741440/n741577/c1731205/content.html";

/** All 24 participating provincial-level regions for 240-hour visa-free transit,
 * plus the 7 mainland regions OUTSIDE the 240-hour transit zone so travelers get
 * warned before booking flights/hotels into restricted areas. */
export const TRANSIT_PROVINCE_ZONES = [
  { value: "beijing", label: "Beijing Municipality", allowed: true, note: "Full municipality permitted" },
  { value: "tianjin", label: "Tianjin Municipality", allowed: true, note: "Full municipality permitted" },
  { value: "hebei", label: "Hebei Province", allowed: true, note: "Full province permitted" },
  { value: "liaoning", label: "Liaoning Province (Shenyang, Dalian)", allowed: true, note: "Full province permitted" },
  { value: "heilongjiang", label: "Heilongjiang Province (listed areas only)", allowed: true, cities: ["Harbin"], note: "Limited to the listed cities or prefectures" },
  { value: "shanghai", label: "Shanghai Municipality", allowed: true, note: "Full municipality permitted" },
  { value: "jiangsu", label: "Jiangsu Province (Nanjing, Suzhou, Wuxi)", allowed: true, note: "Full province permitted" },
  { value: "zhejiang", label: "Zhejiang Province (Hangzhou, Ningbo, Wenzhou)", allowed: true, note: "Full province permitted" },
  { value: "anhui", label: "Anhui Province (Hefei, Huangshan)", allowed: true, note: "Full province permitted" },
  { value: "fujian", label: "Fujian Province (Xiamen, Fuzhou, Quanzhou)", allowed: true, note: "Full province permitted" },
  { value: "jiangxi", label: "Jiangxi Province (listed areas only)", allowed: true, cities: ["Nanchang", "Jingdezhen"], note: "Limited to the listed cities or prefectures" },
  { value: "shandong", label: "Shandong Province (Qingdao, Jinan, Yantai)", allowed: true, note: "Full province permitted" },
  { value: "henan", label: "Henan Province (Zhengzhou, Luoyang)", allowed: true, note: "Full province permitted" },
  { value: "hubei", label: "Hubei Province (Wuhan)", allowed: true, note: "Full province permitted" },
  { value: "hunan", label: "Hunan Province (Changsha, Zhangjiajie)", allowed: true, note: "Full province permitted" },
  { value: "guangdong", label: "Guangdong Province (Guangzhou, Shenzhen, Zhuhai)", allowed: true, note: "Full province permitted" },
  { value: "guangxi", label: "Guangxi (listed areas only)", allowed: true, cities: ["Nanning", "Liuzhou", "Guilin", "Wuzhou", "Beihai", "Fangchenggang", "Qinzhou", "Guigang", "Yulin", "Hezhou", "Hechi", "Laibin"], note: "Limited to the listed cities or prefectures" },
  { value: "hainan", label: "Hainan Province (Haikou, Sanya)", allowed: true, note: "Full province permitted" },
  { value: "chongqing", label: "Chongqing Municipality", allowed: true, note: "Full municipality permitted" },
  { value: "sichuan", label: "Sichuan Province (listed areas only)", allowed: true, cities: ["Chengdu", "Zigong", "Luzhou", "Deyang", "Suining", "Neijiang", "Leshan", "Yibin", "Ya’an", "Meishan", "Ziyang"], note: "Limited to the listed cities or prefectures" },
  { value: "guizhou", label: "Guizhou Province (Guiyang)", allowed: true, note: "Full province permitted" },
  { value: "yunnan", label: "Yunnan Province (listed areas only)", allowed: true, cities: ["Kunming", "Yuxi", "Chuxiong", "Honghe", "Wenshan", "Pu’er", "Xishuangbanna", "Dali", "Lijiang"], note: "Limited to the listed cities or prefectures" },
  { value: "shaanxi", label: "Shaanxi Province (Xi'an)", allowed: true, note: "Full province permitted" },
  { value: "shanxi", label: "Shanxi Province (listed areas only)", allowed: true, cities: ["Taiyuan", "Datong"], note: "Limited to the listed cities or prefectures" },
  // 7 mainland regions OUTSIDE the 240-hour transit zone
  { value: "tibet", label: "Tibet (Xizang) — OUTSIDE 240h zone", allowed: false, note: "Not part of the 24-province 240h transit zone; also requires a Tibet Travel Permit and standard visa (or eligible direct visa-free entry + permit)." },
  { value: "xinjiang", label: "Xinjiang — OUTSIDE 240h zone", allowed: false, note: "Not part of the 24-province 240h transit zone. Entering Xinjiang requires a standard Chinese visa or eligible 30-day direct visa-free entry." },
  { value: "qinghai", label: "Qinghai — OUTSIDE 240h zone", allowed: false, note: "Not part of the 24-province 240h transit zone." },
  { value: "gansu", label: "Gansu (Dunhuang / Lanzhou) — OUTSIDE 240h zone", allowed: false, note: "Not part of the 24-province 240h transit zone." },
  { value: "inner-mongolia", label: "Inner Mongolia — OUTSIDE 240h zone", allowed: false, note: "Not part of the 24-province 240h transit zone." },
  { value: "ningxia", label: "Ningxia — OUTSIDE 240h zone", allowed: false, note: "Not part of the 24-province 240h transit zone." },
  { value: "jilin", label: "Jilin (Changchun / Changbaishan) — OUTSIDE 240h zone", allowed: false, note: "Not part of the 24-province 240h transit zone." },
];

/** Complete catalog of all 65 NIA-approved 240-hour visa-free transit open ports
 * across China's 24 participating provinces and municipalities (including Hong Kong
 * West Kowloon HSR Station and the Hong Kong-Zhuhai-Macao Bridge Port). */
export const TRANSIT_OPEN_PORTS = [
  // Beijing (2)
  { id: "PEK", label: "Beijing Capital Airport (PEK)", city: "Beijing", province: "Beijing", kind: "air" },
  { id: "PKX", label: "Beijing Daxing Airport (PKX)", city: "Beijing", province: "Beijing", kind: "air" },
  // Tianjin (2)
  { id: "TSN", label: "Tianjin Binhai Airport (TSN)", city: "Tianjin", province: "Tianjin", kind: "air" },
  { id: "TJP", label: "Tianjin International Cruise Home Port", city: "Tianjin", province: "Tianjin", kind: "sea" },
  // Hebei (2)
  { id: "SJW", label: "Shijiazhuang Zhengding Airport (SJW)", city: "Shijiazhuang", province: "Hebei", kind: "air" },
  { id: "SHP", label: "Qinhuangdao Seaport", city: "Qinhuangdao", province: "Hebei", kind: "sea" },
  // Liaoning (3)
  { id: "SHE", label: "Shenyang Taoxian Airport (SHE)", city: "Shenyang", province: "Liaoning", kind: "air" },
  { id: "DLC", label: "Dalian Zhoushuizi Airport (DLC)", city: "Dalian", province: "Liaoning", kind: "air" },
  { id: "DLP", label: "Dalian Seaport (Passenger Terminal)", city: "Dalian", province: "Liaoning", kind: "sea" },
  // Heilongjiang (1)
  { id: "HRB", label: "Harbin Taiping Airport (HRB)", city: "Harbin", province: "Heilongjiang", kind: "air" },
  // Shanghai (3)
  { id: "PVG", label: "Shanghai Pudong Airport (PVG)", city: "Shanghai", province: "Shanghai", kind: "air" },
  { id: "SHA", label: "Shanghai Hongqiao Airport (SHA)", city: "Shanghai", province: "Shanghai", kind: "air" },
  { id: "SHW", label: "Shanghai Seaport (passenger services)", city: "Shanghai", province: "Shanghai", kind: "sea" },
  // Jiangsu (4)
  { id: "NKG", label: "Nanjing Lukou Airport (NKG)", city: "Nanjing", province: "Jiangsu", kind: "air" },
  { id: "WUX", label: "Sunan Shuofang Airport — Wuxi/Suzhou (WUX)", city: "Wuxi", province: "Jiangsu", kind: "air" },
  { id: "YTY", label: "Yangzhou Taizhou Airport (YTY)", city: "Yangzhou", province: "Jiangsu", kind: "air" },
  { id: "LYG", label: "Lianyungang Seaport", city: "Lianyungang", province: "Jiangsu", kind: "sea" },
  // Zhejiang (6)
  { id: "HGH", label: "Hangzhou Xiaoshan Airport (HGH)", city: "Hangzhou", province: "Zhejiang", kind: "air" },
  { id: "NGB", label: "Ningbo Lishe Airport (NGB)", city: "Ningbo", province: "Zhejiang", kind: "air" },
  { id: "WNZ", label: "Wenzhou Longwan Airport (WNZ)", city: "Wenzhou", province: "Zhejiang", kind: "air" },
  { id: "YIW", label: "Yiwu Airport (YIW)", city: "Yiwu", province: "Zhejiang", kind: "air" },
  { id: "WZP", label: "Wenzhou Seaport (passenger services)", city: "Wenzhou", province: "Zhejiang", kind: "sea" },
  { id: "ZSP", label: "Zhoushan Seaport (passenger services)", city: "Zhoushan", province: "Zhejiang", kind: "sea" },
  // Anhui (2)
  { id: "HFE", label: "Hefei Xinqiao Airport (HFE)", city: "Hefei", province: "Anhui", kind: "air" },
  { id: "TXN", label: "Huangshan Tunxi Airport (TXN)", city: "Huangshan", province: "Anhui", kind: "air" },
  // Fujian (5)
  { id: "XMN", label: "Xiamen Gaoqi Airport (XMN)", city: "Xiamen", province: "Fujian", kind: "air" },
  { id: "XMP", label: "Xiamen Seaport (passenger services)", city: "Xiamen", province: "Fujian", kind: "sea" },
  { id: "FOC", label: "Fuzhou Changle Airport (FOC)", city: "Fuzhou", province: "Fujian", kind: "air" },
  { id: "JJN", label: "Quanzhou Jinjiang Airport (JJN)", city: "Quanzhou", province: "Fujian", kind: "air" },
  { id: "WUS", label: "Wuyishan Airport (WUS)", city: "Wuyishan", province: "Fujian", kind: "air" },
  // Jiangxi (1)
  { id: "KHN", label: "Nanchang Changbei Airport (KHN)", city: "Nanchang", province: "Jiangxi", kind: "air" },
  // Shandong (5)
  { id: "TAO", label: "Qingdao Jiaodong Airport (TAO)", city: "Qingdao", province: "Shandong", kind: "air" },
  { id: "QDP", label: "Qingdao International Cruise Port", city: "Qingdao", province: "Shandong", kind: "sea" },
  { id: "TNA", label: "Jinan Yaoqiang Airport (TNA)", city: "Jinan", province: "Shandong", kind: "air" },
  { id: "YNT", label: "Yantai Penglai Airport (YNT)", city: "Yantai", province: "Shandong", kind: "air" },
  { id: "WEH", label: "Weihai Dashuibo Airport (WEH)", city: "Weihai", province: "Shandong", kind: "air" },
  // Henan (1)
  { id: "CGO", label: "Zhengzhou Xinzheng Airport (CGO)", city: "Zhengzhou", province: "Henan", kind: "air" },
  // Hubei (1)
  { id: "WUH", label: "Wuhan Tianhe Airport (WUH)", city: "Wuhan", province: "Hubei", kind: "air" },
  // Hunan (2)
  { id: "CSX", label: "Changsha Huanghua Airport (CSX)", city: "Changsha", province: "Hunan", kind: "air" },
  { id: "DYG", label: "Zhangjiajie Hehua Airport (DYG)", city: "Zhangjiajie", province: "Hunan", kind: "air" },
  // Guangdong & Greater Bay Area (10 — including West Kowloon HSR & HZMB Bridge!)
  { id: "CAN", label: "Guangzhou Baiyun Airport (CAN)", city: "Guangzhou", province: "Guangdong", kind: "air" },
  { id: "SZX", label: "Shenzhen Bao'an Airport (SZX)", city: "Shenzhen", province: "Guangdong", kind: "air" },
  { id: "SWA", label: "Jieyang Chaoshan Airport (SWA)", city: "Jieyang", province: "Guangdong", kind: "air" },
  { id: "WESTKOWLOON", label: "Hong Kong West Kowloon HSR Station Port (Express Rail Link)", city: "Shenzhen", province: "Guangdong", kind: "rail" },
  { id: "HZMB", label: "Hong Kong–Zhuhai–Macao Bridge Port (Zhuhai)", city: "Zhuhai", province: "Guangdong", kind: "land" },
  { id: "HENGQIN", label: "Zhuhai Hengqin Port (Macau Border)", city: "Zhuhai", province: "Guangdong", kind: "land" },
  { id: "SHEKOU", label: "Shenzhen Shekou Cruise Home Port (HK/Macau Ferry)", city: "Shenzhen", province: "Guangdong", kind: "sea" },
  { id: "PAZHOU", label: "Guangzhou Pazhou Ferry Terminal (HKIA Ferry)", city: "Guangzhou", province: "Guangdong", kind: "sea" },
  { id: "NANSHA", label: "Guangzhou Nansha Passenger Port", city: "Guangzhou", province: "Guangdong", kind: "sea" },
  { id: "ZHONGSHAN", label: "Zhongshan Passenger Port (HK Ferry)", city: "Zhongshan", province: "Guangdong", kind: "sea" },
  // Guangxi (4)
  { id: "KWL", label: "Guilin Liangjiang Airport (KWL)", city: "Guilin", province: "Guangxi", kind: "air" },
  { id: "NNG", label: "Nanning Wuxu Airport (NNG)", city: "Nanning", province: "Guangxi", kind: "air" },
  { id: "BHY", label: "Beihai Fucheng Airport (BHY)", city: "Beihai", province: "Guangxi", kind: "air" },
  { id: "BHP", label: "Beihai Seaport (Passenger Terminal)", city: "Beihai", province: "Guangxi", kind: "sea" },
  // Hainan (2)
  { id: "HAK", label: "Haikou Meilan Airport (HAK)", city: "Haikou", province: "Hainan", kind: "air" },
  { id: "SYX", label: "Sanya Phoenix Airport (SYX)", city: "Sanya", province: "Hainan", kind: "air" },
  // Chongqing (1)
  { id: "CKG", label: "Chongqing Jiangbei Airport (CKG)", city: "Chongqing", province: "Chongqing", kind: "air" },
  // Sichuan (2)
  { id: "TFU", label: "Chengdu Tianfu Airport (TFU)", city: "Chengdu", province: "Sichuan", kind: "air" },
  { id: "CTU", label: "Chengdu Shuangliu Airport (CTU)", city: "Chengdu", province: "Sichuan", kind: "air" },
  // Guizhou (1)
  { id: "KWE", label: "Guiyang Longdongbao Airport (KWE)", city: "Guiyang", province: "Guizhou", kind: "air" },
  // Yunnan (3)
  { id: "KMG", label: "Kunming Changshui Airport (KMG)", city: "Kunming", province: "Yunnan", kind: "air" },
  { id: "LJG", label: "Lijiang Sanyi Airport (LJG)", city: "Lijiang", province: "Yunnan", kind: "air" },
  { id: "MOHAN", label: "Mohan Railway Port (China–Laos Railway)", city: "Xishuangbanna", province: "Yunnan", kind: "rail" },
  // Shaanxi (1)
  { id: "XIY", label: "Xi'an Xianyang Airport (XIY)", city: "Xi'an", province: "Shaanxi", kind: "air" },
  // Shanxi (1)
  { id: "TYN", label: "Taiyuan Wusu Airport (TYN)", city: "Taiyuan", province: "Shanxi", kind: "air" },
];

/** 30-day unilateral visa-free waiver countries (~50 ordinary passports). */
export const UNILATERAL_30 = new Set([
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
  "australia",
  "bahrain",
  "brunei",
  "japan",
  "kuwait",
  "new-zealand",
  "oman",
  "saudi-arabia",
  "south-korea",
  "argentina",
  "brazil",
  "canada",
  "chile",
  "peru",
  "uruguay",
]);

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
  "argentina",
  "brazil",
  "canada",
  "chile",
  "mexico",
  "united-states",
  "australia",
  "new-zealand",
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
 * Validate a 240-hour visa-free transit itinerary (Country A → Open Port → Province Zone → Country C)
 * and compute the official 240-hour stay deadline starting 00:00 the day after arrival.
 */
export function checkTransitRoute({
  countryId,
  originRegion,
  entryPortId,
  exitPortId = "",
  plannedProvince = "",
  plannedCity = "",
  onwardRegion,
  arrivalDate = "",
}) {
  const country = String(countryId ?? "").trim().toLowerCase();
  const origin = String(originRegion ?? "").trim().toLowerCase();
  const onward = String(onwardRegion ?? "").trim().toLowerCase();
  const portId = String(entryPortId ?? "").trim().toUpperCase();
  const exitId = String(exitPortId ?? "").trim().toUpperCase();
  const provKey = String(plannedProvince ?? "").trim().toLowerCase();
  const city = String(plannedCity ?? "").trim().toLowerCase();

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
  const exitPort = exitId ? TRANSIT_OPEN_PORTS.find((p) => p.id === exitId) ?? null : null;
  const provinceZone = provKey ? TRANSIT_PROVINCE_ZONES.find((z) => z.value === provKey) ?? null : null;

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

  const result = (status, reason, summary) => ({
    status, reason, summary, port, exitPort, provinceZone, window: windowInfo,
  });

  if (portId && !port) {
    return result("invalid", "entry-port-not-listed", "The selected entry port is not on the NIA’s 240-hour transit list. Choose a listed entry port.");
  }
  if (exitId && !exitPort) {
    return result("incomplete", "exit-port-unverified", "This exit port was not verified. Guangdong has an exception for other ports open to international traffic; confirm the exact exit port with the NIA.");
  }
  if (provinceZone && !provinceZone.allowed) {
    return result("invalid", "province-outside-zone", `${provinceZone.label.replace(/\s*—.*/, "")} is outside the 240-hour transit area. ${provinceZone.note}`);
  }
  if (provKey && !provinceZone) {
    return result("incomplete", "province-unverified", "Choose a listed province or region to verify the planned stay area.");
  }

  const cities = provinceZone && "cities" in provinceZone ? provinceZone.cities : null;
  const matchedCity = cities?.find((name) => name.toLowerCase() === city);
  if (cities && city && !matchedCity) {
    return result("invalid", "city-outside-zone", `The planned city or prefecture is not a designated 240-hour transit stay area. Listed areas in this region: ${cities.join(", ")}.`);
  }
  if (!origin || !onward) {
    return result("incomplete", "missing-route", "Pick both where you arrive from and your next destination after China to check the third-country rule.");
  }
  if ([origin, onward].some((region) => region.startsWith("other-") || !TRANSIT_REGIONS.some((r) => r.value === region))) {
    return result("incomplete", "route-unverified", "The third-country rule cannot be verified until both actual countries or regions are known.");
  }
  if (origin === onward) {
    return result("invalid", "round-trip", "Returning directly to the same country or region does not qualify for 240-hour visa-free transit.");
  }
  if (!port) {
    return result("incomplete", "entry-port-missing", "Choose your actual mainland China entry port to check whether it is on the 240-hour list.");
  }
  if (cities && !matchedCity) {
    return result("incomplete", "city-unverified", `Only designated areas qualify in this region. Pick your actual city or prefecture: ${cities.join(", ")}.`);
  }

  const exitNote = exitPort ? ` Exit via ${exitPort.label} is on the 65-port list.` : " No exit port was checked.";
  const stayNote = matchedCity
    ? ` ${matchedCity} is in the designated stay area.`
    : provinceZone
      ? ` ${provinceZone.label}: ${provinceZone.note}.`
      : " No planned stay area was checked.";
  return result("valid", "third-country-confirmed", `The endpoints satisfy the third-country rule and ${port.label} is a listed entry port.${exitNote}${stayNote} Check all remaining stops against the official permitted areas; border authorities decide admission.`);
}
