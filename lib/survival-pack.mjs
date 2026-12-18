// ChinaTips Bilingual Offline Arrival & Taxi Card Pack — pure data, zero DOM.
// Matches all 12 planner cities with large-print Chinese + Pinyin + English cards
// for taxi drivers, train stations, hotels, and restaurant ordering.

export const CITY_BILINGUAL_CARDS = {
  Beijing: [
    { zh: "北京首都国际机场 / 大兴国际机场", en: "Beijing Capital (PEK) / Daxing (PKX) Airport", pinyin: "Běijīng Shǒudū / Dàxīng Jīchǎng" },
    { zh: "故宫博物院（午门入口）", en: "Forbidden City (Meridian Gate Entrance)", pinyin: "Gùgōng Bówùyuàn (Wǔmén)" },
    { zh: "慕田峪长城", en: "Mutianyu Great Wall", pinyin: "Mùtiányù Chángchéng" },
    { zh: "北京南站（高铁站）", en: "Beijing South High-Speed Rail Station", pinyin: "Běijīng Nánzhàn" },
  ],
  Shanghai: [
    { zh: "上海浦东国际机场 / 虹桥机场", en: "Shanghai Pudong (PVG) / Hongqiao (SHA) Airport", pinyin: "Shànghǎi Pǔdōng / Hóngqiáo Jīchǎng" },
    { zh: "外滩（中山东一路）", en: "The Bund (Zhongshan East 1st Rd)", pinyin: "Wàitān" },
    { zh: "豫园老街", en: "Yu Garden & Old Town", pinyin: "Yùyuán Lǎojiē" },
    { zh: "上海虹桥火车站", en: "Shanghai Hongqiao High-Speed Rail Station", pinyin: "Shànghǎi Hóngqiáo Huǒchēzhàn" },
  ],
  "Xi'an": [
    { zh: "秦始皇帝陵博物院（兵马俑）", en: "Terracotta Warriors Museum", pinyin: "Bīngmǎyǒng" },
    { zh: "西安城墙（永宁门/南门）", en: "Xi'an City Wall (South Gate)", pinyin: "Xī'ān Chéngqiáng Nánmén" },
    { zh: "回民街 / 钟楼", en: "Muslim Quarter & Bell Tower", pinyin: "Huímínjiē / Zhōnglóu" },
    { zh: "西安北站（高铁站）", en: "Xi'an North High-Speed Rail Station", pinyin: "Xī'ān Běizhàn" },
  ],
  Chengdu: [
    { zh: "成都大熊猫繁育研究基地", en: "Chengdu Giant Panda Breeding Base", pinyin: "Xióngmāo Jīdì" },
    { zh: "人民公园（鹤鸣茶社）", en: "People's Park (Heming Teahouse)", pinyin: "Rénmín Gōngyuán" },
    { zh: "宽窄巷子 / 太古里", en: "Kuanzhai Alley / Taikoo Li", pinyin: "Kuānzhǎi Xiàngzi / Tàigǔlǐ" },
    { zh: "成都天府国际机场 / 成都东站", en: "Tianfu Airport (TFU) / Chengdu East Rail", pinyin: "Tiānfǔ Jīchǎng / Chéngdū Dōngzhàn" },
  ],
  Chongqing: [
    { zh: "洪崖洞民俗风貌区", en: "Hongyadong Stilted Complex", pinyin: "Hóngyádòng" },
    { zh: "李子坝轻轨穿楼观景台", en: "Liziba Monorail Viewing Platform", pinyin: "Lǐzibà Qīngguǐ" },
    { zh: "解放碑步行街", en: "Jiefangbei Pedestrian Square", pinyin: "Jiěfàngbēi" },
    { zh: "重庆北站 / 江北国际机场", en: "Chongqing North Rail / Jiangbei Airport (CKG)", pinyin: "Chóngqìng Běizhàn / Jiāngběi Jīchǎng" },
  ],
  Guilin: [
    { zh: "磨盘山码头 / 阳朔西街", en: "Mopanshan Pier (Li River) / Yangshuo West St", pinyin: "Mópánshān Mǎtóu / Yángshuò Xījiē" },
    { zh: "象鼻山景区", en: "Elephant Trunk Hill", pinyin: "Xiàngbíshān" },
    { zh: "桂林站 / 阳朔高铁站", en: "Guilin Station / Yangshuo High-Speed Rail", pinyin: "Guìlínzhàn / Yángshuòzhàn" },
  ],
  Zhangjiajie: [
    { zh: "张家界国家森林公园（武陵源标志门）", en: "Zhangjiajie National Forest Park (East Gate)", pinyin: "Wǔlíngyuán Biāozhìmén" },
    { zh: "天门山国家森林公园索道站", en: "Tianmen Mountain Cableway Station", pinyin: "Tiānménshān Suǒdàozhàn" },
    { zh: "张家界西站（高铁站）", en: "Zhangjiajie West High-Speed Rail Station", pinyin: "Zhāngjiājiè Xīzhàn" },
  ],
  Hangzhou: [
    { zh: "西湖（断桥残雪）", en: "West Lake (Broken Bridge)", pinyin: "Xīhú Duànqiáo" },
    { zh: "龙井村茶园", en: "Longjing Tea Village", pinyin: "Lóngjǐngcūn" },
    { zh: "灵隐寺 / 杭州东站", en: "Lingyin Temple / Hangzhou East Rail Station", pinyin: "Língyǐnsì / Hángzhōu Dōngzhàn" },
  ],
  Suzhou: [
    { zh: "拙政园 / 苏州博物馆", en: "Humble Administrator's Garden & Suzhou Museum", pinyin: "Zhuōzhèngyuán / Sūzhōu Bówùguǎn" },
    { zh: "平江路历史街区", en: "Pingjiang Road Historic Canal Street", pinyin: "Píngjiānglù" },
    { zh: "苏州站（高铁站）", en: "Suzhou High-Speed Rail Station", pinyin: "Sūzhōuzhàn" },
  ],
  Guangzhou: [
    { zh: "沙面岛 / 永庆坊", en: "Shamian Island / Yongqing Fang", pinyin: "Shāmiàndǎo / Yǒngqìngfāng" },
    { zh: "陈家祠 / 广州塔", en: "Chen Clan Ancestral Hall / Canton Tower", pinyin: "Chénjiācí / Guǎngzhōutǎ" },
    { zh: "广州南站 / 白云国际机场", en: "Guangzhou South Rail / Baiyun Airport (CAN)", pinyin: "Guǎngzhōu Nánzhàn / Báiyún Jīchǎng" },
  ],
  Shenzhen: [
    { zh: "蛇口邮轮母港", en: "Shekou Cruise Home Port (HK/Macau Ferry)", pinyin: "Shékǒu Yóulún Mǔgǎng" },
    { zh: "华侨城创意文化园（OCT-LOFT）", en: "OCT-LOFT Creative Park", pinyin: "Huáqiáochéng Chuàngyìyuán" },
    { zh: "深圳北站 / 福田高铁站", en: "Shenzhen North / Futian Rail (to HK West Kowloon)", pinyin: "Shēnzhèn Běizhàn / Fútiánzhàn" },
  ],
  "Yunnan (Dali)": [
    { zh: "大理古城 / 龙龛码头", en: "Dali Ancient Town / Longkan Pier (Erhai Lake)", pinyin: "Dàlǐ Gǔchéng / Lóngkān Mǎtóu" },
    { zh: "喜洲古镇", en: "Xizhou Historic Bai Town", pinyin: "Xǐzhōu Gǔzhèn" },
    { zh: "大理高铁站", en: "Dali High-Speed Rail Station", pinyin: "Dàlǐzhàn" },
  ],
};

export const UNIVERSAL_SURVIVAL_CARDS = [
  { category: "Taxi", zh: "您好，请打表，谢谢。", en: "Hello, please use the meter, thank you.", pinyin: "Nín hǎo, qǐng dǎbiǎo, xièxie." },
  { category: "Taxi", zh: "请送我去这个地址（我不会说中文）。", en: "Please take me to this address (I don't speak Chinese).", pinyin: "Qǐng sòng wǒ qù zhège dìzhǐ." },
  { category: "Payment", zh: "请问可以扫支付宝或微信吗？", en: "Can I pay with Alipay or WeChat Pay?", pinyin: "Qǐngwèn kěyǐ sǎo Zhīfùbǎo huò Wēixìn ma?" },
  { category: "Dining", zh: "不要辣 / 微辣，谢谢。", en: "No spice / mild spice please, thank you.", pinyin: "Bú yào là / Wēi là, xièxie." },
  { category: "Dining", zh: "我吃素，不要肉、海鲜或肉汤。", en: "I am vegetarian — no meat, seafood, or meat broth.", pinyin: "Wǒ chīsù, bú yào ròu." },
  { category: "Allergy", zh: "我对花生和坚果严重过敏。", en: "I have a severe peanut and nut allergy.", pinyin: "Wǒ duì huāshēng hé jiānguǒ guòmǐn." },
  { category: "Border", zh: "我办理240小时过境免签，这是我的联程机票和酒店订单。", en: "I am applying for 240-hour visa-free transit; here are my onward ticket and hotel booking.", pinyin: "Wǒ bànlǐ 240 xiǎoshí guòjìng miǎnqiān." },
  { category: "Help", zh: "不好意思，请问洗手间在哪里？", en: "Excuse me, where is the restroom?", pinyin: "Qǐngwèn xǐshǒujiān zài nǎlǐ?" },
];

export function buildSurvivalPack(cityNames) {
  const cities = (cityNames ?? [])
    .filter((name) => Boolean(CITY_BILINGUAL_CARDS[name]))
    .map((name) => ({ name, cards: CITY_BILINGUAL_CARDS[name] }));
  return {
    cities,
    universal: UNIVERSAL_SURVIVAL_CARDS,
  };
}
