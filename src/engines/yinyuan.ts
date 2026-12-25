import yuelaoSticksData from "../data/yuelao-sticks.json" with { type: "json" };
import { calculateBazi, GAN_WUXING, ZHI, type BaziResult, type WuXing } from "./bazi.js";
import type { BirthInput } from "./types.js";

export interface YuelaoStick {
  id: number;
  title: string;
  level: string;
  poem: string[];
  summary: string;
  loveReading: string;
}

export const YUELAO_STICKS: YuelaoStick[] = yuelaoSticksData as YuelaoStick[];

const GAN_WUHE: [string, string, string][] = [
  ["甲", "己", "中正之合（默契相守，重承诺与家庭责任）"],
  ["乙", "庚", "仁义之合（刚柔并济，彼此欣赏互补）"],
  ["丙", "辛", "威制之合（吸引力强，温润热情交融）"],
  ["丁", "壬", "淫匿之合（情意绵长，直觉与灵魂共鸣）"],
  ["戊", "癸", "无情化火（务实与灵动结合，烟火气中生情）"],
];

const ZHI_LIUHE: [string, string][] = [
  ["子", "丑"], ["寅", "亥"], ["卯", "戌"], ["辰", "酉"], ["巳", "申"], ["午", "未"],
];

const ZHI_SANHE: string[] = ["申子辰", "寅午戌", "巳酉丑", "亥卯未"];
const ZHI_CHONG: [string, string][] = [
  ["子", "午"], ["丑", "未"], ["寅", "申"], ["卯", "酉"], ["辰", "戌"], ["巳", "亥"],
];
const ZHI_HAI: [string, string][] = [
  ["子", "未"], ["丑", "午"], ["寅", "巳"], ["卯", "辰"], ["申", "亥"], ["酉", "戌"],
];

const TAOHUA_DIR: Record<string, { zhi: string; dir: string; item: string }> = {
  申: { zhi: "酉", dir: "正西", item: "白水晶或简约素雅鲜花" },
  子: { zhi: "酉", dir: "正西", item: "白水晶或简约素雅鲜花" },
  辰: { zhi: "酉", dir: "正西", item: "白水晶或简约素雅鲜花" },
  寅: { zhi: "卯", dir: "正东", item: "粉红鲜花或常青绿植" },
  午: { zhi: "卯", dir: "正东", item: "粉红鲜花或常青绿植" },
  戌: { zhi: "卯", dir: "正东", item: "粉红鲜花或常青绿植" },
  巳: { zhi: "午", dir: "正南", item: "暖色柔光灯或红粉花束" },
  酉: { zhi: "午", dir: "正南", item: "暖色柔光灯或红粉花束" },
  丑: { zhi: "午", dir: "正南", item: "暖色柔光灯或红粉花束" },
  亥: { zhi: "子", dir: "正北", item: "清水插花或月光石饰品" },
  卯: { zhi: "子", dir: "正北", item: "清水插花或月光石饰品" },
  未: { zhi: "子", dir: "正北", item: "清水插花或月光石饰品" },
};

export interface PersonalLoveProfile {
  taohuaZhi: string;
  taohuaDir: string;
  taohuaTip: string;
  hongluanZhi: string;
  tianxiZhi: string;
  marriagePalaceZhi: string;
  spouseStarSummary: string;
  spouseTraits: string;
  peakLoveYears: { year: number; reason: string }[];
  loveAdvice: string;
}

export function analyzePersonalLove(bazi: BaziResult, gender: "male" | "female" = "male"): PersonalLoveProfile {
  const yearZhi = bazi.pillars[0].zhi;
  const dayZhi = bazi.pillars[2].zhi;
  const taohua = TAOHUA_DIR[dayZhi] || TAOHUA_DIR[yearZhi] || { zhi: "卯", dir: "正东", item: "鲜花绿植" };

  const yIdx = ZHI.indexOf(yearZhi as (typeof ZHI)[number]);
  const hongluanZhi = ZHI[(3 - yIdx + 12) % 12];
  const tianxiZhi = ZHI[(9 - yIdx + 12) % 12];

  // 男看财星（正财/偏财），女看官杀（正官/七杀）
  const targetTenGods = gender === "male" ? ["正财", "偏财"] : ["正官", "七杀"];
  const allTenGods = [
    bazi.pillars[0].shiShen,
    bazi.pillars[1].shiShen,
    bazi.pillars[3].shiShen,
    ...bazi.pillars.flatMap((p) => p.cangGan.map((c) => c.shiShen)),
  ];
  const spouseStarCount = allTenGods.filter((s) => targetTenGods.includes(s)).length;
  const dayMainTenGod = bazi.pillars[2].cangGan[0]?.shiShen || "比肩";

  const spouseStarSummary =
    spouseStarCount === 0
      ? `原局${gender === "male" ? "财星" : "官杀"}未显，属「慢热深情型」，正缘多借大运流年引动夫妻宫而来，晚婚或经由深度了解步入感情更稳固。`
      : spouseStarCount <= 2
      ? `原局${gender === "male" ? "财星" : "官杀"}清纯得位（共见 ${spouseStarCount} 处），夫妻宫本气为「${dayMainTenGod}」，感情专一务实，易建立长期稳定的伴侣关系。`
      : `原局${gender === "male" ? "财星" : "官杀"}较旺（共见 ${spouseStarCount} 处），异性缘分与情感机会丰富，重在明确择偶标准、避免烂桃花消耗。`;

  const spouseMap: Record<string, string> = {
    子: "聪慧灵动、气质清雅，重视精神沟通与个人空间",
    午: "阳光热情、外向果断，注重生活仪式感与真挚表达",
    卯: "温和细腻、审美出众，善解人意且富有人情味",
    酉: "精致讲究、原则分明，品味上佳且重视边界感",
    寅: "积极上进、有担当魄力，喜共同成长与拓展视野",
    申: "思维敏捷、幽默健谈，善于应变并能带来新鲜活力",
    巳: "沉着睿智、洞察力深，外冷内热而重长远承诺",
    亥: "宽厚温和、富有同理心，重视家庭温暖与松弛感",
    辰: "大气稳重、有规划力，重视现实安全感与家族和睦",
    戌: "忠诚守信、原则坚定，感情专一且具守护精神",
    丑: "踏实勤恳、细致体贴，润物细无声的长期伴侣型",
    未: "温润包容、重情重义，善于照顾伴侣情绪与生活细节",
  };

  const baseYear = new Date().getFullYear();
  const peakLoveYears: { year: number; reason: string }[] = [];
  for (let y = baseYear; y <= baseYear + 9; y++) {
    const z = ZHI[((y - 4) % 12 + 12) % 12];
    const reasons: string[] = [];
    if (z === hongluanZhi) reasons.push("红鸾星动");
    if (z === tianxiZhi) reasons.push("天喜临门");
    if (z === taohua.zhi) reasons.push("桃花流年");
    if (ZHI_LIUHE.some(([a, b]) => (a === dayZhi && b === z) || (b === dayZhi && a === z))) {
      reasons.push("合夫妻宫");
    }
    if (reasons.length > 0) {
      peakLoveYears.push({ year: y, reason: reasons.join("·") });
    }
  }

  return {
    taohuaZhi: taohua.zhi,
    taohuaDir: taohua.dir,
    taohuaTip: `可在卧室或客厅「${taohua.dir}」方保持整洁明亮，适度点缀${taohua.item}以聚拢正缘清气。`,
    hongluanZhi,
    tianxiZhi,
    marriagePalaceZhi: dayZhi,
    spouseStarSummary,
    spouseTraits: `${spouseMap[dayZhi] || "温和诚恳"}（夫妻宫主星：${dayMainTenGod}）。`,
    peakLoveYears: peakLoveYears.slice(0, 4),
    loveAdvice: `${spouseStarSummary} 红鸾在「${hongluanZhi}」、天喜在「${tianxiZhi}」，建议把握 ${peakLoveYears.slice(0, 2).map((p) => `${p.year}年(${p.reason})`).join("、") || "近期良机"} 拓宽优质社交圈。`,
  };
}

export interface HehunResult {
  personA: { name: string; bazi: BaziResult };
  personB: { name: string; bazi: BaziResult };
  totalScore: number;
  grade: string;
  dimensions: {
    label: string;
    score: number;
    max: number;
    detail: string;
  }[];
  summary: string;
  advice: string[];
}

export function calculateHehun(inputA: BirthInput, inputB: BirthInput): HehunResult {
  const baziA = calculateBazi(inputA);
  const baziB = calculateBazi(inputB);

  const dayGanA = baziA.pillars[2].gan;
  const dayGanB = baziB.pillars[2].gan;
  const dayZhiA = baziA.pillars[2].zhi;
  const dayZhiB = baziB.pillars[2].zhi;
  const yearZhiA = baziA.pillars[0].zhi;
  const yearZhiB = baziB.pillars[0].zhi;

  // 1. 五行喜用互补 (30分)
  let wuxingScore = 18;
  const aHelpsB = baziB.xiYongShen.some((wx: WuXing) => baziA.wuxingPercentages[wx] >= 20);
  const bHelpsA = baziA.xiYongShen.some((wx: WuXing) => baziB.wuxingPercentages[wx] >= 20);
  if (aHelpsB && bHelpsA) wuxingScore = 29;
  else if (aHelpsB || bHelpsA) wuxingScore = 24;
  const wuxingDetail =
    aHelpsB && bHelpsA
      ? `双方五行形成极佳双向补益：甲方气场助益乙方喜用「${baziB.xiYongShen.join("、")}」，乙方亦补甲方喜用「${baziA.xiYongShen.join("、")}」。`
      : aHelpsB || bHelpsA
      ? "一方五行恰好补足另一方喜用神，相处中具备天然的安定感与资源互助。"
      : "双方五行结构相近，共同话题多，生活上宜多些弹性分工以达成平衡。";

  // 2. 日柱夫妻宫契合度 (30分)
  let dayScore = 20;
  let dayDetail = `甲方日柱「${baziA.pillars[2].ganZhi}」与乙方日柱「${baziB.pillars[2].ganZhi}」气场平和，细水长流。`;
  const ganHe = GAN_WUHE.find(([a, b]) => (a === dayGanA && b === dayGanB) || (b === dayGanA && a === dayGanB));
  const zhiHe = ZHI_LIUHE.some(([a, b]) => (a === dayZhiA && b === dayZhiB) || (b === dayZhiA && a === dayZhiB));
  const zhiSanHe = ZHI_SANHE.some((g) => g.includes(dayZhiA) && g.includes(dayZhiB) && dayZhiA !== dayZhiB);
  const zhiChong = ZHI_CHONG.some(([a, b]) => (a === dayZhiA && b === dayZhiB) || (b === dayZhiA && a === dayZhiB));
  const zhiHai = ZHI_HAI.some(([a, b]) => (a === dayZhiA && b === dayZhiB) || (b === dayZhiA && a === dayZhiB));

  if (ganHe && (zhiHe || zhiSanHe)) {
    dayScore = 30;
    dayDetail = `天合地合上佳之配！日干呈${ganHe[2]}，日支夫妻宫亦呈相合之象，情感凝聚力极强。`;
  } else if (ganHe) {
    dayScore = 26;
    dayDetail = `日干「${dayGanA}${dayGanB}」构成${ganHe[2]}，精神契合与彼此吸引力突出。`;
  } else if (zhiHe || zhiSanHe) {
    dayScore = 26;
    dayDetail = `日支夫妻宫「${dayZhiA}${dayZhiB}」呈${zhiHe ? "六合" : "三合"}之象，生活节奏合拍，居家相处融洽。`;
  } else if (zhiChong) {
    dayScore = 13;
    dayDetail = `日支「${dayZhiA}${dayZhiB}」逢冲，双方性格鲜明、易在生活习惯上产生碰撞，贵在保留独立空间与坦诚沟通。`;
  } else if (zhiHai) {
    dayScore = 15;
    dayDetail = `日支「${dayZhiA}${dayZhiB}」微见相害，容易因琐事或误解内耗，宜遇事直说、不积心结。`;
  }

  // 3. 生肖年柱根基 (20分)
  let zodiacScore = 14;
  let zodiacDetail = `生肖「${baziA.shengxiao}」与「${baziB.shengxiao}」平和相生，家风观念易于磨合。`;
  const yHe = ZHI_LIUHE.some(([a, b]) => (a === yearZhiA && b === yearZhiB) || (b === yearZhiA && a === yearZhiB));
  const ySanHe = ZHI_SANHE.some((g) => g.includes(yearZhiA) && g.includes(yearZhiB) && yearZhiA !== yearZhiB);
  const yChong = ZHI_CHONG.some(([a, b]) => (a === yearZhiA && b === yearZhiB) || (b === yearZhiA && a === yearZhiB));

  if (yHe || ySanHe) {
    zodiacScore = 19;
    zodiacDetail = `生肖「${baziA.shengxiao}」与「${baziB.shengxiao}」呈${yHe ? "六合" : "三合"}贵局，价值观相近且易得双方家庭祝福。`;
  } else if (yChong) {
    zodiacScore = 10;
    zodiacDetail = `年支「${yearZhiA}${yearZhiB}」相冲，成长背景或长辈观念存在差异，小家庭建立清晰边界尤为关键。`;
  }

  // 4. 性格五行相生与大运同步 (20分)
  let spiritScore = 14;
  const wxA = GAN_WUXING[dayGanA];
  const wxB = GAN_WUXING[dayGanB];
  let spiritDetail = `日主「${dayGanA}${wxA}」与「${dayGanB}${wxB}」相伴同行，重在互相尊重节奏。`;
  const shengPairs = ["木火", "火土", "土金", "金水", "水木"];
  if (shengPairs.includes(wxA + wxB) || shengPairs.includes(wxB + wxA)) {
    spiritScore = 18;
    spiritDetail = `日主五行「${wxA}」与「${wxB}」相生有情，一人启发、一人承接，日常交流滋养感强。`;
  } else if (wxA === wxB) {
    spiritScore = 16;
    spiritDetail = `同气相求，同属「${wxA}」行，价值观高度同频、像知己亦像伴侣。`;
  }

  const totalScore = Math.min(98, Math.max(52, wuxingScore + dayScore + zodiacScore + spiritScore));
  let grade = "良缘可期";
  if (totalScore >= 88) grade = "天作之合 · 上上良缘";
  else if (totalScore >= 78) grade = "琴瑟和鸣 · 上佳姻缘";
  else if (totalScore >= 68) grade = "相濡以沫 · 中上良缘";
  else grade = "磨合生慧 · 贵在经营";

  return {
    personA: { name: inputA.name || "甲方", bazi: baziA },
    personB: { name: inputB.name || "乙方", bazi: baziB },
    totalScore,
    grade,
    dimensions: [
      { label: "五行喜用互补", score: wuxingScore, max: 30, detail: wuxingDetail },
      { label: "日柱夫妻宫契合", score: dayScore, max: 30, detail: dayDetail },
      { label: "生肖与家庭根基", score: zodiacScore, max: 20, detail: zodiacDetail },
      { label: "日主性格相生", score: spiritScore, max: 20, detail: spiritDetail },
    ],
    summary: `综合合婚评分 ${totalScore} 分（${grade}）。八字合婚重在看见彼此的性格底色与气场互补之处：顺处借势放大默契，冲处提前约定相处法则。`,
    advice: [
      `共同居家空间可兼顾双方喜用色系：「${baziA.luckyColors[0]}」与「${baziB.luckyColors[0]}」柔和搭配，平衡家庭磁场。`,
      zhiChong || yChong
        ? "双方存在地支相冲，遇分歧时建议先暂停 15 分钟冷静沟通，避免情绪化表态，反能化冲为成长动力。"
        : "双方地支根基平和，适合共同规划中长期目标（旅行、置业、学习），在共同成就中加深羁绊。",
      "命理为镜，真诚为本：稳定的关系永远建立在尊重边界、持续表达感谢与共同承担之上。",
    ],
  };
}

export function drawYuelaoStick(name: string, wish: string, randomMode = false): YuelaoStick {
  if (randomMode) {
    const idx = Math.floor(Math.random() * YUELAO_STICKS.length);
    return YUELAO_STICKS[idx];
  }
  const now = new Date();
  const str = `${name.trim()}${wish.trim()}`;
  let sum = 0;
  for (let i = 0; i < str.length; i++) {
    sum += str.charCodeAt(i);
  }
  const shichen = Math.floor(((now.getHours() + 1) % 24) / 2) + 1;
  const day = now.getDate();
  const idx = (sum + shichen + day) % YUELAO_STICKS.length;
  return YUELAO_STICKS[idx];
}
