import { Solar } from "lunar-javascript";
import type { BirthInput } from "./types.js";
import { resolveBirthCalendar } from "./calendar.js";
import { GAN, ZHI } from "./bazi.js";

// ==========================================
// 1. 紫微斗数引擎 (完整对标 Numerologist_skills/ziwei-doushu)
// ==========================================

const PALACE_NAMES = [
  "命宫", "兄弟", "夫妻", "子女", "财帛", "疾厄",
  "迁移", "交友", "官禄", "田宅", "福德", "父母",
] as const;

const PALACE_ROLE: Record<string, string> = {
  命宫: "先天格局、核心性格、人生主轴与自我驱动力",
  兄弟: "同辈手足、核心合作伙伴、私下流动资金与平级人脉",
  夫妻: "情感模式、伴侣气质、婚姻经营与深度合作关系",
  子女: "后代缘分、创意作品、下属团队与桃花享乐能量",
  财帛: "赚钱方式、理财观念、现金流结构与财务抗风险能力",
  疾厄: "身心体质、抗压耐受、潜意识情绪与健康关注重点",
  迁移: "外出发展、社会形象、异地机遇与贵人第一印象",
  交友: "社交圈层、客户资源、公众口碑与团队支持力度",
  官禄: "事业路径、专业特长、职场晋升与创业管理风格",
  田宅: "不动产缘分、家庭根基、居住环境与资产沉淀能力",
  福德: "精神世界、内在幸福感、审美嗜好与晚年福泽厚度",
  父母: "长辈庇荫、师长贵人、学历文书与权威规则关系",
};

const STEM_NUMBER: Record<string, number> = {
  甲: 1, 乙: 1, 丙: 2, 丁: 2, 戊: 3, 己: 3, 庚: 4, 辛: 4, 壬: 5, 癸: 5,
};

const BRANCH_NUMBER: Record<string, number> = {
  子: 1, 午: 1, 丑: 1, 未: 1,
  寅: 2, 申: 2, 卯: 2, 酉: 2,
  辰: 3, 戌: 3, 巳: 3, 亥: 3,
};

const JU_BY_REM: Record<number, { name: string; num: number }> = {
  1: { name: "木三局", num: 3 },
  2: { name: "金四局", num: 4 },
  3: { name: "水二局", num: 2 },
  4: { name: "火六局", num: 6 },
  5: { name: "土五局", num: 5 },
};

const YIN_STEM_BY_YEAR_STEM: Record<string, string> = {
  甲: "丙", 己: "丙", 乙: "戊", 庚: "戊",
  丙: "庚", 辛: "庚", 丁: "壬", 壬: "壬",
  戊: "甲", 癸: "甲",
};

const SIHUA_TABLE: Record<string, { lu: string; quan: string; ke: string; ji: string }> = {
  甲: { lu: "廉贞", quan: "破军", ke: "武曲", ji: "太阳" },
  乙: { lu: "天机", quan: "天梁", ke: "紫微", ji: "太阴" },
  丙: { lu: "天同", quan: "天机", ke: "文昌", ji: "廉贞" },
  丁: { lu: "太阴", quan: "天同", ke: "天机", ji: "巨门" },
  戊: { lu: "贪狼", quan: "太阴", ke: "右弼", ji: "天机" },
  己: { lu: "武曲", quan: "贪狼", ke: "天梁", ji: "文曲" },
  庚: { lu: "太阳", quan: "武曲", ke: "太阴", ji: "天同" },
  辛: { lu: "巨门", quan: "太阳", ke: "文曲", ji: "文昌" },
  壬: { lu: "天梁", quan: "紫微", ke: "左辅", ji: "武曲" },
  癸: { lu: "破军", quan: "巨门", ke: "太阴", ji: "贪狼" },
};

const KUI_YUE_TABLE: Record<string, [number, number]> = {
  // 地支索引: 子0 丑1 寅2 卯3 辰4 巳5 午6 未7 申8 酉9 戌10 亥11
  甲: [1, 7], 戊: [1, 7], 庚: [1, 7],
  乙: [0, 8], 己: [0, 8],
  丙: [11, 9], 丁: [11, 9],
  壬: [3, 5], 癸: [3, 5],
  辛: [6, 2],
};

const MAIN_STAR_DESC: Record<string, string> = {
  紫微: "北斗帝星，主尊贵统筹、格局宏阔，喜逢左右辅弼相扶。",
  天机: "智慧善变之星，思维敏锐、长于策划谋略，宜稳中求深。",
  太阳: "光明博爱之星，热情坦荡、利声望公职，主先付出后收获。",
  武曲: "刚毅财星，重执行与信用，利金融实业与专业技术积财。",
  天同: "福德温厚之星，性情平和、具艺术与生活情调，晚福深厚。",
  廉贞: "次桃花与官禄之星，重原则与效率，才艺出众且爱憎分明。",
  天府: "南斗令星与财库，稳重保守、擅长守成与资源整合。",
  太阴: "柔润富星，细腻温雅、重精神与田宅积蓄，女命尤显灵秀。",
  贪狼: "欲望才艺与第一桃花星，多才多艺、交际力强，喜化禄或火铃激发。",
  巨门: "暗曜与口才之星，洞察力强、善辩研究，宜靠专业口碑立身。",
  天相: "印星辅佐之才，公正体贴、重形象与协调，乃最佳幕僚与管理者。",
  天梁: "荫星寿星，正直慈悲、逢凶化吉，利教育、医养、咨询与顾问。",
  七杀: "将星肃杀，魄力非凡、独立开创，一生多重要转折与突破。",
  破军: "耗星先锋，破旧立新、敢为天下先，变动中蕴藏大机遇。",
};

export interface ZiweiPalace {
  branchIndex: number; // 0=子..11=亥
  branch: string;
  stem: string;
  name: string;
  role: string;
  isBodyPalace: boolean;
  mainStars: string[];
  auspiciousStars: string[]; // 六吉 + 禄存 + 天马
  shaStars: string[]; // 六煞
  sihuaTags: { star: string; tag: "禄" | "权" | "科" | "忌" }[];
  reading: string;
}

export interface ZiweiResult {
  wuXingJu: string;
  juNumber: number;
  mingPalaceBranch: string;
  shenPalaceBranch: string;
  mingMaster: string;
  shenMaster: string;
  yearStem: string;
  lateZiRollover: boolean;
  leapMonthNote?: string;
  sihua: { lu: string; quan: string; ke: string; ji: string };
  palaces: ZiweiPalace[]; // indexed by branchIndex 0..11
  mingStars: string[];
  patterns: { name: string; desc: string }[];
  summary: string;
}

function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

function getZiweiPos(lunarDay: number, ju: number): number {
  const quotient = Math.ceil(lunarDay / ju);
  const shortfall = quotient * ju - lunarDay;
  const base = mod12(2 + quotient - 1); // 寅=2
  if (shortfall === 0) return base;
  return shortfall % 2 === 1 ? mod12(base - shortfall) : mod12(base + shortfall);
}

export function calculateZiwei(input: BirthInput): ZiweiResult {
  const safeHour = Math.min(23, Math.max(0, Math.floor(input.hour ?? 10)));
  const resolved = resolveBirthCalendar(input);

  // calculation.md 口径：晚子时(23:00-23:59)按次日子时计农历日
  let lateZiRollover = false;
  let chartSolar = resolved.solar;
  if (safeHour === 23) {
    lateZiRollover = true;
    const nextDt = new Date(resolved.solarDate.getTime() + 24 * 60 * 60 * 1000);
    chartSolar = Solar.fromYmdHms(nextDt.getFullYear(), nextDt.getMonth() + 1, nextDt.getDate(), 0, 0, 0);
  }
  const lunar = chartSolar.getLunar();

  const rawLunarMonth = Math.abs(lunar.getMonth());
  const isLeap = lunar.getMonth() < 0;
  const lunarDay = Math.min(30, Math.max(1, lunar.getDay()));

  // 闰月十五日分界规则 (ziwei_cli.py split_15 默认口径)
  let chartMonth = rawLunarMonth;
  let leapMonthNote: string | undefined;
  if (isLeap) {
    if (lunarDay > 15) {
      chartMonth = (rawLunarMonth % 12) + 1;
      leapMonthNote = `闰${rawLunarMonth}月${lunarDay}日（过十五），依古法按下月（${chartMonth}月）安命宫`;
    } else {
      leapMonthNote = `闰${rawLunarMonth}月${lunarDay}日（十五及以前），依古法按本月（${chartMonth}月）安命宫`;
    }
  }

  const hourBranch = Math.floor(((safeHour + 1) % 24) / 2); // 0=子..11=亥
  const yearStem = lunar.getYearGan();
  const yearBranch = lunar.getYearZhi();
  const yearBranchIdx = ZHI.indexOf(yearBranch as (typeof ZHI)[number]);

  // 1. 安命宫与身宫
  const mingIdx = mod12(2 + (chartMonth - 1) - hourBranch);
  const shenIdx = mod12(2 + (chartMonth - 1) + hourBranch);

  // 2. 五虎遁起十二宫天干
  const yinStem = YIN_STEM_BY_YEAR_STEM[yearStem] || "丙";
  const yinStemIdx = GAN.indexOf(yinStem as (typeof GAN)[number]);
  const palaceStems: string[] = [];
  for (let b = 0; b < 12; b++) {
    palaceStems[b] = GAN[(yinStemIdx + mod12(b - 2)) % 10];
  }

  // 3. 定五行局
  const mingStem = palaceStems[mingIdx];
  const mingBranch = ZHI[mingIdx];
  let sumNum = (STEM_NUMBER[mingStem] || 1) + (BRANCH_NUMBER[mingBranch] || 1);
  while (sumNum > 5) sumNum -= 5;
  const juInfo = JU_BY_REM[sumNum] || { name: "水二局", num: 2 };

  // 4. 安十四主星
  const ziweiIdx = getZiweiPos(lunarDay, juInfo.num);
  const tianfuIdx = mod12(4 - ziweiIdx);

  const mainByBranch: string[][] = Array.from({ length: 12 }, () => []);
  const goodByBranch: string[][] = Array.from({ length: 12 }, () => []);
  const shaByBranch: string[][] = Array.from({ length: 12 }, () => []);

  const zwGroup: [string, number][] = [
    ["紫微", 0], ["天机", -1], ["太阳", -3], ["武曲", -4], ["天同", -5], ["廉贞", -8],
  ];
  zwGroup.forEach(([star, off]) => mainByBranch[mod12(ziweiIdx + off)].push(star));

  const tfGroup: [string, number][] = [
    ["天府", 0], ["太阴", 1], ["贪狼", 2], ["巨门", 3],
    ["天相", 4], ["天梁", 5], ["七杀", 6], ["破军", 10],
  ];
  tfGroup.forEach(([star, off]) => mainByBranch[mod12(tianfuIdx + off)].push(star));

  // 5. 安十四甲级辅煞星 (左辅右弼、文昌文曲、天魁天钺、禄存天马 + 擎羊陀罗、火星铃星、地空地劫)
  goodByBranch[mod12(4 + (chartMonth - 1))].push("左辅");
  goodByBranch[mod12(10 - (chartMonth - 1))].push("右弼");
  goodByBranch[mod12(10 - hourBranch)].push("文昌");
  goodByBranch[mod12(4 + hourBranch)].push("文曲");

  const kuiYue = KUI_YUE_TABLE[yearStem];
  if (kuiYue) {
    goodByBranch[kuiYue[0]].push("天魁");
    goodByBranch[kuiYue[1]].push("天钺");
  }

  const lucunMap: Record<string, number> = {
    甲: 2, 乙: 3, 丙: 5, 丁: 6, 戊: 5, 己: 6, 庚: 8, 辛: 9, 壬: 11, 癸: 0,
  };
  const lucunIdx = lucunMap[yearStem];
  if (lucunIdx !== undefined) {
    goodByBranch[lucunIdx].push("禄存");
    shaByBranch[mod12(lucunIdx + 1)].push("擎羊");
    shaByBranch[mod12(lucunIdx - 1)].push("陀罗");
  }

  // 火星、铃星、天马按年支三合局
  const yz = yearBranch;
  let huoStart = 2; // 寅午戌起丑(1), 申子辰起寅(2), 巳酉丑起卯(3), 亥卯未起酉(9)
  let lingStart = 10; // 寅午戌起卯(3), 其他起戌(10)
  let tianmaPos = 2;
  if ("寅午戌".includes(yz)) { huoStart = 1; lingStart = 3; tianmaPos = 8; }
  else if ("申子辰".includes(yz)) { huoStart = 2; lingStart = 10; tianmaPos = 2; }
  else if ("巳酉丑".includes(yz)) { huoStart = 3; lingStart = 10; tianmaPos = 11; }
  else { huoStart = 9; lingStart = 10; tianmaPos = 5; }

  goodByBranch[tianmaPos].push("天马");
  shaByBranch[mod12(huoStart + hourBranch)].push("火星");
  shaByBranch[mod12(lingStart + hourBranch)].push("铃星");
  shaByBranch[mod12(11 - hourBranch)].push("地空");
  shaByBranch[mod12(11 + hourBranch)].push("地劫");

  // 6. 四化
  const sihua = SIHUA_TABLE[yearStem] || SIHUA_TABLE["甲"];

  const palaces: ZiweiPalace[] = Array.from({ length: 12 }, (_, b) => {
    const pOrder = mod12(mingIdx - b);
    const pName = PALACE_NAMES[pOrder];
    const allStars = [...mainByBranch[b], ...goodByBranch[b], ...shaByBranch[b]];
    const sihuaTags: ZiweiPalace["sihuaTags"] = [];
    if (allStars.includes(sihua.lu)) sihuaTags.push({ star: sihua.lu, tag: "禄" });
    if (allStars.includes(sihua.quan)) sihuaTags.push({ star: sihua.quan, tag: "权" });
    if (allStars.includes(sihua.ke)) sihuaTags.push({ star: sihua.ke, tag: "科" });
    if (allStars.includes(sihua.ji)) sihuaTags.push({ star: sihua.ji, tag: "忌" });

    // Build specific palace reading
    const oppMain = mainByBranch[mod12(b + 6)];
    const effectiveMain = mainByBranch[b].length > 0 ? mainByBranch[b] : oppMain;
    const starText = effectiveMain.map((s) => `${s}（${MAIN_STAR_DESC[s]}）`).join(" ");
    const borrowedNote = mainByBranch[b].length === 0 ? "本宫无主星，借对宫星曜发挥能量。" : "";
    const goodNote = goodByBranch[b].length > 0 ? `得吉星「${goodByBranch[b].join("、")}」护持，顺势可借贵人与专业提速。` : "";
    const shaNote = shaByBranch[b].length > 0 ? `同见「${shaByBranch[b].join("、")}」，主此处具挑战或波动张力，宜以规划与定力化解锋芒。` : "";
    const sihuaNote = sihuaTags.length > 0
      ? `生年四化落宫：${sihuaTags.map((t) => `${t.star}化${t.tag}`).join("、")}，此宫乃一生重点能量聚焦区。`
      : "";

    return {
      branchIndex: b,
      branch: ZHI[b],
      stem: palaceStems[b],
      name: pName,
      role: PALACE_ROLE[pName] || "",
      isBodyPalace: b === shenIdx,
      mainStars: mainByBranch[b],
      auspiciousStars: goodByBranch[b],
      shaStars: shaByBranch[b],
      sihuaTags,
      reading: `${borrowedNote}${starText} ${goodNote}${shaNote}${sihuaNote}`.trim(),
    };
  });

  const mingMasterByBranch = ["贪狼", "巨门", "禄存", "文曲", "廉贞", "武曲", "破军", "武曲", "廉贞", "文曲", "禄存", "巨门"];
  const shenMasterByYearBranch = ["火星", "天相", "天梁", "天同", "文昌", "天机", "火星", "天相", "天梁", "天同", "文昌", "天机"];
  const mingMaster = mingMasterByBranch[mingIdx];
  const shenMaster = shenMasterByYearBranch[Math.max(0, yearBranchIdx)];

  const mingPalace = palaces[mingIdx];
  const sanfang = [mingIdx, mod12(mingIdx + 4), mod12(mingIdx + 8), mod12(mingIdx + 6)];
  const sanfangStars = new Set(sanfang.flatMap((i) => [...palaces[i].mainStars, ...palaces[i].auspiciousStars]));
  const patterns: { name: string; desc: string }[] = [];

  if (mingPalace.mainStars.includes("紫微") && mingPalace.mainStars.includes("天府")) {
    patterns.push({ name: "紫府同宫格", desc: "帝星与财库同守命宫，气度雍容、一生衣食丰厚，利掌大局与长远事业。" });
  }
  if (["七杀", "破军", "贪狼"].some((s) => mingPalace.mainStars.includes(s))) {
    patterns.push({ name: "杀破狼格局", desc: "动中取胜、开拓进取之局，适合在变化与创新领域建立个人版图。" });
  }
  if (["天机", "太阴", "天同", "天梁"].filter((s) => sanfangStars.has(s)).length >= 3) {
    patterns.push({ name: "机月同梁格", desc: "善谋略、重制度与专业底蕴，利企业核心管理、科研、咨询与文教领域。" });
  }
  if (sanfangStars.has("紫微") && (sanfangStars.has("左辅") || sanfangStars.has("右弼"))) {
    patterns.push({ name: "君臣庆会格", desc: "紫微得辅弼相助，主贵人运旺、团队协作力强，易得同侪支持成事。" });
  }
  if (sanfangStars.has("天府") && sanfangStars.has("天相")) {
    patterns.push({ name: "府相朝垣格", desc: "财库印星照拂三方，主一生人脉稳固、衣禄顺遂、逢难多有转圜。" });
  }
  if (sanfangStars.has("禄存") && sanfangStars.has("天马")) {
    patterns.push({ name: "禄马交驰格", desc: "禄存会天马，动中生财之吉格，利跨城发展、外贸、商业流通与远方机遇。" });
  }
  if (mingPalace.mainStars.length === 0) {
    const opp = palaces[mod12(mingIdx + 6)];
    patterns.push({
      name: "命无正曜 · 借对宫星",
      desc: `命宫清虚无主星，借迁移宫「${opp.mainStars.join("、") || "星曜"}」之气，适应力极强、可塑性高，易在外地或跨界发展出彩。`,
    });
  }
  if (patterns.length === 0) {
    patterns.push({
      name: "众星拱照 · 稳健修成",
      desc: "命盘星曜分布均衡，三方四正各司其职，贵在结合四化禄权科方位顺势深耕。",
    });
  }

  return {
    wuXingJu: juInfo.name,
    juNumber: juInfo.num,
    mingPalaceBranch: ZHI[mingIdx],
    shenPalaceBranch: ZHI[shenIdx],
    mingMaster,
    shenMaster,
    yearStem,
    lateZiRollover,
    leapMonthNote,
    sihua,
    palaces,
    mingStars: mingPalace.mainStars,
    patterns,
    summary: `命坐${mingStem}${mingBranch}宫，身宫落${ZHI[shenIdx]}宫，为「${juInfo.name}」。生年四化为「${sihua.lu}化禄、${sihua.quan}化权、${sihua.ke}化科、${sihua.ji}化忌」。点击任意宫位可查看该宫主辅星与四化详解。`,
  };
}

// ==========================================
// 2. 奇门遁甲引擎 (整合 Numerologist_skills/qimen-dunjia)
// ==========================================

const YANG_TERMS = new Set([
  "冬至", "小寒", "大寒", "立春", "雨水", "惊蛰",
  "春分", "清明", "谷雨", "立夏", "小满", "芒种",
]);

const JU_TABLE: Record<string, [number, number, number]> = {
  冬至: [1, 7, 4], 小寒: [2, 8, 5], 大寒: [3, 9, 6],
  立春: [8, 5, 2], 雨水: [9, 6, 3], 惊蛰: [1, 7, 4],
  春分: [3, 9, 6], 清明: [4, 1, 7], 谷雨: [5, 2, 8],
  立夏: [4, 1, 7], 小满: [5, 2, 8], 芒种: [6, 3, 9],
  夏至: [9, 3, 6], 小暑: [8, 2, 5], 大暑: [7, 1, 4],
  立秋: [2, 5, 8], 处暑: [1, 4, 7], 白露: [9, 3, 6],
  秋分: [7, 1, 4], 寒露: [6, 9, 3], 霜降: [5, 8, 2],
  立冬: [6, 9, 3], 小雪: [5, 8, 2], 大雪: [4, 7, 1],
};

const QIYI_SEQ = ["戊", "己", "庚", "辛", "壬", "癸", "丁", "丙", "乙"];
const RING_PALACES = [1, 8, 3, 4, 9, 2, 7, 6];
const BASE_STARS: Record<number, string> = {
  1: "天蓬", 8: "天任", 3: "天冲", 4: "天辅", 9: "天英", 2: "天芮", 7: "天柱", 6: "天心", 5: "天禽",
};
const BASE_GATES: Record<number, string> = {
  1: "休门", 8: "生门", 3: "伤门", 4: "杜门", 9: "景门", 2: "死门", 7: "惊门", 6: "开门",
};
const EIGHT_SPIRITS = ["值符", "腾蛇", "太阴", "六合", "白虎", "玄武", "九地", "九天"];

const GATE_DESC: Record<string, string> = {
  开门: "大吉之门，利求职创业、开业签约、公开开拓与拜会贵人",
  休门: "吉门，利休养生息、人际调和、求见长辈与稳健筹谋",
  生门: "生财吉门，利经营求财、置业投资、谈判变现与身心康复",
  伤门: "竞争之门，利主动竞标、体育竞技与催收，日常忌情绪冲突",
  杜门: "隐匿之门，利技术研发、保密蓄力与静心钻研，不宜高调张扬",
  景门: "文书传媒之门，利方案汇报、营销曝光、考试与远景策划",
  死门: "滞止之门，宜断舍离、复盘止损与清查隐患，忌强行推进新局",
  惊门: "口舌变动之门，利演讲辩论与风险预警，签约务必细审条款",
  中宫: "太极中枢，寄坤二宫共参全局动态",
};

const KEYING_SPECIAL: Record<string, { name: string; nature: "吉格" | "凶格"; desc: string }> = {
  "戊+丙": { name: "青龙返首", nature: "吉格", desc: "百事顺遂之大吉格，利主动推进、求财签约与重要决断" },
  "丙+戊": { name: "飞鸟跌穴", nature: "吉格", desc: "顺势成事大吉格，机缘主动靠近，事半功倍" },
  "乙+丙": { name: "奇仪顺遂", nature: "吉格", desc: "贵人温和相助，利迁升合作与和合事宜" },
  "丁+丙": { name: "星随月转", nature: "吉格", desc: "贵人越级提携，文书与声望皆见佳音" },
  "乙+辛": { name: "青龙逃走", nature: "凶格", desc: "主财物散失或计划落空，宜收敛守稳、谨防仓促合作" },
  "辛+乙": { name: "白虎猖狂", nature: "凶格", desc: "主强压与突发阻力，宜以柔克刚、避开正面硬碰" },
  "癸+丁": { name: "腾蛇夭矫", nature: "凶格", desc: "主文书反复或情绪焦虑，签约沟通须反复核实" },
  "丁+癸": { name: "朱雀投江", nature: "凶格", desc: "主信息受阻、口舌误解，重要消息宜当面确认" },
  "庚+丙": { name: "太白入荧", nature: "凶格", desc: "主外部竞争逼近，须强化风控与核心壁垒" },
  "丙+庚": { name: "荧入太白", nature: "吉格", desc: "主阻力退散、敌退我进，利化解僵局" },
  "戊+戊": { name: "伏吟蓄势", nature: "凶格", desc: "同干伏吟，进度偏缓，宜静守待时、不宜冒进" },
  "庚+庚": { name: "太白同宫", nature: "凶格", desc: "竞争胶着、阻隔较重，宜换位破局" },
};

const PALACE_META: Record<number, { gua: string; dir: string; element: string }> = {
  1: { gua: "坎一宫", dir: "正北", element: "水" },
  2: { gua: "坤二宫", dir: "西南", element: "土" },
  3: { gua: "震三宫", dir: "正东", element: "木" },
  4: { gua: "巽四宫", dir: "东南", element: "木" },
  5: { gua: "中五宫", dir: "中宫", element: "土" },
  6: { gua: "乾六宫", dir: "西北", element: "金" },
  7: { gua: "兑七宫", dir: "正西", element: "金" },
  8: { gua: "艮八宫", dir: "东北", element: "土" },
  9: { gua: "离九宫", dir: "正南", element: "火" },
};

const XUN_LEAD_STEM: Record<number, { xun: string; stem: string }> = {
  0: { xun: "甲子", stem: "戊" },
  1: { xun: "甲戌", stem: "己" },
  2: { xun: "甲申", stem: "庚" },
  3: { xun: "甲午", stem: "辛" },
  4: { xun: "甲辰", stem: "壬" },
  5: { xun: "甲寅", stem: "癸" },
};

export interface QimenPalace {
  palaceNum: number;
  gua: string;
  dir: string;
  element: string;
  earthStem: string;
  heavenStem: string;
  star: string;
  gate: string;
  spirit: string;
  isAuspicious: boolean;
  patternTag?: string;
  note: string;
  detail: string;
}

export interface QimenResult {
  datetimeText: string;
  fourPillars: string;
  jieQi: string;
  dunType: "阳遁" | "阴遁";
  yuan: "上元" | "中元" | "下元";
  juNumber: number;
  xunShou: string;
  zhiFuStar: string;
  zhiShiGate: string;
  palaces: Record<number, QimenPalace>; // 1..9
  bestDirections: string[];
  patterns: string[];
  guidance: string;
}

export function calculateQimen(dateObj?: Date): QimenResult {
  const now = dateObj || new Date();
  const solar = Solar.fromYmdHms(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
    now.getHours(),
    now.getMinutes(),
    0
  );
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();
  ec.setSect(2);

  const prevJieQi = lunar.getPrevJieQi(true);
  const jqName = prevJieQi ? prevJieQi.getName() : "立春";
  const dunType: "阳遁" | "阴遁" = YANG_TERMS.has(jqName) ? "阳遁" : "阴遁";

  const dayGanIdx = GAN.indexOf(ec.getDayGan() as (typeof GAN)[number]);
  const dayZhiIdx = ZHI.indexOf(ec.getDayZhi() as (typeof ZHI)[number]);
  let dayJiazi = 0;
  for (let i = 0; i < 60; i++) {
    if (i % 10 === dayGanIdx && i % 12 === dayZhiIdx) {
      dayJiazi = i;
      break;
    }
  }
  const yuanIdx = Math.floor((dayJiazi % 15) / 5);
  const yuan: "上元" | "中元" | "下元" = yuanIdx === 0 ? "上元" : yuanIdx === 1 ? "中元" : "下元";
  const juTuple = JU_TABLE[jqName] || [1, 7, 4];
  const juNumber = juTuple[yuanIdx];

  const earthPlate: Record<number, string> = {};
  for (let i = 0; i < 9; i++) {
    const p =
      dunType === "阳遁"
        ? ((juNumber - 1 + i) % 9) + 1
        : ((((juNumber - 1 - i) % 9) + 9) % 9) + 1;
    earthPlate[p] = QIYI_SEQ[i];
  }

  const timeGan = ec.getTimeGan();
  const timeZhi = ec.getTimeZhi();
  const tGanIdx = GAN.indexOf(timeGan as (typeof GAN)[number]);
  const tZhiIdx = ZHI.indexOf(timeZhi as (typeof ZHI)[number]);
  let timeJiazi = 0;
  for (let i = 0; i < 60; i++) {
    if (i % 10 === tGanIdx && i % 12 === tZhiIdx) {
      timeJiazi = i;
      break;
    }
  }
  const xunIndex = Math.floor(timeJiazi / 10);
  const xunInfo = XUN_LEAD_STEM[xunIndex] || XUN_LEAD_STEM[0];
  const stepsFromXun = timeJiazi % 10;

  let xunPalace = 1;
  for (let p = 1; p <= 9; p++) {
    if (earthPlate[p] === xunInfo.stem) {
      xunPalace = p;
      break;
    }
  }
  const zhiFuBasePalace = xunPalace === 5 ? 2 : xunPalace;
  const zhiFuStar = BASE_STARS[xunPalace];
  const zhiShiGate = BASE_GATES[zhiFuBasePalace];

  const effectiveTimeStem = timeGan === "甲" ? xunInfo.stem : timeGan;
  let targetPalace = zhiFuBasePalace;
  for (let p = 1; p <= 9; p++) {
    if (earthPlate[p] === effectiveTimeStem) {
      targetPalace = p === 5 ? 2 : p;
      break;
    }
  }

  const fromRingIdx = RING_PALACES.indexOf(zhiFuBasePalace);
  const toRingIdx = RING_PALACES.indexOf(targetPalace);
  const starShift = ((toRingIdx - fromRingIdx) % 8 + 8) % 8;

  const heavenStarPlate: Record<number, string> = { 5: "天禽" };
  const heavenStemPlate: Record<number, string> = { 5: earthPlate[5] };
  for (let i = 0; i < 8; i++) {
    const srcPal = RING_PALACES[i];
    const dstPal = RING_PALACES[(i + starShift) % 8];
    heavenStarPlate[dstPal] = BASE_STARS[srcPal];
    heavenStemPlate[dstPal] = earthPlate[srcPal];
  }

  let zhiShiTarget =
    dunType === "阳遁"
      ? ((xunPalace - 1 + stepsFromXun) % 9) + 1
      : ((((xunPalace - 1 - stepsFromXun) % 9) + 9) % 9) + 1;
  if (zhiShiTarget === 5) zhiShiTarget = 2;
  const gateFromRing = RING_PALACES.indexOf(zhiFuBasePalace);
  const gateToRing = RING_PALACES.indexOf(zhiShiTarget);
  const gateShift = ((gateToRing - gateFromRing) % 8 + 8) % 8;

  const gatePlate: Record<number, string> = { 5: "中宫" };
  for (let i = 0; i < 8; i++) {
    const srcPal = RING_PALACES[i];
    const dstPal = RING_PALACES[(i + gateShift) % 8];
    gatePlate[dstPal] = BASE_GATES[srcPal];
  }

  const spiritPlate: Record<number, string> = { 5: "中五" };
  for (let i = 0; i < 8; i++) {
    const dstIdx = dunType === "阳遁" ? (toRingIdx + i) % 8 : ((toRingIdx - i) % 8 + 8) % 8;
    spiritPlate[RING_PALACES[dstIdx]] = EIGHT_SPIRITS[i];
  }

  const goodGates = new Set(["开门", "休门", "生门"]);
  const sanQi = new Set(["乙", "丙", "丁"]);
  const goodSpirits = new Set(["值符", "太阴", "六合", "九地", "九天"]);

  const palaces: Record<number, QimenPalace> = {};
  const patterns: string[] = [];
  const bestDirections: string[] = [];

  if (starShift === 0) patterns.push("九星伏吟局（主节奏偏缓、宜静守修整，不宜盲目躁进）");
  if (starShift === 4) patterns.push("九星反吟局（主局势翻转迅速，利快刀斩乱麻或反向破局）");

  for (let p = 1; p <= 9; p++) {
    const hStem = heavenStemPlate[p];
    const eStem = earthPlate[p];
    const gate = gatePlate[p];
    const star = heavenStarPlate[p];
    const spirit = spiritPlate[p];
    const key = `${hStem}+${eStem}`;
    const special = KEYING_SPECIAL[key];

    // Check 天遁/地遁/人遁
    let dunTag: string | undefined = special?.name;
    if (!dunTag && hStem === "丙" && eStem === "丁" && gate === "生门") dunTag = "天遁吉格";
    if (!dunTag && hStem === "乙" && eStem === "己" && gate === "开门") dunTag = "地遁吉格";
    if (!dunTag && hStem === "丁" && gate === "休门" && spirit === "太阴") dunTag = "人遁吉格";

    const isGood =
      p !== 5 &&
      ((goodGates.has(gate) && (sanQi.has(hStem) || goodSpirits.has(spirit))) ||
        special?.nature === "吉格" ||
        !!(dunTag && dunTag.includes("遁")));

    let note = GATE_DESC[gate] || `${star}临${gate}`;
    if (special) {
      note = `${special.name}：${special.desc}`;
      patterns.push(`${PALACE_META[p].gua}（${PALACE_META[p].dir}）现「${special.name}」（${key}）`);
    } else if (dunTag) {
      note = `${dunTag}：三奇吉门合局，利隐秘筹划与大举进取`;
      patterns.push(`${PALACE_META[p].gua}（${PALACE_META[p].dir}）得「${dunTag}」`);
    } else if (goodGates.has(gate) && sanQi.has(hStem)) {
      dunTag = `${hStem}奇得${gate}`;
      note = `三奇配吉门，${GATE_DESC[gate]}`;
      patterns.push(`${PALACE_META[p].gua}（${PALACE_META[p].dir}）得「${hStem}奇+${gate}」吉象`);
    }

    if (isGood) {
      bestDirections.push(`${PALACE_META[p].dir}（${PALACE_META[p].gua} · ${gate}）`);
    }

    const detail =
      p === 5
        ? "中五宫为太极中枢，实际用事寄于坤二宫（西南方）合并论断。"
        : `【${PALACE_META[p].gua} · ${PALACE_META[p].dir}】天盘「${star}+${hStem}」临地盘「${eStem}」，人盘「${gate}」，神盘「${spirit}」。${note}。`;

    palaces[p] = {
      palaceNum: p,
      gua: PALACE_META[p].gua,
      dir: PALACE_META[p].dir,
      element: PALACE_META[p].element,
      earthStem: eStem,
      heavenStem: hStem,
      star,
      gate,
      spirit,
      isAuspicious: isGood,
      patternTag: dunTag,
      note,
      detail,
    };
  }

  if (patterns.length === 0) {
    patterns.push(`当前为「${dunType}${juNumber}局」，值符「${zhiFuStar}」落${PALACE_META[targetPalace].gua}，宜优先借三吉门（开、休、生）方位筹谋行事。`);
  }

  return {
    datetimeText: `${solar.getYear()}年${solar.getMonth()}月${solar.getDay()}日 ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
    fourPillars: `${ec.getYear()} ${ec.getMonth()} ${ec.getDay()} ${ec.getTime()}`,
    jieQi: jqName,
    dunType,
    yuan,
    juNumber,
    xunShou: `${xunInfo.xun}（${xunInfo.stem}）`,
    zhiFuStar,
    zhiShiGate,
    palaces,
    bestDirections: bestDirections.length > 0 ? bestDirections : [`${PALACE_META[targetPalace].dir}（值符所临）`],
    patterns,
    guidance: `值符「${zhiFuStar}」领衔天盘，值使「${zhiShiGate}」执掌人盘。近期重要会谈、出行或筹划宜优先取「${bestDirections[0] || PALACE_META[targetPalace].dir}」方位，点击九宫格可逐宫查看十干克应详解。`,
  };
}

export function calculateQimenFromBirth(input: BirthInput): QimenResult {
  const { solarDate } = resolveBirthCalendar(input);
  return calculateQimen(solarDate);
}
