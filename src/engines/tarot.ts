// 完整 78 张韦特塔罗引擎 (整合 tarot-skill 牌义纪律、四元素、愚人之旅与多牌阵)
import type { BirthInput } from "./types.js";
import { resolveBirthCalendar } from "./calendar.js";

export type TarotElement = "火" | "水" | "风" | "土";

export interface TarotCard {
  id: number;
  name: string;
  enName: string;
  arcana: "大阿尔卡纳" | "小阿尔卡纳";
  suit?: "权杖" | "圣杯" | "宝剑" | "星币";
  element: TarotElement;
  numeral: string;
  uprightKeywords: string[];
  reversedKeywords: string[];
  uprightMeaning: string;
  reversedMeaning: string;
  advice: string;
}

const MAJOR_ARCANA: TarotCard[] = [
  { id: 0, name: "愚者", enName: "The Fool", arcana: "大阿尔卡纳", element: "风", numeral: "0", uprightKeywords: ["全新起点", "赤子之心", "自由冒险"], reversedKeywords: ["冲动鲁莽", "逃避现实", "犹豫不前"], uprightMeaning: "象征无畏的启程与无限可能，宇宙正向你敞开一条未曾走过的新路。", reversedMeaning: "提醒审视当下的顾虑或盲目冲动，迈步前先把最基础的风险看清。", advice: "保持开放与好奇，轻装出发。" },
  { id: 1, name: "魔术师", enName: "The Magician", arcana: "大阿尔卡纳", element: "风", numeral: "I", uprightKeywords: ["显化创造", "资源具足", "主动掌控"], reversedKeywords: ["能量分散", "自信不足", "言过其实"], uprightMeaning: "你已手握风火水土四元素工具，此刻正是将构想落地显化的绝佳窗口。", reversedMeaning: "才华尚未聚焦，或过度怀疑自己；收敛分心，从最核心的一件事做起。", advice: "立即行动，把灵感变为现实。" },
  { id: 2, name: "女祭司", enName: "The High Priestess", arcana: "大阿尔卡纳", element: "水", numeral: "II", uprightKeywords: ["深层直觉", "静观智慧", "潜意识觉醒"], reversedKeywords: ["忽略直觉", "秘密浮现", "内心浮躁"], uprightMeaning: "答案早已藏在安静的内在觉知里，此刻宜静观其变而非急于表态。", reversedMeaning: "外界噪音掩盖了内心真实声音，宜给自己留出独处沉淀的时间。", advice: "倾听第一直觉，静水深流。" },
  { id: 3, name: "女皇", enName: "The Empress", arcana: "大阿尔卡纳", element: "土", numeral: "III", uprightKeywords: ["丰盛滋养", "创造绽放", "美感与爱"], reversedKeywords: ["过度付出", "创造瓶颈", "忽略自我"], uprightMeaning: "生命力丰盈、万物生长之象，利情感升温、艺术创作与财富自然丰收。", reversedMeaning: "先好好滋养自己的身心，莫在过度迎合他人中透支能量。", advice: "亲近自然，接纳生活的美好与丰盛。" },
  { id: 4, name: "皇帝", enName: "The Emperor", arcana: "大阿尔卡纳", element: "火", numeral: "IV", uprightKeywords: ["秩序掌控", "稳固根基", "权威担当"], reversedKeywords: ["固执僵化", "控制欲强", "缺乏边界"], uprightMeaning: "以清晰结构、自律与远见建立长期稳固的事业与生活版图。", reversedMeaning: "警惕过度强势或秩序松散，学会刚柔并济、建立健康边界。", advice: "制定清晰规则并坚定执行。" },
  { id: 5, name: "教皇", enName: "The Hierophant", arcana: "大阿尔卡纳", element: "土", numeral: "V", uprightKeywords: ["传统智慧", "良师指引", "正统承诺"], reversedKeywords: ["打破教条", "独立思考", "不拘常规"], uprightMeaning: "利向专业导师请教、遵循成熟体系学习，或在关系中走向郑重承诺。", reversedMeaning: "旧有框架已略显束缚，鼓励在尊重规律的前提下探索属于自己的道路。", advice: "向经典与前辈借智，守正笃行。" },
  { id: 6, name: "恋人", enName: "The Lovers", arcana: "大阿尔卡纳", element: "风", numeral: "VI", uprightKeywords: ["灵魂共鸣", "价值抉择", "深度契合"], reversedKeywords: ["内心摇摆", "价值分歧", "逃避选择"], uprightMeaning: "不仅象征美好情感与双向奔赴，更代表忠于内心价值观的重要抉择。", reversedMeaning: "当前存在两难拉扯，诚实面对内心真正渴望的选项方能止息内耗。", advice: "追随与你灵魂同频的选择。" },
  { id: 7, name: "战车", enName: "The Chariot", arcana: "大阿尔卡纳", element: "水", numeral: "VII", uprightKeywords: ["势如破竹", "意志凯旋", "目标聚焦"], reversedKeywords: ["方向迷失", "用力过猛", "步伐受阻"], uprightMeaning: "凭借坚定意志驾驭对立力量，冲破瓶颈迎来阶段性胜利与突破。", reversedMeaning: "速度太快反而偏离航向，先校准目标再重新加速前进。", advice: "锁定唯一核心目标，果断冲刺。" },
  { id: 8, name: "力量", enName: "Strength", arcana: "大阿尔卡纳", element: "火", numeral: "VIII", uprightKeywords: ["以柔克刚", "内在定力", "温柔勇气"], reversedKeywords: ["自我怀疑", "情绪失控", "精力透支"], uprightMeaning: "真正的强大不是硬碰硬，而是用温柔、耐心与深厚定力驯服内心焦虑。", reversedMeaning: "对自己多一份宽容与信任，先恢复体力与情绪稳定。", advice: "温柔而坚定地面对当下考验。" },
  { id: 9, name: "隐士", enName: "The Hermit", arcana: "大阿尔卡纳", element: "土", numeral: "IX", uprightKeywords: ["独处澄明", "内在明灯", "深度沉淀"], reversedKeywords: ["过度孤立", "逃避社交", "钻牛角尖"], uprightMeaning: "暂时抽离喧嚣，在安静沉淀与深度学习中点亮属于自己的方向明灯。", reversedMeaning: "独处虽好但莫自我封闭，适时与值得信赖的朋友交流会带来新视角。", advice: "慢下来，向内寻找长远答案。" },
  { id: 10, name: "命运之轮", enName: "Wheel of Fortune", arcana: "大阿尔卡纳", element: "火", numeral: "X", uprightKeywords: ["时来运转", "关键转折", "顺势契机"], reversedKeywords: ["周期波动", "抗拒变化", "时机未至"], uprightMeaning: "命运齿轮开始转动，意想不到的转机与贵人正悄然靠近，宜顺势接住。", reversedMeaning: "暂处周期换挡期，莫对抗潮流，以灵活心态静待下一波上升风口。", advice: "拥抱变化，顺势而为。" },
  { id: 11, name: "正义", enName: "Justice", arcana: "大阿尔卡纳", element: "风", numeral: "XI", uprightKeywords: ["因果平衡", "公正明晰", "契约落实"], reversedKeywords: ["权衡失衡", "逃避责任", "细节疏漏"], uprightMeaning: "一切过往耕耘都将迎来公平公正的回响，利签约、评估与理性决策。", reversedMeaning: "检查是否存在偏见或信息不对称，以客观事实重新校准天平。", advice: "保持客观坦诚，问心无愧。" },
  { id: 12, name: "倒吊人", enName: "The Hanged Man", arcana: "大阿尔卡纳", element: "水", numeral: "XII", uprightKeywords: ["换位顿悟", "战略暂停", "舍小得大"], reversedKeywords: ["无谓拖延", "执着沉没成本", "停滞焦躁"], uprightMeaning: "暂时的停顿并非失败，而是邀请你倒转视角，在等待中看清全新出路。", reversedMeaning: "若已明知旧路不通，不必再白白消耗，果断放下旧执念重新出发。", advice: "换个角度看问题，柳暗花明。" },
  { id: 13, name: "死神", enName: "Death", arcana: "大阿尔卡纳", element: "水", numeral: "XIII", uprightKeywords: ["破茧蜕变", "旧篇终结", "彻底新生"], reversedKeywords: ["抗拒告别", "拖泥带水", "缓慢转型"], uprightMeaning: "象征深层蜕变与清零重启——唯有体面告别旧阶段，新曙光才能彻底照入。", reversedMeaning: "内心仍紧抓已经过时的习惯或关系，学会温和放手将迎来巨大轻松。", advice: "允许旧事物落幕，迎接焕然新生。" },
  { id: 14, name: "节制", enName: "Temperance", arcana: "大阿尔卡纳", element: "火", numeral: "XIV", uprightKeywords: ["调和平衡", "疗愈融合", "从容节律"], reversedKeywords: ["极端失衡", "急于求成", "情绪耗散"], uprightMeaning: "如炼金般将不同元素调和至恰到好处，身心与关系进入安稳疗愈期。", reversedMeaning: "留意作息、情绪或收支的失衡点，把节奏拉回中道与可持续状态。", advice: "不疾不徐，于平衡中孕育奇迹。" },
  { id: 15, name: "恶魔", enName: "The Devil", arcana: "大阿尔卡纳", element: "土", numeral: "XV", uprightKeywords: ["欲望执念", "关系羁绊", "看清诱惑"], reversedKeywords: ["挣脱束缚", "觉察觉醒", "重获自由"], uprightMeaning: "直面内心的贪念、焦虑或过度依赖，链条其实一直握在自己手中。", reversedMeaning: "令人欣喜的解脱之象！你正在看穿幻象、主动走出内耗与不良循环。", advice: "保持觉察，做欲望的主人而非奴仆。" },
  { id: 16, name: "高塔", enName: "The Tower", arcana: "大阿尔卡纳", element: "火", numeral: "XVI", uprightKeywords: ["雷霆破局", "真相揭示", "重构根基"], reversedKeywords: ["延缓变革", "内在震荡", "避险缓冲"], uprightMeaning: "虽有突如其来的震动，却震碎了早已摇晃的虚假表象，助你在真相上重建稳固人生。", reversedMeaning: "变化以更温和的内在方式展开，提前主动调整远胜被动应对。", advice: "接纳真相，在废墟上建立更真实的格局。" },
  { id: 17, name: "星星", enName: "The Star", arcana: "大阿尔卡纳", element: "风", numeral: "XVII", uprightKeywords: ["希望曙光", "深层疗愈", "灵感指引"], reversedKeywords: ["信心动摇", "暂时疲惫", "忘记初心"], uprightMeaning: "风暴过后最澄澈的星光，象征内心疗愈、纯粹愿景与来自宇宙的温柔祝福。", reversedMeaning: "星光并未熄灭，只是云层暂遮；重拾对未来的微光信心，慢慢恢复元气。", advice: "怀抱希望，相信自己正被温柔指引。" },
  { id: 18, name: "月亮", enName: "The Moon", arcana: "大阿尔卡纳", element: "水", numeral: "XVIII", uprightKeywords: ["潜意识投射", "迷雾探索", "梦境启示"], reversedKeywords: ["迷雾散尽", "走出幻觉", "真相渐明"], uprightMeaning: "前路似在月色朦胧之中，莫被想象中的恐惧吓倒，一步步用事实照亮前方。", reversedMeaning: "原先的疑虑与不确定正迅速消退，内心趋于清明踏实。", advice: "区分真实事实与情绪想象。" },
  { id: 19, name: "太阳", enName: "The Sun", arcana: "大阿尔卡纳", element: "火", numeral: "XIX", uprightKeywords: ["明朗喜悦", "圆满成功", "活力绽放"], reversedKeywords: ["短暂阴云", "过度乐观", "延迟喜讯"], uprightMeaning: "塔罗中最温暖明亮的祝福牌！象征清晰、坦荡、喜事临门与耀眼的成就感。", reversedMeaning: "成功依然在路上，只需多一点耐心并注意谦虚踏实，切勿草率大意。", advice: "大方展现光芒，享受当下喜悦。" },
  { id: 20, name: "审判", enName: "Judgement", arcana: "大阿尔卡纳", element: "火", numeral: "XX", uprightKeywords: ["灵魂觉醒", "跃迁召唤", "既往更新"], reversedKeywords: ["自我苛责", "错失召唤", "犹豫不决"], uprightMeaning: "过往积累迎来质变与升华，内心清晰听见更高使命的召唤，开启人生新层级。", reversedMeaning: "放下对过去失误的过度自责，原谅自己才能轻装迈入新阶段。", advice: "回应内心召唤，勇敢完成自我跃迁。" },
  { id: 21, name: "世界", enName: "The World", arcana: "大阿尔卡纳", element: "土", numeral: "XXI", uprightKeywords: ["圆满达成", "整合升华", "格局开阔"], reversedKeywords: ["临门一脚", "收尾未竟", "待补拼图"], uprightMeaning: "愚人之旅的华彩终章！项目圆满收官、身心高度和谐，即将踏入更广阔的世界。", reversedMeaning: "距离圆满仅差最后一块拼图，耐心做好收尾细节便能完整画上句号。", advice: "庆祝此刻圆满，开启更高维度的旅程。" },
];

const SUIT_META: {
  suit: "权杖" | "圣杯" | "宝剑" | "星币";
  enSuit: string;
  element: TarotElement;
  theme: string;
}[] = [
  { suit: "权杖", enSuit: "Wands", element: "火", theme: "行动、热情与创造力" },
  { suit: "圣杯", enSuit: "Cups", element: "水", theme: "情感、关系与内在滋养" },
  { suit: "宝剑", enSuit: "Swords", element: "风", theme: "思维、沟通与理性抉择" },
  { suit: "星币", enSuit: "Pentacles", element: "土", theme: "财富、工作与现实根基" },
];

const RANK_META: {
  rank: string;
  enRank: string;
  upKey: string;
  revKey: string;
  upDesc: string;
  revDesc: string;
  advice: string;
}[] = [
  { rank: "A", enRank: "Ace", upKey: "纯净种子", revKey: "时机未熟", upDesc: "蕴含崭新契机与充沛初始能量，适合勇敢播下第一颗种子。", revDesc: "能量仍在酝酿中，先理清准备条件再启动。", advice: "果断把握新萌芽的契机。" },
  { rank: "2", enRank: "Two", upKey: "平衡抉择", revKey: "摇摆迟疑", upDesc: "站在双路径交叉口，合作、规划与清晰取舍带来长远优势。", revDesc: "避免在两个选项间长期内耗，列出核心优先级。", advice: "权衡轻重，做出笃定选择。" },
  { rank: "3", enRank: "Three", upKey: "初见成果", revKey: "协调受阻", upDesc: "前期努力开始显现回响，团队协同与远景拓展渐入佳境。", revDesc: "留意沟通落差与短期波动，及时校准预期。", advice: "扩大视野，善用合作力量。" },
  { rank: "4", enRank: "Four", upKey: "稳固安宁", revKey: "谨防停滞", upDesc: "阶段性安定与踏实保障，值得庆祝片刻并巩固已有基础。", revDesc: "安逸过久易失活力，适度为生活注入新鲜流动。", advice: "守好根基，亦不忘适时更新。" },
  { rank: "5", enRank: "Five", upKey: "磨砺考验", revKey: "化解冲突", upDesc: "短暂竞争或观念摩擦正促你成长，看清问题本质即可突围。", revDesc: "风暴渐息，主动退一步化解无谓争执便得安宁。", advice: "把阻力化作磨刀石。" },
  { rank: "6", enRank: "Six", upKey: "顺遂回暖", revKey: "期待落差", upDesc: "迎来认可、互助与能量回流，此前付出开始收获善意回报。", revDesc: "莫过度依赖外界掌声，找回内在笃定的价值感。", advice: "坦然接纳善意与阶段性认可。" },
  { rank: "7", enRank: "Seven", upKey: "坚守辨析", revKey: "能量分散", upDesc: "面对多方考验须坚定立场、集中精力做好长期复利之事。", revDesc: "避免贪多求快，砍掉消耗心力的无效选项。", advice: "守正专注，耐心静待花开。" },
  { rank: "8", enRank: "Eight", upKey: "加速精进", revKey: "节奏失序", upDesc: "节奏提速、效率跃升，深耕技能与快速推进将带来质变。", revDesc: "放慢半拍检查细节，防止急躁造成返工。", advice: "乘风提速，专注打磨核心功力。" },
  { rank: "9", enRank: "Nine", upKey: "临近圆满", revKey: "过度紧绷", upDesc: "已走过九成路程、底气日渐丰厚，独立自信且成果可期。", revDesc: "放松紧绷的神经，允许自己休息并接受支持。", advice: "坚持最后一里，保持从容。" },
  { rank: "10", enRank: "Ten", upKey: "圆满丰收", revKey: "卸下重担", upDesc: "周期走到巅峰与完整收束，收获丰盛体验与深厚积累。", revDesc: "过度承载带来疲惫，学会委派与断舍离方能轻盈前行。", advice: "总结收获，适度留白。" },
  { rank: "侍从", enRank: "Page", upKey: "好奇学习", revKey: "尚欠历练", upDesc: "带来新鲜消息与成长灵感，以谦逊学徒心态开启新篇章。", revDesc: "少说多练，把想法沉淀为扎实行动。", advice: "保持求知欲，勇于尝试新知。" },
  { rank: "骑士", enRank: "Knight", upKey: "果敢推进", revKey: "冲动失衡", upDesc: "行动力与热情饱满，适合主动出击推动事情向前跨越。", revDesc: "注意速度与方向的平衡，避免情绪化急行军。", advice: "兼顾果敢冲劲与稳健章法。" },
  { rank: "皇后", enRank: "Queen", upKey: "温润掌控", revKey: "过度内耗", upDesc: "成熟优雅、内在丰盈且具强大同理心，以柔韧气场汇聚美好。", revDesc: "先照顾好自己的边界与感受，再关爱他人。", advice: "以从容优雅的定力滋养局势。" },
  { rank: "国王", enRank: "King", upKey: "统御大局", revKey: "刚愎自用", upDesc: "格局开阔、游刃有余的专家与领袖姿态，能稳健引领长远成果。", revDesc: "保持倾听与弹性，莫因经验丰富而忽视新变化。", advice: "站在全局高度，稳健统筹。" },
];

function buildMinorArcana(): TarotCard[] {
  const cards: TarotCard[] = [];
  let id = 22;
  for (const s of SUIT_META) {
    for (const r of RANK_META) {
      cards.push({
        id: id++,
        name: `${s.suit}${r.rank}`,
        enName: `${r.enRank} of ${s.enSuit}`,
        arcana: "小阿尔卡纳",
        suit: s.suit,
        element: s.element,
        numeral: r.rank,
        uprightKeywords: [s.suit, r.upKey, `${s.element}元素`],
        reversedKeywords: [r.revKey, "内在调整", "减速审视"],
        uprightMeaning: `在「${s.theme}」领域呈现${r.upKey}之象：${r.upDesc}`,
        reversedMeaning: `在「${s.theme}」领域提醒${r.revKey}：${r.revDesc}`,
        advice: r.advice,
      });
    }
  }
  return cards;
}

export const ALL_TAROT_CARDS: TarotCard[] = [...MAJOR_ARCANA, ...buildMinorArcana()];

export interface TarotSpread {
  id: string;
  name: string;
  count: number;
  desc: string;
  positions: { label: string; meaning: string }[];
}

export const TAROT_SPREADS: TarotSpread[] = [
  {
    id: "daily",
    name: "单牌 · 每日运势指引",
    count: 1,
    desc: "快速洞察今日核心气场与行动锦囊",
    positions: [{ label: "核心启示", meaning: "当下最值得留意的能量与破局关键" }],
  },
  {
    id: "three-time",
    name: "三牌阵 · 时间之流",
    count: 3,
    desc: "梳理事件从过去根源、当下状态到未来趋势的完整脉络",
    positions: [
      { label: "过去 · 缘起", meaning: "形成当前局面的背景与伏笔" },
      { label: "现在 · 核心", meaning: "眼下正在经历的关键课题" },
      { label: "未来 · 趋势", meaning: "沿当前轨迹发展的潜在走向" },
    ],
  },
  {
    id: "love-five",
    name: "五牌阵 · 情感关系镜像",
    count: 5,
    desc: "深度解析双方真实心境、关系课题与感情走向",
    positions: [
      { label: "你的心境", meaning: "你在这段关系中的真实需求与状态" },
      { label: "对方心意", meaning: "对方的视角、态度与内在期待" },
      { label: "关系连结", meaning: "你们之间最核心的纽带与吸引力" },
      { label: "潜在阻碍", meaning: "需要共同面对与化解的盲点" },
      { label: "未来发展", meaning: "关系的演化方向与经营建议" },
    ],
  },
  {
    id: "choice-five",
    name: "五牌阵 · 二选一抉择阵",
    count: 5,
    desc: "面临跳槽、创业、感情或城市选择时的清晰对照",
    positions: [
      { label: "现状核心", meaning: "你当下所处的位置与真实内心诉求" },
      { label: "方案A过程", meaning: "选择方案 A 将经历的体验与挑战" },
      { label: "方案A结果", meaning: "方案 A 带来的阶段性成果" },
      { label: "方案B过程", meaning: "选择方案 B 将经历的体验与挑战" },
      { label: "方案B结果", meaning: "方案 B 带来的阶段性成果" },
    ],
  },
];

export interface DrawnCard {
  positionLabel: string;
  positionMeaning: string;
  card: TarotCard;
  isReversed: boolean;
}

export interface TarotReading {
  spread: TarotSpread;
  question: string;
  drawn: DrawnCard[];
  elementCounts: Record<TarotElement, number>;
  majorCount: number;
  synthesis: string;
}

export function drawTarotSpread(spreadId: string, question: string): TarotReading {
  const spread = TAROT_SPREADS.find((s) => s.id === spreadId) || TAROT_SPREADS[1];
  const pool = [...ALL_TAROT_CARDS];

  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const drawn: DrawnCard[] = spread.positions.map((pos, idx) => ({
    positionLabel: pos.label,
    positionMeaning: pos.meaning,
    card: pool[idx],
    isReversed: Math.random() < 0.34,
  }));

  const elementCounts: Record<TarotElement, number> = { 火: 0, 水: 0, 风: 0, 土: 0 };
  let majorCount = 0;
  drawn.forEach((d) => {
    elementCounts[d.card.element] += 1;
    if (d.card.arcana === "大阿尔卡纳") majorCount += 1;
  });

  const dominantEl = (Object.keys(elementCounts) as TarotElement[]).sort(
    (a, b) => elementCounts[b] - elementCounts[a]
  )[0];
  const elNote: Record<TarotElement, string> = {
    火: "火元素占优，行动力与热情正在升温，宜顺势果敢推进。",
    水: "水元素占优，情感、直觉与人际共鸣是破局核心。",
    风: "风元素占优，清晰思辨、坦诚沟通与信息校准至关重要。",
    土: "土元素占优，脚踏实地、财务规划与现实落地将带来稳健收获。",
  };

  const reversedCount = drawn.filter((d) => d.isReversed).length;
  const cardNames = drawn.map((d) => `${d.card.name}(${d.isReversed ? "逆" : "正"})`).join(" → ");
  const reverseNote =
    reversedCount === 0
      ? "全盘正位，能量外放通畅，宜直接落地推进。"
      : reversedCount >= Math.ceil(drawn.length / 2)
      ? `逆位偏多（${reversedCount}/${drawn.length}），暗示此事尚有内在卡点或外部条件未成熟，宜先向内校准再行动。`
      : "正逆交错，明暗并存，既有推进契机也有须留意的细节边界。";

  const synthesis = `本次牌序【${cardNames}】，共现 ${majorCount} 张大阿尔卡纳（${majorCount >= 2 ? "显示此议题与阶段性关键转折高度相关" : "显示此事主要由具体日常选择掌控"}）。${reverseNote}${elNote[dominantEl]} 终局建议：${drawn[drawn.length - 1].card.advice}`;

  return {
    spread,
    question: question.trim() || "请赐予我当下最需要的指引",
    drawn,
    elementCounts,
    majorCount,
    synthesis,
  };
}

export function calculateBirthTarotCard(input: BirthInput): {
  personalityCard: TarotCard;
  soulCard: TarotCard;
  sumDigits: number;
} {
  // 先将农历/公历统一转为公历，再用 Mary K. Greer 标准塔罗生命灵数公式 (MM + DD + CC + YY)
  // 可完整覆盖 0/22 愚者 至 21 世界全部 22 张大阿尔卡纳
  const { solar } = resolveBirthCalendar(input);
  const y = solar.getYear();
  const m = solar.getMonth();
  const d = solar.getDay();
  const century = Math.floor(y / 100);
  const yearTwo = y % 100;

  const digitSum = (n: number) =>
    String(n)
      .split("")
      .reduce((acc, ch) => acc + Number(ch), 0);

  let total = m + d + century + yearTwo;
  // 若超过 99，先按十位+个位归约（例如 135 -> 13+5=18）
  while (total > 22) {
    if (total >= 100) {
      total = Math.floor(total / 10) + (total % 10);
    } else {
      total = digitSum(total);
    }
  }

  const pNum = total; // 1..22
  let sNum = pNum;
  while (sNum > 9) {
    sNum = digitSum(sNum);
  }

  const pIdx = pNum === 22 ? 0 : pNum;
  const sIdx = sNum === 22 ? 0 : sNum;

  return {
    personalityCard: MAJOR_ARCANA[pIdx] || MAJOR_ARCANA[1],
    soulCard: MAJOR_ARCANA[sIdx] || MAJOR_ARCANA[1],
    sumDigits: pNum,
  };
}
