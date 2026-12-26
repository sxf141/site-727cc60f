// Pure bilingual offline survival card dataset & builder for ChinaTips.
// Used by components/native/SurvivalCardsTool.tsx and tested directly by checks/measure-p4.mjs.

export const DIETARY_RESTRICTIONS = [
  {
    id: "peanut",
    label: "Peanut / Nut allergy",
    severity: "allergy",
    zh: "我对花生和坚果严重过敏，请完全不要放花生、花生油或坚果。",
    pinyin: "Wǒ duì huāshēng hé jiānguǒ yánzhòng guòmǐn, qǐng wánquán bú yào fàng huāshēng, huāshēngyóu huò jiānguǒ.",
    en: "I have a severe peanut and tree-nut allergy. Please do not use any peanuts, peanut oil, or nuts.",
  },
  {
    id: "shellfish",
    label: "Shellfish / Seafood allergy",
    severity: "allergy",
    zh: "我对海鲜和贝类过敏，请不要放虾、蟹、贝类、鱼露或蚝油。",
    pinyin: "Wǒ duì hǎixiān hé bèilèi guòmǐn, qǐng bú yào fàng xiā, xiè, bèilèi, yúlù huò háoyóu.",
    en: "I am allergic to shellfish and seafood. Please avoid shrimp, crab, shellfish, fish sauce, and oyster sauce.",
  },
  {
    id: "vegetarian",
    label: "Strict vegetarian (no meat broth)",
    severity: "diet",
    zh: "我吃严格素食，不吃任何肉类、海鲜，也请不要用肉汤或猪油炒菜。",
    pinyin: "Wǒ chī yángé sùshí, bù chī rènhé ròulèi, hǎixiān, yě qǐng bú yào yòng ròutāng huò zhūyóu chǎocài.",
    en: "I am strictly vegetarian — no meat, no seafood, and please no meat broth or lard.",
  },
  {
    id: "halal",
    label: "Halal (no pork / lard)",
    severity: "diet",
    zh: "我是清真饮食，不吃猪肉、猪油或含酒精的调料，谢谢！",
    pinyin: "Wǒ shì qīngzhēn yǐnshí, bù chī zhūròu, zhūyóu huò hán jiǔjīng de tiáoliào, xièxie!",
    en: "I eat Halal — no pork, no lard, and no alcohol in cooking, thank you!",
  },
  {
    id: "gluten-free",
    label: "Gluten-free (no wheat / regular soy sauce)",
    severity: "allergy",
    zh: "我不能吃麸质（小麦），请不要放面粉、面条或含小麦的普通酱油。",
    pinyin: "Wǒ bù néng chī fūzhì (xiǎomài), qǐng bú yào fàng miànfěn, miàntiáo huò hán xiǎomài de pǔtōng jiàngyóu.",
    en: "I cannot eat gluten (wheat). Please avoid flour, wheat noodles, and regular wheat-based soy sauce.",
  },
  {
    id: "no-spicy",
    label: "No spicy / Mild please",
    severity: "preference",
    zh: "请完全不要放辣椒和花椒（免辣、免麻），谢谢！",
    pinyin: "Qǐng wánquán bú yào fàng làjiāo hé huājiāo (miǎn là, miǎn má), xièxie!",
    en: "Please make this completely non-spicy — no chili and no Sichuan peppercorn, thank you!",
  },
  {
    id: "no-cilantro",
    label: "No cilantro / coriander",
    severity: "preference",
    zh: "请不要放香菜，谢谢！",
    pinyin: "Qǐng bú yào fàng xiāngcài, xièxie!",
    en: "No cilantro / coriander please, thank you!",
  },
  {
    id: "dairy-free",
    label: "Dairy / Lactose free",
    severity: "diet",
    zh: "我乳糖不耐受，请不要放牛奶、奶油或奶酪。",
    pinyin: "Wǒ rǔtáng bù nàishòu, qǐng bú yào fàng niúnǎi, nǎiyóu huò nǎilào.",
    en: "I am lactose intolerant — please no milk, cream, or cheese.",
  },
];

export const QUICK_SURVIVAL_CARDS = [
  {
    id: "merchant-qr",
    category: "Payment",
    title: "Ask for a Merchant QR (foreign card fix)",
    zh: "请问有商家收款码吗？外国信用卡无法向个人账户转账，或者请扫我的付款码。",
    pinyin: "Qǐngwèn yǒu shāngjiā shōukuǎnmǎ ma? Wàiguó xìnyòngkǎ wúfǎ xiàng gèrén zhànghù zhuǎnzhàng, huòzhě qǐng sǎo wǒ de fùkuǎnmǎ.",
    en: "Do you have a merchant checkout QR code? Foreign credit cards cannot pay personal transfers — or please scan my payment code.",
  },
  {
    id: "manual-rail-gate",
    category: "Trains",
    title: "Foreign passport manual station lane",
    zh: "您好，我持外国护照乘车，请问人工检票通道在哪里？",
    pinyin: "Nínhǎo, wǒ chí wàiguó hùzhào chéngchē, qǐngwèn réngōng jiǎnpiào tōngdào zài nǎlǐ?",
    en: "Hello, I am traveling with a foreign passport. Where is the staffed manual ticket gate?",
  },
  {
    id: "transit-240-counter",
    category: "Border",
    title: "Find the 240-hour transit permit counter",
    zh: "您好，我申请 240 小时过境免签临时入境许可，请问专办柜台在哪里？",
    pinyin: "Nínhǎo, wǒ shēnqǐng 240 xiǎoshí guòjìng miǎnqiān línshí rùjìng xǔkě, qǐngwèn zhuānbàn guìtái zài nǎlǐ?",
    en: "Hello, I am applying for the 240-hour visa-free transit temporary entry permit. Where is the dedicated counter?",
  },
  {
    id: "taxi-meter",
    category: "Taxi",
    title: "Please use the meter & no highway detour",
    zh: "师傅您好，请按计价器打表走，谢谢！",
    pinyin: "Shīfu nínhǎo, qǐng àn jìjiàqì dǎbiǎo zǒu, xièxie!",
    en: "Hello driver, please use the meter, thank you!",
  },
  {
    id: "no-cn-phone",
    category: "General",
    title: "No Chinese phone number",
    zh: "不好意思，我没有中国大陆手机号，请问可以用护照或邮箱登记吗？",
    pinyin: "Bù hǎoyìsi, wǒ méiyǒu Zhōngguó dàlù shǒujīhào, qǐngwèn kěyǐ yòng hùzhào huò yóuxiāng dēngjì ma?",
    en: "Sorry, I do not have a Mainland China mobile number. Can I register with my passport or email instead?",
  },
  {
    id: "police-reg-help",
    category: "Hotel",
    title: "Confirm 24h police registration at check-in",
    zh: "您好，请问酒店会自动帮外国客人办理 24 小时临时住宿登记吗？",
    pinyin: "Nínhǎo, qǐngwèn jiǔdiàn huì zìdòng bāng wàiguó kèrén bànlǐ 24 xiǎoshí línshí zhùsù dēngjì ma?",
    en: "Hello, does the hotel automatically complete the 24-hour foreign guest police registration for me?",
  },
];

/**
 * Compose a single unified restaurant card from one or more selected dietary IDs.
 */
export function buildCombinedDietaryCard(selectedIds) {
  const unique = [...new Set(Array.isArray(selectedIds) ? selectedIds : [])];
  const matched = DIETARY_RESTRICTIONS.filter((item) => unique.includes(item.id));
  if (matched.length === 0) return null;

  const hasAllergy = matched.some((m) => m.severity === "allergy");
  const headerZh = hasAllergy
    ? "您好，我有重要食物过敏 / 饮食禁忌，请厨师务必留意："
    : "您好，麻烦点餐时帮我留意以下饮食要求，谢谢！";
  const headerEn = hasAllergy
    ? "Hello, I have important food allergies / dietary restrictions — please alert the kitchen:"
    : "Hello, please note my dietary preferences when preparing my food, thank you!";

  return {
    hasAllergy,
    count: matched.length,
    headerZh,
    headerEn,
    items: matched,
    plainText: [
      headerZh,
      ...matched.map((m, i) => `${i + 1}. ${m.zh}`),
      "",
      headerEn,
      ...matched.map((m, i) => `${i + 1}. ${m.en}`),
    ].join("\n"),
  };
}

/**
 * Build a custom taxi / hotel show-to-driver card from user-entered hotel name & address.
 */
export function buildCustomTaxiCard(hotelName, address) {
  const name = String(hotelName ?? "").trim();
  const addr = String(address ?? "").trim();
  if (!name && !addr) return null;

  return {
    headerZh: "师傅您好，请带我去这里，谢谢！",
    headerPinyin: "Shīfu nínhǎo, qǐng dài wǒ qù zhèlǐ, xièxie!",
    headerEn: "Hello driver, please take me to this address, thank you!",
    destination: name || addr,
    address: name && addr ? addr : "",
  };
}
