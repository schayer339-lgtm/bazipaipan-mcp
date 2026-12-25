// 阳宅风水引擎 (完整移植 fengshui.skill 的《八宅明镜》与《沈氏玄空学》核心算法)
import type { WuXing } from "./bazi.js";

export const MOUNTAINS = [
  "壬", "子", "癸", "丑", "艮", "寅", "甲", "卯", "乙", "辰", "巽", "巳",
  "丙", "午", "丁", "未", "坤", "申", "庚", "酉", "辛", "戌", "乾", "亥",
] as const;

export type Mountain = (typeof MOUNTAINS)[number];

export const PALACES = ["坎", "艮", "震", "巽", "离", "坤", "兑", "乾"] as const;
export const PALACE_NUM: Record<string, number> = {
  坎: 1, 坤: 2, 震: 3, 巽: 4, 中: 5, 乾: 6, 兑: 7, 艮: 8, 离: 9,
};
export const NUM_PALACE: Record<number, string> = {
  1: "坎", 2: "坤", 3: "震", 4: "巽", 5: "中", 6: "乾", 7: "兑", 8: "艮", 9: "离",
};
export const PALACE_DIR: Record<string, string> = {
  坎: "正北", 艮: "东北", 震: "正东", 巽: "东南",
  离: "正南", 坤: "西南", 兑: "正西", 乾: "西北", 中: "中宫",
};
export const STAR_NAMES: Record<number, string> = {
  1: "一白贪狼", 2: "二黑巨门", 3: "三碧禄存", 4: "四绿文曲", 5: "五黄廉贞",
  6: "六白武曲", 7: "七赤破军", 8: "八白左辅", 9: "九紫右弼",
};
export const LUOSHU_PATH = ["中", "乾", "兑", "艮", "离", "坎", "坤", "震", "巽"] as const;
export const GRID_PALACES = [
  ["巽", "离", "坤"],
  ["震", "中", "兑"],
  ["艮", "坎", "乾"],
] as const;

// ==========================================
// 1. 八宅明镜：命卦与游年八方
// ==========================================

const BAZHAI_ORDER = ["乾", "坎", "艮", "震", "巽", "离", "坤", "兑"] as const;
const YOUNIAN_SONG: Record<string, string> = {
  乾: "六天五祸绝延生",
  坎: "五天生延绝祸六",
  艮: "六绝祸生延天五",
  震: "延生祸绝五天六",
  巽: "天五六祸生绝延",
  离: "六五绝延祸生天",
  坤: "天延绝生祸五六",
  兑: "生祸延绝六五天",
};
const YOUNIAN_NAMES: Record<string, string> = {
  生: "生气", 延: "延年", 天: "天医", 祸: "祸害",
  六: "六煞", 五: "五鬼", 绝: "绝命",
};

const YOUNIAN_DETAIL: Record<string, { isJi: boolean; star: string; role: string; advice: string }> = {
  生气: { isJi: true, star: "贪狼木 · 上吉", role: "旺财、事业、活力与人丁", advice: "最宜设大门、主卧或办公书桌，催动生机与事业进阶。" },
  延年: { isJi: true, star: "武曲金 · 上吉", role: "人缘、婚姻和美、长寿稳健", advice: "最宜作主卧、客厅或夫妻居室，利感情稳固与贵人相助。" },
  天医: { isJi: true, star: "巨门土 · 中吉", role: "健康疗愈、贵人解厄、正财", advice: "宜设卧室、长辈房或静修区，助身心安康、化病解忧。" },
  伏位: { isJi: true, star: "辅弼木 · 小吉", role: "安稳思考、学业沉淀、守成", advice: "宜设书房、文昌桌或神龛，利静心学习与稳定心态。" },
  祸害: { isJi: false, star: "禄存土 · 小凶", role: "琐碎口舌、小耗费神", advice: "宜作储物间、走廊或次要空间，保持整洁明亮即可化解。" },
  六煞: { isJi: false, star: "文曲水 · 次凶", role: "情绪起伏、烂桃花与纷扰", advice: "宜作卫生间、洗衣房或茶水间，忌堆放杂物与暗潮。" },
  五鬼: { isJi: false, star: "廉贞火 · 大凶", role: "是非急躁、意外破耗", advice: "宜作厨房灶位（以火制煞）或储藏间，主卧书房宜避开。" },
  绝命: { isJi: false, star: "破军金 · 大凶", role: "压力消耗、健康波动", advice: "宜作卫生间、杂物间，切忌在此久坐久卧，宜保持通风洁净。" },
};

const EAST_FOUR = new Set(["坎", "离", "震", "巽"]);

export interface BazhaiDirection {
  starName: string;
  gua: string;
  direction: string;
  isJi: boolean;
  starMeta: string;
  role: string;
  advice: string;
}

export interface BazhaiResult {
  adjustedYear: number;
  gender: "male" | "female";
  rawNumber: number;
  mingGuaNumber: number;
  mingGua: string;
  group: "东四命" | "西四命";
  jigongNote: string;
  suitableHouses: string[];
  directions: BazhaiDirection[];
  jiDirections: BazhaiDirection[];
  xiongDirections: BazhaiDirection[];
}

export function calculateBazhai(adjustedYear: number, gender: "male" | "female"): BazhaiResult {
  const mod9 = adjustedYear % 9;
  const raw = gender === "male" ? ((11 - mod9) % 9) || 9 : ((mod9 + 4) % 9) || 9;
  let num = raw;
  let jigongNote = "";
  if (raw === 5) {
    num = gender === "male" ? 2 : 8;
    jigongNote = gender === "male" ? "男命五寄坤（二黑坤卦）" : "女命五寄艮（八白艮卦）";
  }

  const gua = NUM_PALACE[num] || "坎";
  const isEast = EAST_FOUR.has(gua);
  const group: "东四命" | "西四命" = isEast ? "东四命" : "西四命";

  const idx = BAZHAI_ORDER.indexOf(gua as (typeof BAZHAI_ORDER)[number]);
  const others = Array.from({ length: 7 }, (_, k) => BAZHAI_ORDER[(idx + k + 1) % 8]);
  const song = YOUNIAN_SONG[gua];

  const starToGua: Record<string, string> = { 伏位: gua };
  others.forEach((otherGua, i) => {
    const ch = song[i];
    starToGua[YOUNIAN_NAMES[ch]] = otherGua;
  });

  const order = ["生气", "延年", "天医", "伏位", "祸害", "六煞", "五鬼", "绝命"];
  const directions: BazhaiDirection[] = order.map((starName) => {
    const g = starToGua[starName];
    const meta = YOUNIAN_DETAIL[starName];
    return {
      starName,
      gua: g,
      direction: PALACE_DIR[g],
      isJi: meta.isJi,
      starMeta: meta.star,
      role: meta.role,
      advice: meta.advice,
    };
  });

  return {
    adjustedYear,
    gender,
    rawNumber: raw,
    mingGuaNumber: num,
    mingGua: `${gua}命`,
    group,
    jigongNote,
    suitableHouses: isEast
      ? ["坐北朝南（坎宅）", "坐南朝北（离宅）", "坐东朝西（震宅）", "坐东南朝西北（巽宅）"]
      : ["坐西北朝东南（乾宅）", "坐西南朝东北（坤宅）", "坐东北朝西南（艮宅）", "坐西朝东（兑宅）"],
    directions,
    jiDirections: directions.filter((d) => d.isJi),
    xiongDirections: directions.filter((d) => !d.isJi),
  };
}

// ==========================================
// 2. 玄空飞星：二十四山九宫排盘
// ==========================================

function mountainIndex(m: string): number {
  const idx = MOUNTAINS.indexOf(m as Mountain);
  return idx >= 0 ? idx : 1; // default 子
}

function mountainPalace(m: string): string {
  return PALACES[Math.floor(mountainIndex(m) / 3)];
}

function mountainYuanlong(m: string): number {
  return mountainIndex(m) % 3; // 0地元 1天元 2人元
}

function mountainYinYang(m: string): "+" | "-" {
  const pal = mountainPalace(m);
  const yl = mountainYuanlong(m);
  if (PALACE_NUM[pal] % 2 === 1) {
    return yl === 0 ? "+" : "-";
  }
  return yl === 0 ? "-" : "+";
}

function palaceMountain(palace: string, yuanlong: number): string {
  const idx = PALACES.indexOf(palace as (typeof PALACES)[number]);
  return MOUNTAINS[idx * 3 + yuanlong];
}

function oppositeMountain(m: string): string {
  return MOUNTAINS[(mountainIndex(m) + 12) % 24];
}

function fly(center: number, forward: boolean): Record<string, number> {
  const res: Record<string, number> = {};
  for (let i = 0; i < 9; i++) {
    const n = forward
      ? ((center - 1 + i) % 9) + 1
      : ((((center - 1 - i) % 9) + 9) % 9) + 1;
    res[LUOSHU_PATH[i]] = n;
  }
  return res;
}

function starDirection(n: number, refMountain: string): boolean {
  const m = n === 5 ? refMountain : palaceMountain(NUM_PALACE[n], mountainYuanlong(refMountain));
  return mountainYinYang(m) === "+";
}

function starStatus(n: number, yun: number): string {
  if (n === yun) return "当令旺星";
  const d = ((n - yun) % 9 + 9) % 9;
  if (d === 1) return "未来生气";
  if (d === 2) return "远旺次生气";
  if (n === 5) return "五黄煞";
  if (d === 8) return "退气";
  return "衰死之气";
}

// 《紫白诀》经典山向双星组合断语
const ZIBAI_COMBO: Record<string, { label: string; note: string; rating?: "大吉" | "平吉" | "宜化煞" }> = {
  "1-4": { label: "一四同宫 · 文昌科甲", note: "准发科名之显，极利书房、学业考证、创作策划与名声传播。", rating: "大吉" },
  "1-6": { label: "一六共宗 · 金水多情", note: "官禄文武双全、利晋升与偏正财流通，适合办公主位或客厅财位。", rating: "大吉" },
  "1-8": { label: "一八相会 · 稳健守财", note: "土克水需防耳肾寒湿，宜保持干爽通风，佐以金属素色通关。", rating: "平吉" },
  "1-9": { label: "一九水火既济", note: "水火相映、聪慧多喜，九运之下极利文化、科技与中青年事业崛起。", rating: "大吉" },
  "2-3": { label: "二三斗牛煞", note: "木克土易生口舌是非与家庭争执，宜静不宜闹，以暖红/紫光通关泄木生土。", rating: "宜化煞" },
  "2-5": { label: "二五交加 · 病符五黄", note: "重土叠煞，忌动土敲打与堆放杂物；保持明亮整洁，辅以金属素雅色调化泄。", rating: "宜化煞" },
  "2-8": { label: "二八合十 · 田宅丰厚", note: "比和旺土，利不动产沉淀与长辈安稳，宜设沉稳卧室或收纳区。", rating: "平吉" },
  "2-9": { label: "二九火生土 · 愚顽转旺", note: "九紫生扶二黑，九运期间主旺文书与置业，但仍宜注意脾胃燥热保养。", rating: "平吉" },
  "3-7": { label: "三七穿心 · 劫财口舌", note: "金木相战，防金属磕碰与人际误会，此位宜清净少摆放尖锐杂物。", rating: "宜化煞" },
  "4-9": { label: "四九木火通明", note: "文曲生右弼，极利创意设计、自媒体传播、学业提升与喜庆人缘。", rating: "大吉" },
  "6-7": { label: "六七交剑煞", note: "双金相摩，主刚烈竞争与金属磕碰，宜用清透水色或蓝灰软装泄金和气。", rating: "宜化煞" },
  "6-8": { label: "六八武曲富贵", note: "土金相生，主稳健正财、权威声望与不动产增值，最利主卧与主管书房。", rating: "大吉" },
  "7-9": { label: "七九先天火煞", note: "火克金防电器隐患与呼吸燥热，宜保持通风、忌大量正红装饰。", rating: "宜化煞" },
  "8-9": { label: "八九喜庆财旺", note: "火土相生、当运与退气交接仍显温暖喜气，利婚恋添丁与家庭和睦。", rating: "大吉" },
};

export interface FeixingPalaceCell {
  palace: string;
  dir: string;
  yunStar: number;
  shanStar: number;
  xiangStar: number;
  annualStar: number;
  shanStatus: string;
  xiangStatus: string;
  isSit: boolean;
  isFace: boolean;
  comboLabel: string;
  rating: "大吉" | "平吉" | "宜化煞";
  tip: string;
}

export interface FeixingResult {
  yun: number;
  yunLabel: string;
  annualYear: number;
  sit: string;
  facing: string;
  sitPalace: string;
  facePalace: string;
  patterns: string[];
  cells: Record<string, FeixingPalaceCell>;
}

const YUN_LABELS: Record<number, string> = {
  6: "六运（1964–1983）",
  7: "七运（1984–2003）",
  8: "八运（2004–2023）",
  9: "九运（2024–2043 · 离火大运）",
};

export function calculateFeixing(yun: number, sitMountain: string): FeixingResult {
  const sit = MOUNTAINS.includes(sitMountain as Mountain) ? sitMountain : "子";
  const facing = oppositeMountain(sit);
  const sitPalace = mountainPalace(sit);
  const facePalace = mountainPalace(facing);

  const yunpan = fly(yun, true);
  const shanCenter = yunpan[sitPalace];
  const xiangCenter = yunpan[facePalace];
  const shanForward = starDirection(shanCenter, sit);
  const xiangForward = starDirection(xiangCenter, facing);

  const shanPan = fly(shanCenter, shanForward);
  const xiangPan = fly(xiangCenter, xiangForward);

  // 计算当年流年飞星（2024三碧、2025二黑、2026一白、2027九紫……每年递减1）
  const annualYear = new Date().getFullYear();
  const annualCenter = ((((11 - (annualYear % 9)) % 9) + 9) % 9) || 9;
  const annualPan = fly(annualCenter, true);

  const patterns: string[] = [];
  if (shanPan[sitPalace] === yun && xiangPan[facePalace] === yun) {
    patterns.push("旺山旺向（丁财两旺，当令山星到坐、向星到向，最上格局）");
  } else if (shanPan[facePalace] === yun && xiangPan[sitPalace] === yun) {
    patterns.push("上山下水（颠倒之局，须借室外山水形峦或室内动静布局转化）");
  } else if (shanPan[facePalace] === yun && xiangPan[facePalace] === yun) {
    patterns.push("双星会向（旺星齐聚向首，利求财开拓，宜保持明堂开阔见水或光亮）");
  } else if (shanPan[sitPalace] === yun && xiangPan[sitPalace] === yun) {
    patterns.push("双星会坐（旺星齐聚坐山，利健康人丁与后台稳固，宜后靠沉稳）");
  }

  const allHeShiShan = LUOSHU_PATH.every((p) => shanPan[p] + yunpan[p] === 10);
  const allHeShiXiang = LUOSHU_PATH.every((p) => xiangPan[p] + yunpan[p] === 10);
  if (allHeShiShan || allHeShiXiang) {
    patterns.push("全局合十（宫星相合流通，主气场和顺、人际融洽）");
  }
  if (patterns.length === 0) {
    patterns.push(`常规「${sit}山${facing}向」飞星局，重点抓牢当令${yun}星与未来生气${(yun % 9) + 1}星所临宫位。`);
  }

  const nextGood = (yun % 9) + 1;
  const cells: Record<string, FeixingPalaceCell> = {};

  LUOSHU_PATH.forEach((palace) => {
    const yStar = yunpan[palace];
    const sStar = shanPan[palace];
    const xStar = xiangPan[palace];
    const aStar = annualPan[palace];
    const sStat = starStatus(sStar, yun);
    const xStat = starStatus(xStar, yun);

    const pairKey = [Math.min(sStar, xStar), Math.max(sStar, xStar)].join("-");
    const combo = ZIBAI_COMBO[pairKey];

    let rating: FeixingPalaceCell["rating"] = combo?.rating || "平吉";
    let comboLabel = combo?.label || `${STAR_NAMES[sStar].slice(0, 2)}会${STAR_NAMES[xStar].slice(0, 2)}`;
    let tip = combo?.note || `山星${STAR_NAMES[sStar]}（${sStat}）与向星${STAR_NAMES[xStar]}（${xStat}）同宫，宜保持采光通透、动静得宜。`;

    if (sStar === yun || xStar === yun || xStar === nextGood) {
      if (rating !== "宜化煞") rating = "大吉";
      if (xStar === yun || xStar === nextGood) {
        tip = `${combo ? `【${combo.label}】${combo.note}` : ""}向星${STAR_NAMES[xStar]}为${xStat}，乃本宅财气与动气核心，宜设客厅、门窗或书桌。`;
      } else {
        tip = `${combo ? `【${combo.label}】${combo.note}` : ""}山星${STAR_NAMES[sStar]}为${sStat}，主健康人丁与靠山稳定，宜设主卧或沉稳书柜。`;
      }
    } else if (sStar === 5 || xStar === 5) {
      rating = "宜化煞";
      comboLabel = combo?.label || "五黄廉贞临宫";
      tip = `${combo ? combo.note : "逢五黄大煞临宫，宜静不宜动，忌动土敲打与堆放杂物，宜以金属素雅色调泄土化煞。"}`;
    }

    const annualNote =
      aStar === 5
        ? `（注意：${annualYear}年流年五黄飞临此宫，今年忌动土装修）`
        : aStar === 9 || aStar === 1 || aStar === 8
        ? `（加分：${annualYear}年流年${STAR_NAMES[aStar]}吉星飞临催旺）`
        : "";

    cells[palace] = {
      palace,
      dir: PALACE_DIR[palace],
      yunStar: yStar,
      shanStar: sStar,
      xiangStar: xStar,
      annualStar: aStar,
      shanStatus: sStat,
      xiangStatus: xStat,
      isSit: palace === sitPalace,
      isFace: palace === facePalace,
      comboLabel,
      rating,
      tip: `${tip}${annualNote}`,
    };
  });

  return {
    yun,
    yunLabel: YUN_LABELS[yun] || `${yun}运`,
    annualYear,
    sit,
    facing,
    sitPalace,
    facePalace,
    patterns,
    cells,
  };
}

export function getHomeDecorByYongShen(xiYong: WuXing[], jiShen: WuXing[] = []): {
  palette: string;
  materials: string;
  plantsAndItems: string;
  floorNumbers: string;
  avoidNote: string;
} {
  const primary = xiYong[0] || "木";
  const secondary = xiYong[1];
  const colorByWx: Record<WuXing, string> = {
    木: "青碧、森绿、原木暖色",
    火: "暖琥珀、绛紫、温暖柔光",
    土: "暖米白、赭石、香槟金",
    金: "月光白、鎏金、银灰",
    水: "深海蓝、靛青、玄墨灰",
  };
  const map: Record<WuXing, { materials: string; plantsAndItems: string; floorNumbers: string }> = {
    木: {
      materials: "天然实木家具、棉麻布艺、竹编屏风",
      plantsAndItems: "书房与东南方置常青宽叶绿植（发财树、龟背竹、富贵竹）",
      floorNumbers: "尾数为 3、8 或 1、6 之楼层",
    },
    火: {
      materials: "温润实木、真皮、手工陶瓷灯具、暖色地毯",
      plantsAndItems: "客厅南方保持明亮采光，设暖色落地灯或简约艺术画",
      floorNumbers: "尾数为 2、7 或 3、8 之楼层",
    },
    土: {
      materials: "天然石材、紫砂陶器、厚实布艺与温暖砖木",
      plantsAndItems: "摆放紫砂壶、天然玉石或黄水晶摆件以增沉稳聚气",
      floorNumbers: "尾数为 5、0 或 2、7 之楼层",
    },
    金: {
      materials: "拉丝金属线条、大理石台面、玻璃与极简几何器物",
      plantsAndItems: "正西或西北方保持清爽利落，点缀铜质钟表或金属灯饰",
      floorNumbers: "尾数为 4、9 或 5、0 之楼层",
    },
    水: {
      materials: "通透玻璃、流畅曲线家具、冰裂纹瓷器与金属边框",
      plantsAndItems: "正北方宜通透明净，可置水培绿植或简约山水画卷",
      floorNumbers: "尾数为 1、6 或 4、9 之楼层",
    },
  };
  const palette = secondary
    ? `以「${primary}行」（${colorByWx[primary]}）为主调，辅以「${secondary}行」（${colorByWx[secondary]}）点缀层次`
    : colorByWx[primary];
  const avoidNote =
    jiShen.length > 0
      ? `命局忌神偏「${jiShen.join("、")}」，居家大面积墙面与主卧床品宜避免过度使用${jiShen.map((w) => colorByWx[w]).join("或")}。`
      : "保持室内采光通透、动线整洁即为上佳磁场。";
  return {
    palette,
    ...map[primary],
    avoidNote,
  };
}
