import type { BirthInput } from "./types.js";
import { resolveBirthCalendar } from "./calendar.js";

export type WuXing = "木" | "火" | "土" | "金" | "水";

export const GAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"] as const;
export const ZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"] as const;

export const GAN_WUXING: Record<string, WuXing> = {
  甲: "木", 乙: "木",
  丙: "火", 丁: "火",
  戊: "土", 己: "土",
  庚: "金", 辛: "金",
  壬: "水", 癸: "水",
};

export const ZHI_WUXING: Record<string, WuXing> = {
  寅: "木", 卯: "木",
  巳: "火", 午: "火",
  辰: "土", 戌: "土", 丑: "土", 未: "土",
  申: "金", 酉: "金",
  亥: "水", 子: "水",
};

export const ZHI_CANGGAN: Record<string, { gan: string; weight: number }[]> = {
  子: [{ gan: "癸", weight: 1.0 }],
  丑: [{ gan: "己", weight: 0.6 }, { gan: "癸", weight: 0.25 }, { gan: "辛", weight: 0.15 }],
  寅: [{ gan: "甲", weight: 0.6 }, { gan: "丙", weight: 0.25 }, { gan: "戊", weight: 0.15 }],
  卯: [{ gan: "乙", weight: 1.0 }],
  辰: [{ gan: "戊", weight: 0.6 }, { gan: "乙", weight: 0.25 }, { gan: "癸", weight: 0.15 }],
  巳: [{ gan: "丙", weight: 0.6 }, { gan: "戊", weight: 0.25 }, { gan: "庚", weight: 0.15 }],
  午: [{ gan: "丁", weight: 0.7 }, { gan: "己", weight: 0.3 }],
  未: [{ gan: "己", weight: 0.6 }, { gan: "丁", weight: 0.25 }, { gan: "乙", weight: 0.15 }],
  申: [{ gan: "庚", weight: 0.6 }, { gan: "壬", weight: 0.25 }, { gan: "戊", weight: 0.15 }],
  酉: [{ gan: "辛", weight: 1.0 }],
  戌: [{ gan: "戊", weight: 0.6 }, { gan: "辛", weight: 0.25 }, { gan: "丁", weight: 0.15 }],
  亥: [{ gan: "壬", weight: 0.7 }, { gan: "甲", weight: 0.3 }],
};

export const WUXING_SHENG: Record<WuXing, WuXing> = {
  木: "火", 火: "土", 土: "金", 金: "水", 水: "木",
};

export const WUXING_KE: Record<WuXing, WuXing> = {
  木: "土", 土: "水", 水: "火", 火: "金", 金: "木",
};

export const WUXING_PRODUCED_BY: Record<WuXing, WuXing> = {
  木: "水", 火: "木", 土: "火", 金: "土", 水: "金",
};

export const WUXING_CONTROLLED_BY: Record<WuXing, WuXing> = {
  木: "金", 火: "水", 土: "木", 金: "火", 水: "土",
};

const DAY_MASTER_TRAITS: Record<string, { title: string; image: string; personality: string; classical: string }> = {
  甲: {
    title: "参天乔木 · 仁厚栋梁",
    image: "参天大树",
    personality: "志向高远、正直担当、富有进取心与领导魄力，喜向上生长、重情重义，略显固执而自尊心强。",
    classical: "《滴天髓》：甲木参天，脱胎要火；春不容金，秋不容土；火炽乘龙，水宕骑虎；地润天和，植立千古。",
  },
  乙: {
    title: "花草藤萝 · 柔韧灵秀",
    image: "兰草藤蔓",
    personality: "温润细腻、善于变通、审美敏锐且适应力极强，外柔内刚、重人际默契，善以柔克刚。",
    classical: "《滴天髓》：乙木虽柔，刲羊解牛；怀丁抱丙，跨凤乘猴；虚湿之地，骑马亦忧；藤萝系甲，可春可秋。",
  },
  丙: {
    title: "烈日太阳 · 光明炽热",
    image: "中天烈日",
    personality: "热情开朗、光明磊落、富有感染力与创造激情，喜提携他人、行事果决，需防急躁与过度消耗。",
    classical: "《滴天髓》：丙火猛烈，欺霜侮雪；能煅庚金，逢辛反怯；土众成慈，水猖显节；虎马犬乡，甲木若来，必当焚灭。",
  },
  丁: {
    title: "星灯炉火 · 温润睿智",
    image: "烛火灯明",
    personality: "心思缜密、洞察力深、外静内热且重精神追求，有艺术与学术天赋，善于照亮幽微之处。",
    classical: "《滴天髓》：丁火柔中，内性昭融；抱乙而孝，合壬而忠；旺而不烈，衰而不穷；如有嫡母，可秋可冬。",
  },
  戊: {
    title: "巍峨城墙 · 厚德载物",
    image: "高山巨堤",
    personality: "沉稳笃实、信守承诺、包容力强且抗压耐挫，处事顾全大局，宜适度灵活以避免墨守成规。",
    classical: "《滴天髓》：戊土固重，既中且正；静翕动辟，万物司命；水润物生，火燥物病；若在艮坤，怕冲宜静。",
  },
  己: {
    title: "田园沃土 · 温厚滋养",
    image: "膏腴沃土",
    personality: "谦和体贴、心思周全、善于协调资源与培植他人，务实而具耐心，需防多虑犹疑。",
    classical: "《滴天髓》：己土卑湿，中正蓄藏；不愁木盛，不畏水狂；火少火晦，金多金光；若要物旺，宜助宜帮。",
  },
  庚: {
    title: "刚健剑戟 · 果断仗义",
    image: "百炼刀剑",
    personality: "刚毅果敢、是非分明、执行力强且重义气，越经磨砺越显锋芒，需修柔韧与圆融。",
    classical: "《滴天髓》：庚金带煞，刚健为最；得水而清，得火而锐；土润则生，土干则脆；能赢甲兄，输于乙妹。",
  },
  辛: {
    title: "珠玉琼瑶 · 清雅精致",
    image: "温润珠玉",
    personality: "品味高雅、自重敏感、细腻追求完美，表达与审美出众，怕厚土埋没而喜清水淘洗。",
    classical: "《滴天髓》：辛金软弱，温润而清；畏土之叠，乐水之盈；能扶社稷，能救生灵；热则喜母，寒则喜丁。",
  },
  壬: {
    title: "江河湖海 · 智谋宏阔",
    image: "奔涌大江",
    personality: "聪慧大气、胸怀宽广、善于统筹与顺势而为，富有远见与变通力，喜堤岸（戊土）以聚财成器。",
    classical: "《滴天髓》：壬水通河，能泄金气；刚中之德，周流不滞；通根透癸，冲天奔地；化则有情，从则相济。",
  },
  癸: {
    title: "雨露甘霖 · 灵动沉静",
    image: "春雨清露",
    personality: "冰雪聪明、直觉敏锐、内敛深沉且善体察人心，润物无声而韧性十足，宜借暖阳驱散寒虑。",
    classical: "《滴天髓》：癸水至弱，达于天津；得龙而运，功化斯神；不愁火土，不论庚辛；合戊见火，化象斯真。",
  },
};

export interface PillarInfo {
  label: string;
  gan: string;
  zhi: string;
  ganZhi: string;
  ganWuXing: WuXing;
  zhiWuXing: WuXing;
  shiShen: string;
  cangGan: { gan: string; wuXing: WuXing; shiShen: string }[];
  naYin: string;
  diShi: string;
  xunKong: string;
}

export interface ShenShaItem {
  name: string;
  pillar: string;
  nature: "吉神" | "中性" | "警示";
  meaning: string;
}

export interface DaYunStep {
  index: number;
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
  ganZhi: string;
  ganWuXing: WuXing;
  zhiWuXing: WuXing;
  shiShen: string;
  score: number;
  trend: string;
  advice: string;
}

export interface LiuNianStep {
  year: number;
  age: number;
  ganZhi: string;
  shiShen: string;
  zhiShiShen: string;
  activeDaYun: string;
  tags: string[];
  score: number;
  highlight: string;
}

export interface BaziResult {
  solarText: string;
  lunarText: string;
  shengxiao: string;
  constellation: string;
  jieQiSummary: string;
  pillars: [PillarInfo, PillarInfo, PillarInfo, PillarInfo];
  dayMaster: string;
  dayMasterWuXing: WuXing;
  dayMasterTrait: { title: string; image: string; personality: string; classical: string };
  wuxingScores: Record<WuXing, number>;
  wuxingPercentages: Record<WuXing, number>;
  missingElements: WuXing[];
  strength: "身强" | "身弱" | "中和";
  strengthScore: number;
  xiYongShen: WuXing[];
  jiShen: WuXing[];
  luckyColors: string[];
  luckyDirections: string[];
  luckyNumbers: number[];
  shenSha: ShenShaItem[];
  startDaYunAge: number;
  isForwardDaYun: boolean;
  daYun: DaYunStep[];
  liuNian: LiuNianStep[];
  lifeSummary: {
    career: string;
    wealth: string;
    relationship: string;
    health: string;
  };
  baziYearAdjusted: number; // for MingGua / Fengshui (立春分年)
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  isLeapMonth: boolean;
  hourBranchIndex: number;
}

export function getShiShen(dayGan: string, targetGan: string): string {
  const di = GAN.indexOf(dayGan as (typeof GAN)[number]);
  const ti = GAN.indexOf(targetGan as (typeof GAN)[number]);
  if (di < 0 || ti < 0) return "—";
  const dWx = GAN_WUXING[dayGan];
  const tWx = GAN_WUXING[targetGan];
  const sameYinYang = di % 2 === ti % 2;

  if (dWx === tWx) return sameYinYang ? "比肩" : "劫财";
  if (WUXING_SHENG[dWx] === tWx) return sameYinYang ? "食神" : "伤官";
  if (WUXING_KE[dWx] === tWx) return sameYinYang ? "偏财" : "正财";
  if (WUXING_CONTROLLED_BY[dWx] === tWx) return sameYinYang ? "七杀" : "正官";
  if (WUXING_PRODUCED_BY[dWx] === tWx) return sameYinYang ? "偏印" : "正印";
  return "—";
}

function getLuckyAttributes(xiYong: WuXing[]): { colors: string[]; dirs: string[]; numbers: number[] } {
  const map: Record<WuXing, { colors: string[]; dirs: string[]; numbers: number[] }> = {
    木: { colors: ["青碧", "翠绿", "墨绿"], dirs: ["正东", "东南"], numbers: [3, 8] },
    火: { colors: ["朱红", "紫绛", "琥珀橙"], dirs: ["正南"], numbers: [2, 7] },
    土: { colors: ["暖黄", "大地棕", "赭石"], dirs: ["东北", "西南", "中宫"], numbers: [5, 0] },
    金: { colors: ["月白", "鎏金", "玄银"], dirs: ["正西", "西北"], numbers: [4, 9] },
    水: { colors: ["玄黑", "靛蓝", "藏青"], dirs: ["正北"], numbers: [1, 6] },
  };
  const colors = Array.from(new Set(xiYong.flatMap((w) => map[w].colors))).slice(0, 4);
  const dirs = Array.from(new Set(xiYong.flatMap((w) => map[w].dirs))).slice(0, 3);
  const numbers = Array.from(new Set(xiYong.flatMap((w) => map[w].numbers)));
  return { colors, dirs, numbers };
}

function detectShenSha(pillars: [PillarInfo, PillarInfo, PillarInfo, PillarInfo]): ShenShaItem[] {
  const items: ShenShaItem[] = [];
  const yearZhi = pillars[0].zhi;
  const yearGan = pillars[0].gan;
  const dayGan = pillars[2].gan;
  const dayZhi = pillars[2].zhi;
  const dayGZ = pillars[2].ganZhi;
  const allZhi = pillars.map((p) => ({ label: p.label, zhi: p.zhi }));

  const addIfMatch = (targetZhis: string[], name: string, nature: ShenShaItem["nature"], meaning: string, skipLabel?: string) => {
    const hits = allZhi.filter((p) => targetZhis.includes(p.zhi) && p.label !== skipLabel);
    if (hits.length > 0) {
      items.push({
        name,
        pillar: hits.map((h) => h.label).join("、"),
        nature,
        meaning,
      });
    }
  };

  // 天乙贵人 (以日干/年干查)
  const tianyiMap: Record<string, string[]> = {
    甲: ["丑", "未"], 戊: ["丑", "未"], 庚: ["丑", "未"],
    乙: ["子", "申"], 己: ["子", "申"],
    丙: ["亥", "酉"], 丁: ["亥", "酉"],
    壬: ["卯", "巳"], 癸: ["卯", "巳"],
    辛: ["午", "寅"],
  };
  const tyTargets = Array.from(new Set([...(tianyiMap[dayGan] || []), ...(tianyiMap[yearGan] || [])]));
  addIfMatch(tyTargets, "天乙贵人", "吉神", "命中逢凶化吉、关键时刻常得长辈或贵人提携解厄。");

  // 文昌贵人 (以日干查)
  const wenchangMap: Record<string, string> = {
    甲: "巳", 乙: "午", 丙: "申", 丁: "酉", 戊: "申",
    己: "酉", 庚: "亥", 辛: "子", 壬: "寅", 癸: "卯",
  };
  if (wenchangMap[dayGan]) {
    addIfMatch([wenchangMap[dayGan]], "文昌贵人", "吉神", "主聪颖好学、文思敏捷，利考试升学、写作与专业精进。");
  }

  // 禄神 (以日干查)
  const luMap: Record<string, string> = {
    甲: "寅", 乙: "卯", 丙: "巳", 丁: "午", 戊: "巳",
    己: "午", 庚: "申", 辛: "酉", 壬: "亥", 癸: "子",
  };
  if (luMap[dayGan]) {
    addIfMatch([luMap[dayGan]], "日禄归元", "吉神", "主食禄丰足、自力更生之财，一生衣禄安稳。");
  }

  // 驿马 (以年支/日支三合局查)
  const yima = (z: string) => {
    if ("申子辰".includes(z)) return "寅";
    if ("寅午戌".includes(z)) return "申";
    if ("巳酉丑".includes(z)) return "亥";
    return "巳";
  };
  addIfMatch([yima(yearZhi), yima(dayZhi)], "驿马星动", "中性", "主迁徙远行、跨城发展或事业变动，动中求财更易突破。");

  // 桃花 / 咸池
  const taohua = (z: string) => {
    if ("申子辰".includes(z)) return "酉";
    if ("寅午戌".includes(z)) return "卯";
    if ("巳酉丑".includes(z)) return "午";
    return "子";
  };
  addIfMatch([taohua(yearZhi), taohua(dayZhi)], "咸池桃花", "中性", "主气质魅力与人缘异性缘佳，利艺术社交，感情宜守正择良。");

  // 华盖
  const huagai = (z: string) => {
    if ("申子辰".includes(z)) return "辰";
    if ("寅午戌".includes(z)) return "戌";
    if ("巳酉丑".includes(z)) return "丑";
    return "未";
  };
  addIfMatch([huagai(yearZhi), huagai(dayZhi)], "华盖清贵", "中性", "主慧根深厚、喜独立思考，与哲学、艺术、宗教玄学有深缘。");

  // 红鸾 / 天喜 (以年支查)
  const yIdx = ZHI.indexOf(yearZhi as (typeof ZHI)[number]);
  if (yIdx >= 0) {
    const hongluan = ZHI[(3 - yIdx + 12) % 12];
    const tianxi = ZHI[(9 - yIdx + 12) % 12];
    addIfMatch([hongluan], "红鸾星照", "吉神", "主良缘喜庆、情感和美，流年相逢易有婚恋添喜之事。");
    addIfMatch([tianxi], "天喜临门", "吉神", "主喜事临门、心境明朗，利人际和合与家宅安宁。");
  }

  // 羊刃 (阳干)
  const yangrenMap: Record<string, string> = { 甲: "卯", 丙: "午", 戊: "午", 庚: "酉", 壬: "子" };
  if (yangrenMap[dayGan]) {
    addIfMatch([yangrenMap[dayGan]], "羊刃护身", "警示", "主魄力果决、敢闯敢拼，然性情偏刚，宜修心养性避急躁冲动。");
  }

  // 魁罡
  if (["庚辰", "庚戌", "壬辰", "戊戌"].includes(dayGZ)) {
    items.push({
      name: "魁罡入命",
      pillar: "日柱",
      nature: "中性",
      meaning: "主聪慧果敢、气场威严、不喜受拘束，成器则大展宏图，宜涵养宽容。",
    });
  }

  return items;
}

export function calculateBazi(input: BirthInput): BaziResult {
  const safeHour = Math.min(23, Math.max(0, Math.floor(input.hour ?? 10)));
  const safeMinute = Math.min(59, Math.max(0, Math.floor(input.minute ?? 0)));
  const { solar, lunar } = resolveBirthCalendar(input);

  const ec = lunar.getEightChar();
  // Set sect 2: 23:00-24:00 uses next day's day pillar (standard modern & bazi-skill rule)
  ec.setSect(2);

  const dayGan = ec.getDayGan();
  const dayMasterWuXing = GAN_WUXING[dayGan] || "木";

  const makePillar = (
    label: string,
    gan: string,
    zhi: string,
    naYin: string,
    diShi: string,
    xunKong: string,
    isDay = false
  ): PillarInfo => {
    const cangList = ZHI_CANGGAN[zhi] || [];
    return {
      label,
      gan,
      zhi,
      ganZhi: `${gan}${zhi}`,
      ganWuXing: GAN_WUXING[gan] || "木",
      zhiWuXing: ZHI_WUXING[zhi] || "木",
      shiShen: isDay ? "日主" : getShiShen(dayGan, gan),
      cangGan: cangList.map((c) => ({
        gan: c.gan,
        wuXing: GAN_WUXING[c.gan] || "木",
        shiShen: getShiShen(dayGan, c.gan),
      })),
      naYin,
      diShi,
      xunKong,
    };
  };

  const pillars: [PillarInfo, PillarInfo, PillarInfo, PillarInfo] = [
    makePillar("年柱", ec.getYearGan(), ec.getYearZhi(), ec.getYearNaYin(), ec.getYearDiShi(), ec.getYearXunKong()),
    makePillar("月柱", ec.getMonthGan(), ec.getMonthZhi(), ec.getMonthNaYin(), ec.getMonthDiShi(), ec.getMonthXunKong()),
    makePillar("日柱", ec.getDayGan(), ec.getDayZhi(), ec.getDayNaYin(), ec.getDayDiShi(), ec.getDayXunKong(), true),
    makePillar("时柱", ec.getTimeGan(), ec.getTimeZhi(), ec.getTimeNaYin(), ec.getTimeDiShi(), ec.getTimeXunKong()),
  ];

  // Five elements weighted calculation (month branch has seasonal command weight 2.4x)
  const wuxingScores: Record<WuXing, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  const branchWeights = [1.2, 2.4, 1.4, 1.2];
  pillars.forEach((p, idx) => {
    wuxingScores[p.ganWuXing] += idx === 2 ? 1.0 : 1.1;
    const cang = ZHI_CANGGAN[p.zhi] || [];
    cang.forEach((c) => {
      wuxingScores[GAN_WUXING[c.gan]] += c.weight * branchWeights[idx];
    });
  });

  const totalScore = Object.values(wuxingScores).reduce((a, b) => a + b, 0) || 1;
  const wuxingPercentages = (Object.keys(wuxingScores) as WuXing[]).reduce((acc, k) => {
    acc[k] = Math.round((wuxingScores[k] / totalScore) * 100);
    return acc;
  }, {} as Record<WuXing, number>);

  const missingElements = (["木", "火", "土", "金", "水"] as WuXing[]).filter((w) => wuxingScores[w] < 0.15);

  // Day master strength: same element + producing element share
  const supportElement = WUXING_PRODUCED_BY[dayMasterWuXing];
  const drainElement = WUXING_SHENG[dayMasterWuXing];
  const wealthElement = WUXING_KE[dayMasterWuXing];
  const officerElement = WUXING_CONTROLLED_BY[dayMasterWuXing];

  const supportRatio = (wuxingScores[dayMasterWuXing] + wuxingScores[supportElement]) / totalScore;
  const strengthScore = Math.round(supportRatio * 100);
  let strength: "身强" | "身弱" | "中和" = "中和";
  if (strengthScore >= 54) strength = "身强";
  else if (strengthScore <= 43) strength = "身弱";

  let xiYongShen: WuXing[];
  let jiShen: WuXing[];
  if (strength === "身强") {
    // 强则抑之：喜克泄耗（官杀、食伤、财星）
    const candidates: WuXing[] = [officerElement, drainElement, wealthElement];
    candidates.sort((a, b) => wuxingScores[a] - wuxingScores[b]);
    xiYongShen = candidates.slice(0, 2);
    jiShen = [dayMasterWuXing, supportElement];
  } else if (strength === "身弱") {
    // 弱则扶之：喜印绶、比劫
    xiYongShen = [supportElement, dayMasterWuXing];
    jiShen = [officerElement, wealthElement];
  } else {
    // 中和：以流通调候、补最弱五行为用
    const sorted = (["木", "火", "土", "金", "水"] as WuXing[]).sort((a, b) => wuxingScores[a] - wuxingScores[b]);
    xiYongShen = [sorted[0], sorted[1]];
    jiShen = [sorted[4]];
  }

  const lucky = getLuckyAttributes(xiYongShen);
  const shenSha = detectShenSha(pillars);

  // DaYun via lunar-javascript
  const genderNum = input.gender === "male" ? 1 : 0;
  const yun = ec.getYun(genderNum, 2);
  const isForwardDaYun = yun.isForward();
  const startDaYunAge = Math.max(1, yun.getStartYear());
  const rawDaYun = yun.getDaYun(9); // index 0 is pre-luck, 1..8 are 8 decades

  const CLASH_PAIRS = ["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"];
  const LIUHE_PAIRS = ["子丑", "寅亥", "卯戌", "辰酉", "巳申", "午未"];
  const HAI_PAIRS = ["子未", "丑午", "寅巳", "卯辰", "申亥", "酉戌"];
  const SANHE_GROUPS = ["申子辰", "寅午戌", "巳酉丑", "亥卯未"];
  const GAN_WUHE_PAIRS = ["甲己", "乙庚", "丙辛", "丁壬", "戊癸"];

  const isPair = (pairs: string[], a: string, b: string) =>
    a !== b && pairs.some((p) => p.includes(a) && p.includes(b));
  const isSanHe = (a: string, b: string) =>
    a !== b && SANHE_GROUPS.some((g) => g.includes(a) && g.includes(b));

  const yearZhi = pillars[0].zhi;
  const monthZhi = pillars[1].zhi;
  const dayZhi = pillars[2].zhi;
  const hourZhi = pillars[3].zhi;

  const tianyiMap: Record<string, string[]> = {
    甲: ["丑", "未"], 戊: ["丑", "未"], 庚: ["丑", "未"],
    乙: ["子", "申"], 己: ["子", "申"],
    丙: ["亥", "酉"], 丁: ["亥", "酉"],
    壬: ["卯", "巳"], 癸: ["卯", "巳"],
    辛: ["午", "寅"],
  };
  const wenchangMap: Record<string, string> = {
    甲: "巳", 乙: "午", 丙: "申", 丁: "酉", 戊: "申",
    己: "酉", 庚: "亥", 辛: "子", 壬: "寅", 癸: "卯",
  };
  const yimaOf = (z: string) => ("申子辰".includes(z) ? "寅" : "寅午戌".includes(z) ? "申" : "巳酉丑".includes(z) ? "亥" : "巳");
  const taohuaOf = (z: string) => ("申子辰".includes(z) ? "酉" : "寅午戌".includes(z) ? "卯" : "巳酉丑".includes(z) ? "午" : "子");
  const yIdx = ZHI.indexOf(yearZhi as (typeof ZHI)[number]);
  const hongluanZhi = yIdx >= 0 ? ZHI[(3 - yIdx + 12) % 12] : "";
  const tianxiZhi = yIdx >= 0 ? ZHI[(9 - yIdx + 12) % 12] : "";

  const SHISHEN_THEMES: Record<string, { good: string; bad: string }> = {
    正官: { good: "正官得用，利职场晋升、考编评优、声望提升与规范立业", bad: "正官为忌，职场考核与规则压力增大，宜谨言慎行、严守合规" },
    七杀: { good: "七杀有制，魄力与执行力大增，适合攻坚破局、跨界竞争拿大结果", bad: "七杀攻身，外部竞争与突发性压力较重，防急躁小人及过劳透支" },
    正财: { good: "正财当旺，主业收入与稳健现金流明显看涨，利置业积蓄与务实合作", bad: "正财耗气，日常开支增多或求财费力，忌盲目担保与冲动消费" },
    偏财: { good: "偏财入局，副业渠道、商业拓展与投资机遇活跃，人脉变现力强", bad: "偏财过旺反耗身，慎防高风险投机与账面波动，见好即收为上" },
    食神: { good: "食神吐秀，才华表达、创意作品与人缘俱佳，生活松弛且口福丰盈", bad: "食神泄气过多，想法虽多但易虎头蛇尾，须聚焦落地并注意饮食作息" },
    伤官: { good: "伤官生财，突破常规思维、技术革新与个人品牌极具爆发力", bad: "伤官见官或泄身过重，易因锋芒太露引发口舌变动，切忌情绪辞职" },
    正印: { good: "正印护身，贵人长辈提携、学业考证与房产文书顺遂，心境安稳", bad: "正印偏重易显保守安逸，行动魄力略减，宜主动破圈避免拖延" },
    偏印: { good: "偏印生智，洞察力与冷门专业钻研力突出，利玄学、科研与独立赛道", bad: "枭神夺食之虞，思虑偏多易内耗孤僻，宜多运动社交、避免钻牛角尖" },
    比肩: { good: "比肩助身，自信底气增强，利同辈合伙共创、拓展团队与稳固阵地", bad: "比肩分财，同业竞争加剧、合伙分利易生分歧，账目边界务必清晰" },
    劫财: { good: "劫财帮扶，行动力与社交破冰力旺盛，借团队协作可撬动大项目", bad: "劫财争财，谨防冲动投资、借贷破耗与情感竞争，守住现金流底线" },
  };

  const evaluateCycle = (gz: string, activeDaYunGZ?: string) => {
    const g = gz[0] || "甲";
    const z = gz[1] || "子";
    const gw = GAN_WUXING[g] || "木";
    const zw = ZHI_WUXING[z] || "水";
    const zMainGan = (ZHI_CANGGAN[z]?.[0]?.gan) || g;
    const ganSS = getShiShen(dayGan, g);
    const zhiSS = getShiShen(dayGan, zMainGan);

    // Weighted score sensitive to exact natal WuXing balance + interactions
    let s = 64;
    if (xiYongShen[0] === gw) s += 13;
    else if (xiYongShen.includes(gw)) s += 9;
    if (xiYongShen[0] === zw) s += 16;
    else if (xiYongShen.includes(zw)) s += 11;

    if (jiShen[0] === gw) s -= 11;
    else if (jiShen.includes(gw)) s -= 7;
    if (jiShen[0] === zw) s -= 13;
    else if (jiShen.includes(zw)) s -= 9;

    // Bonus for replenishing missing/weakest natal element
    if (missingElements.includes(gw) || missingElements.includes(zw)) s += 5;

    // Active DaYun synergy
    if (activeDaYunGZ) {
      const dyg = activeDaYunGZ[0];
      const dyz = activeDaYunGZ[1];
      if (xiYongShen.includes(GAN_WUXING[dyg]) || xiYongShen.includes(ZHI_WUXING[dyz])) s += 4;
      if (jiShen.includes(ZHI_WUXING[dyz])) s -= 4;
    }

    const tags: string[] = [];
    const notes: string[] = [];

    // TaiSui / Year Branch interaction
    if (z === yearZhi) {
      tags.push("值太岁");
      notes.push("本命值太岁，伏吟变动与心境起伏明显，宜稳中求新、注重体检");
      s -= 4;
    } else if (isPair(CLASH_PAIRS, z, yearZhi)) {
      tags.push("冲太岁");
      notes.push("流年冲太岁，外部环境与出行迁动增多，重大决策宜留后手");
      s -= 7;
    } else if (isPair(LIUHE_PAIRS, z, yearZhi) || isSanHe(z, yearZhi)) {
      tags.push("合太岁");
      notes.push("太岁相合，人脉贵人助力增强，利结盟合作");
      s += 5;
    } else if (isPair(HAI_PAIRS, z, yearZhi)) {
      tags.push("害太岁");
      notes.push("微见害太岁，留意人际误解与细节纰漏");
      s -= 3;
    }

    // Month Branch (Career / Social Palace)
    if (isPair(CLASH_PAIRS, z, monthZhi)) {
      tags.push("冲事业宫");
      notes.push(`冲月支「${monthZhi}」，岗位调整、跳槽或业务赛道易有转折`);
      s -= 4;
    } else if (isPair(LIUHE_PAIRS, z, monthZhi)) {
      tags.push("合事业宫");
      notes.push(`合月支「${monthZhi}」，事业平台与团队协同度显著提升`);
      s += 4;
    }

    // Day Branch (Spouse / Home Palace)
    if (isPair(CLASH_PAIRS, z, dayZhi)) {
      tags.push("冲夫妻宫");
      notes.push(`冲日支「${dayZhi}」，感情沟通或居住环境易生变动，宜多包容倾听`);
      s -= 5;
    } else if (isPair(LIUHE_PAIRS, z, dayZhi)) {
      tags.push("合夫妻宫");
      notes.push(`合日支「${dayZhi}」，情感升温、单身利脱单、已婚利家宅和美`);
      s += 5;
    }

    // Hour Branch
    if (isPair(CLASH_PAIRS, z, hourZhi)) {
      tags.push("冲时柱");
      notes.push("晚辈子女、副业计划或远行事务需多费心照看");
      s -= 2;
    }

    // Stem WuHe with Day Master
    if (isPair(GAN_WUHE_PAIRS, g, dayGan)) {
      tags.push(`日干${dayGan}${g}合`);
      notes.push(`流年天干与日主「${dayGan}${g}五合」，易遇关键合作契机或情感牵绊`);
      s += 3;
    }

    // DaYun interaction (岁运并临 / 天克地冲)
    if (activeDaYunGZ) {
      if (activeDaYunGZ === gz) {
        tags.push("岁运并临");
        notes.push("流年与大运干支重合，吉凶能量倍增，乃人生重要分水岭之年");
        s += xiYongShen.includes(zw) ? 6 : -8;
      } else if (isPair(CLASH_PAIRS, z, activeDaYunGZ[1])) {
        tags.push("冲大运");
        notes.push(`与当前「${activeDaYunGZ}」大运相冲，节奏切换较快，宜灵活应变`);
        s -= 4;
      }
    }

    // Auspicious annual stars
    if ((tianyiMap[dayGan] || []).includes(z)) {
      tags.push("天乙贵人");
      notes.push("逢天乙贵人照临，遇难多得师长或关键人物帮扶化解");
      s += 5;
    }
    if (wenchangMap[dayGan] === z) {
      tags.push("文昌星旺");
      notes.push("文昌入年，利考证进修、内容创作与方案提案");
      s += 3;
    }
    if (z === hongluanZhi || z === tianxiZhi) {
      tags.push(z === hongluanZhi ? "红鸾星动" : "天喜临门");
      notes.push(`${z === hongluanZhi ? "红鸾" : "天喜"}当值，利婚恋添喜、人缘大增与喜庆事宜`);
      s += 4;
    }
    if (z === yimaOf(dayZhi) || z === yimaOf(yearZhi)) {
      tags.push("驿马变动");
      notes.push("驿马星动，出差远行、跨城发展或变动中求财机会多");
    } else if (z === taohuaOf(dayZhi)) {
      tags.push("桃花流年");
      notes.push("咸池桃花显现，社交魅力提升，感情宜分辨正缘");
    }

    const clampedScore = Math.max(36, Math.min(97, Math.round(s)));
    const isFavorable = xiYongShen.includes(gw) || xiYongShen.includes(zw) || clampedScore >= 72;
    const ssTheme = SHISHEN_THEMES[ganSS]
      ? (isFavorable ? SHISHEN_THEMES[ganSS].good : SHISHEN_THEMES[ganSS].bad)
      : "运势平和蓄势";

    const extraNote = notes.slice(0, 2).join("；");
    const highlight = extraNote ? `${ssTheme}。${extraNote}。` : `${ssTheme}，地支见「${zhiSS}」，宜顺应${zw}行气场稳步推进。`;

    return {
      score: clampedScore,
      ganSS,
      zhiSS,
      tags: tags.slice(0, 4),
      highlight,
    };
  };

  const daYun: DaYunStep[] = rawDaYun
    .slice(1, 9)
    .map((dy, i) => {
      const gz = dy.getGanZhi();
      const g = gz[0] || "甲";
      const z = gz[1] || "子";
      const ev = evaluateCycle(gz);
      let trend = "平顺蓄势";
      if (ev.score >= 82) trend = "鸿运大旺";
      else if (ev.score >= 72) trend = "稳步上扬";
      else if (ev.score < 58) trend = "蛰伏磨砺";
      return {
        index: i + 1,
        startAge: dy.getStartAge(),
        endAge: dy.getEndAge(),
        startYear: dy.getStartYear(),
        endYear: dy.getEndYear(),
        ganZhi: gz,
        ganWuXing: GAN_WUXING[g] || "木",
        zhiWuXing: ZHI_WUXING[z] || "水",
        shiShen: ev.ganSS,
        score: ev.score,
        trend,
        advice: `此运主行「${ev.ganSS}（${GAN_WUXING[g]}）/ ${ev.zhiSS}（${ZHI_WUXING[z]}）」。${ev.highlight}`,
      };
    });

  // 10-year LiuNian centered around current year
  const currentYear = new Date().getFullYear();
  const birthSolarYear = solar.getYear();
  const liuNian: LiuNianStep[] = [];
  for (let y = currentYear - 1; y <= currentYear + 8; y++) {
    const gzIdx = ((y - 4) % 60 + 60) % 60;
    const g = GAN[gzIdx % 10];
    const z = ZHI[gzIdx % 12];
    const gz = `${g}${z}`;
    const matchedDY = daYun.find((d) => y >= d.startYear && y <= d.endYear);
    const activeDaYunGZ = matchedDY?.ganZhi || pillars[1].ganZhi;
    const ev = evaluateCycle(gz, activeDaYunGZ);
    liuNian.push({
      year: y,
      age: Math.max(1, y - birthSolarYear + 1),
      ganZhi: gz,
      shiShen: ev.ganSS,
      zhiShiShen: ev.zhiSS,
      activeDaYun: matchedDY ? `${matchedDY.ganZhi}运` : "童限月柱",
      tags: ev.tags,
      score: ev.score,
      highlight: ev.highlight,
    });
  }

  // Determine 立春-adjusted year for MingGua
  const liChun = lunar.getJieQiTable()["立春"];
  let baziYearAdjusted = solar.getYear();
  if (liChun) {
    const birthTs = new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay(), safeHour, safeMinute).getTime();
    const lcTs = new Date(
      liChun.getYear(),
      liChun.getMonth() - 1,
      liChun.getDay(),
      liChun.getHour(),
      liChun.getMinute()
    ).getTime();
    if (birthTs < lcTs) {
      baziYearAdjusted = solar.getYear() - 1;
    }
  }

  const prevJie = lunar.getPrevJie(true);
  const nextJie = lunar.getNextJie(true);
  const jieQiSummary = `${prevJie.getName()}后 · ${nextJie.getName()}前`;

  const dayMasterTrait = DAY_MASTER_TRAITS[dayGan] || DAY_MASTER_TRAITS["甲"];

  const lifeSummary = {
    career: `日主${dayGan}${dayMasterWuXing}（${strength}），喜用神为「${xiYongShen.join("、")}」。事业宜向${lucky.dirs.join("或")}发展，行业可优先契合${xiYongShen[0]}属性领域（${getIndustryByWuXing(xiYongShen[0])}），以${strength === "身强" ? "制度管理与成果变现" : "专业深耕与贵人协同"}为突破口。`,
    wealth: `命局财星属「${wealthElement}」。${strength === "身强" ? "自身担财能力较强，逢财星与食伤旺运时善于把握大局收益；" : "宜先强根基与专业护城河，以正财稳健积累为主，切忌盲目高杠杆投机；"}流年见「${xiYongShen.join("、")}」之年多有财富进阶契机。`,
    relationship: `日支夫妻宫为「${pillars[2].zhi}」（属${pillars[2].zhiWuXing}，藏${pillars[2].cangGan.map((c) => c.shiShen).join("、")}）。感情中重精神契合与长期稳定，建议结合「月老姻缘」板块查看伴侣合婚与流年桃花时机。`,
    health: `五行之中「${missingElements.length > 0 ? missingElements.join("、") : (["木", "火", "土", "金", "水"] as WuXing[]).sort((a, b) => wuxingScores[a] - wuxingScores[b])[0]}」相对偏弱，日常作息宜注重${getHealthByWuXing(missingElements[0] || (["木", "火", "土", "金", "水"] as WuXing[]).sort((a, b) => wuxingScores[a] - wuxingScores[b])[0])}调养，辅以喜用色系舒缓气场。`,
  };

  const hourBranchIndex = Math.floor(((safeHour + 1) % 24) / 2);

  return {
    solarText: `${solar.getYear()}年${solar.getMonth()}月${solar.getDay()}日 ${String(safeHour).padStart(2, "0")}:${String(safeMinute).padStart(2, "0")}`,
    lunarText: `${lunar.getYearInGanZhi()}年 ${lunar.getMonthInChinese()}月${lunar.getDayInChinese()} ${ec.getTimeZhi()}时`,
    shengxiao: lunar.getYearShengXiaoByLiChun(),
    constellation: `${solar.getXingZuo()}座`,
    jieQiSummary,
    pillars,
    dayMaster: dayGan,
    dayMasterWuXing,
    dayMasterTrait,
    wuxingScores,
    wuxingPercentages,
    missingElements,
    strength,
    strengthScore,
    xiYongShen,
    jiShen,
    luckyColors: lucky.colors,
    luckyDirections: lucky.dirs,
    luckyNumbers: lucky.numbers,
    shenSha,
    startDaYunAge,
    isForwardDaYun,
    daYun,
    liuNian,
    lifeSummary,
    baziYearAdjusted,
    lunarYear: lunar.getYear(),
    lunarMonth: Math.abs(lunar.getMonth()),
    lunarDay: lunar.getDay(),
    isLeapMonth: lunar.getMonth() < 0,
    hourBranchIndex,
  };
}

function getIndustryByWuXing(wx: WuXing): string {
  switch (wx) {
    case "木": return "教育文化、生命健康、设计创意、农林环保、出版策划";
    case "火": return "人工智能、互联网科技、影视传媒、新能源、品牌营销";
    case "土": return "建筑地产、资产管理、供应链、咨询顾问、传统实业";
    case "金": return "金融投资、精密制造、法律合规、芯片硬件、企业治理";
    case "水": return "跨境贸易、物流航运、旅游服务、数据信息、流通商业";
  }
}

function getHealthByWuXing(wx: WuXing): string {
  switch (wx) {
    case "木": return "肝胆舒畅与眼目筋骨养护，避免熬夜郁结";
    case "火": return "心血循环与睡眠节律，适度有氧运动";
    case "土": return "脾胃消化与饮食规律，少食生冷过饱";
    case "金": return "呼吸系统与皮肤保湿，多亲近清新空气";
    case "水": return "肾水精气与腰膝保暖，保证饮水与休养";
  }
}
