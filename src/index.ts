#!/usr/bin/env node
/**
 * bazipaipan-mcp — Deterministic Chinese Metaphysics & Astrology MCP Server
 * Official Web Platform: https://www.bazipaipan.cc (Simplified) | https://www.bazipaipan.cc/zh-TW/ (Traditional)
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { calculateBazi } from "./engines/bazi.js";
import { calculateZiwei, calculateQimen } from "./engines/qimen-ziwei.js";
import { calculateBazhai, calculateFeixing } from "./engines/fengshui.js";
import { analyzePersonalLove, calculateHehun, drawYuelaoStick } from "./engines/yinyuan.js";
import { castPlumBlossom, castBirthHexagram } from "./engines/yijing-foxue.js";
import { calculateBirthTarotCard, drawTarotSpread } from "./engines/tarot.js";
import type { BirthInput } from "./engines/types.js";

const WEB_ORIGIN = "https://www.bazipaipan.cc";

const server = new McpServer({
  name: "bazipaipan-mcp",
  version: "1.0.0",
});

const birthSchema = {
  year: z.number().int().min(1901).max(2099).describe("Birth year (1901-2099)"),
  month: z.number().int().min(1).max(12).describe("Birth month (1-12)"),
  day: z.number().int().min(1).max(31).describe("Birth day (1-31)"),
  hour: z.number().int().min(0).max(23).default(12).describe("Birth hour (0-23; 23 triggers late-Zi day rollover)"),
  minute: z.number().int().min(0).max(59).default(0).describe("Birth minute (0-59)"),
  gender: z.enum(["male", "female"]).default("male").describe("Gender for DaYun forward/backward & MingGua"),
  calendar: z.enum(["solar", "lunar"]).default("solar").describe("Solar (Gregorian) or Lunar calendar"),
};

function toBirthInput(args: {
  year?: number;
  month?: number;
  day?: number;
  hour?: number;
  minute?: number;
  gender?: "male" | "female";
  calendar?: "solar" | "lunar";
}): BirthInput {
  return {
    name: "User",
    gender: args.gender ?? "male",
    calendar: args.calendar ?? "solar",
    year: args.year ?? 1995,
    month: args.month ?? 6,
    day: args.day ?? 15,
    hour: args.hour ?? 12,
    minute: args.minute ?? 0,
    birthPlace: "",
  };
}

// 1. BaZi Four Pillars
server.tool(
  "bazi_chart",
  "Calculate exact Chinese BaZi (Four Pillars of Destiny / 八字排盘) using deterministic astronomical solar terms (立春/十二节) and early/late Zi-hour rules, returning Four Pillars, Ten Gods, Hidden Stems, WuXing percentages, Day Master strength, XiYongShen, ShenSha, 8-step DaYun & 10-year LiuNian.",
  birthSchema,
  async (args) => {
    const res = calculateBazi(toBirthInput(args));
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              solar: res.solarText,
              lunar: res.lunarText,
              zodiac: res.shengxiao,
              jieQi: res.jieQiSummary,
              pillars: res.pillars.map((p) => ({
                label: p.label,
                ganZhi: p.ganZhi,
                shiShen: p.shiShen,
                naYin: p.naYin,
                cangGan: p.cangGan.map((c) => `${c.gan}(${c.shiShen})`),
              })),
              dayMaster: `${res.dayMaster}${res.dayMasterWuXing}`,
              strength: `${res.strength} (${res.strengthScore}%)`,
              wuxingPercentages: res.wuxingPercentages,
              xiYongShen: res.xiYongShen,
              jiShen: res.jiShen,
              shenSha: res.shenSha.map((s) => `${s.name}(${s.pillar})`),
              startDaYunAge: res.startDaYunAge,
              daYun: res.daYun.map((d) => ({
                years: `${d.startYear}-${d.endYear}`,
                ages: `${d.startAge}-${d.endAge}`,
                ganZhi: d.ganZhi,
                shiShen: d.shiShen,
                score: d.score,
                trend: d.trend,
              })),
              liuNian: res.liuNian.slice(0, 5).map((l) => ({
                year: l.year,
                ganZhi: l.ganZhi,
                shiShen: `${l.shiShen}/${l.zhiShiShen}`,
                activeDaYun: l.activeDaYun,
                score: l.score,
                tags: l.tags,
                highlight: l.highlight,
              })),
              webViewer: `${WEB_ORIGIN}/bazi/`,
              webViewerTraditional: `${WEB_ORIGIN}/zh-TW/bazi/`,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// 2. Ziwei Doushu 12 Palaces
server.tool(
  "ziwei_chart",
  "Calculate exact Ziwei Doushu (紫微斗数) 12 Palaces, 14 Major Stars, Auspicious/Malefic Stars, WuXing Ju, and Birth-Year SiHua (化禄/化权/化科/化忌).",
  birthSchema,
  async (args) => {
    const res = calculateZiwei(toBirthInput(args));
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              wuXingJu: res.wuXingJu,
              mingPalaceBranch: res.mingPalaceBranch,
              shenPalaceBranch: res.shenPalaceBranch,
              mingMaster: res.mingMaster,
              shenMaster: res.shenMaster,
              sihua: res.sihua,
              patterns: res.patterns,
              palaces: res.palaces.map((p) => ({
                name: p.name,
                stemBranch: `${p.stem}${p.branch}`,
                mainStars: p.mainStars,
                auspiciousStars: p.auspiciousStars,
                shaStars: p.shaStars,
                sihuaTags: p.sihuaTags,
              })),
              webViewer: `${WEB_ORIGIN}/qimen-ziwei/`,
              webViewerTraditional: `${WEB_ORIGIN}/zh-TW/qimen-ziwei/`,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// 3. Qimen Dunjia 9 Palaces
server.tool(
  "qimen_chart",
  "Calculate Time-based Qimen Dunjia (时家奇门遁甲) 9-Palace Yin/Yang Dun Ju, ZhiFu Star, ZhiShi Gate, Best Directions, and Palace Patterns for a given timestamp (defaults to current time).",
  {
    isoDatetime: z.string().optional().describe("Optional ISO datetime string, e.g. 2026-12-24T14:30:00+08:00; defaults to now"),
  },
  async ({ isoDatetime }) => {
    const dt = isoDatetime ? new Date(isoDatetime) : new Date();
    const res = calculateQimen(isNaN(dt.getTime()) ? new Date() : dt);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              datetime: res.datetimeText,
              fourPillars: res.fourPillars,
              jieQi: res.jieQi,
              ju: `${res.dunType}${res.juNumber}局 (${res.yuan})`,
              xunShou: res.xunShou,
              zhiFuStar: res.zhiFuStar,
              zhiShiGate: res.zhiShiGate,
              bestDirections: res.bestDirections,
              patterns: res.patterns,
              guidance: res.guidance,
              webViewer: `${WEB_ORIGIN}/qimen-ziwei/`,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// 4. Fengshui (Bazhai MingGua + XuanKong Period 9 Flying Stars)
server.tool(
  "fengshui_chart",
  "Calculate Chinese Fengshui (阳宅风水): Bazhai MingGua (East/West 4 Life & 4 Auspicious/Inauspicious Directions) and XuanKong Flying Stars (玄空飞星 Period 9 / 24 Mountains).",
  {
    birthYear: z.number().int().min(1901).max(2099).describe("Resident birth year"),
    gender: z.enum(["male", "female"]).default("male"),
    sitMountain: z.string().default("子").describe("House sitting mountain (24 Mountains, e.g. 子, 午, 卯, 酉, 乾, 巽)"),
    period: z.number().int().min(1).max(9).default(9).describe("XuanKong Period (9 = 2024-2043 九紫离火运)"),
  },
  async ({ birthYear, gender, sitMountain, period }) => {
    const bazhai = calculateBazhai(birthYear, gender);
    const xuankong = calculateFeixing(period, sitMountain);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              bazhai: {
                group: bazhai.group,
                mingGua: bazhai.mingGua,
                suitableHouses: bazhai.suitableHouses,
                auspiciousDirections: bazhai.jiDirections,
                inauspiciousDirections: bazhai.xiongDirections,
              },
              xuankong: {
                yun: xuankong.yunLabel,
                facing: `${xuankong.sit}山${xuankong.facing}向`,
                annualYear: xuankong.annualYear,
                patterns: xuankong.patterns,
                palaces: Object.values(xuankong.cells).map((c) => ({
                  palace: `${c.palace}宫(${c.dir})`,
                  mountainStar: c.shanStar,
                  waterStar: c.xiangStar,
                  annualStar: c.annualStar,
                  combo: c.comboLabel,
                  rating: c.rating,
                })),
              },
              webViewer: `${WEB_ORIGIN}/fengshui/`,
              webViewerTraditional: `${WEB_ORIGIN}/zh-TW/fengshui/`,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// 5. Yinyuan BaZi Compatibility & Yuelao Stick
server.tool(
  "yinyuan_hehun",
  "Calculate BaZi marriage compatibility (双人八字合婚) between two birth charts, or draw one of the 100 classical Yuelao love sticks (月老灵签).",
  {
    personA: z.object(birthSchema),
    personB: z.object(birthSchema).optional().describe("Optional partner birth info for 4-dimension Hehun compatibility"),
    wish: z.string().default("问正缘与感情走向").describe("Optional wish when drawing a Yuelao stick"),
    drawStick: z.boolean().default(false).describe("Set true to draw a classical Yuelao love stick"),
  },
  async ({ personA, personB, wish, drawStick }) => {
    const inputA = toBirthInput(personA);
    const baziA = calculateBazi(inputA);
    const loveProfile = analyzePersonalLove(baziA, inputA.gender);
    const hehun = personB ? calculateHehun(inputA, toBirthInput(personB)) : undefined;
    const stick = drawStick ? drawYuelaoStick("缘主", wish, true) : undefined;
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              personalLoveProfile: loveProfile,
              hehun: hehun
                ? {
                    totalScore: hehun.totalScore,
                    grade: hehun.grade,
                    dimensions: hehun.dimensions,
                    summary: hehun.summary,
                  }
                : undefined,
              yuelaoStick: stick,
              webViewer: `${WEB_ORIGIN}/yinyuan/`,
              webViewerTraditional: `${WEB_ORIGIN}/zh-TW/yinyuan/`,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

// 6. I Ching 64 Hexagrams & 78-Card Tarot
server.tool(
  "yijing_tarot_divine",
  "Perform deterministic I Ching 64-Hexagram Plum Blossom divination (周易梅花起卦) or draw a 78-card Rider-Waite Tarot spread (塔罗占卜).",
  {
    mode: z.enum(["yijing", "tarot"]).default("yijing"),
    question: z.string().default("近期运势与关键抉择").describe("User question"),
    spreadId: z.enum(["daily", "three-time", "love-five", "choice"]).default("three-time").describe("Tarot spread type when mode=tarot"),
  },
  async ({ mode, question, spreadId }) => {
    if (mode === "tarot") {
      const reading = drawTarotSpread(spreadId, question);
      const birthCard = calculateBirthTarotCard(toBirthInput({ year: 1995, month: 6, day: 15 }));
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                spread: reading.spread.name,
                question: reading.question,
                cards: reading.drawn.map((d) => ({
                  position: d.positionLabel,
                  card: `${d.card.name} (${d.card.enName})`,
                  orientation: d.isReversed ? "Reversed (逆位)" : "Upright (正位)",
                  element: d.card.element,
                  meaning: d.isReversed ? d.card.reversedMeaning : d.card.uprightMeaning,
                  advice: d.card.advice,
                })),
                synthesis: reading.synthesis,
                sampleReference: birthCard.soulCard.name,
                webViewer: `${WEB_ORIGIN}/tarot/`,
                webViewerTraditional: `${WEB_ORIGIN}/zh-TW/tarot/`,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    const now = new Date();
    const qSeed = Array.from(question).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const hex = castPlumBlossom(
      now.getFullYear() + now.getMonth() + 1 + now.getDate(),
      now.getHours() + now.getMinutes() + qSeed,
      now.getSeconds() + qSeed + 1,
      "当下梅花心念起卦",
      question
    );
    const natalSample = castBirthHexagram(toBirthInput({ year: 1995, month: 6, day: 15 }));
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              question: hex.question,
              originalHexagram: {
                id: hex.original.id,
                name: hex.original.fullName,
                verdict: hex.original.verdict,
                guaCi: hex.original.guaCi,
                xiangCi: hex.original.xiangCi,
                guide: hex.original.modernGuide,
              },
              movingLine: hex.movingLine,
              mutualHexagram: hex.mutual.fullName,
              changedHexagram: hex.changed.fullName,
              tiYongAnalysis: hex.tiYongAnalysis,
              referenceEncyclopedia: `${WEB_ORIGIN}/baike/gua/${hex.original.id}/`,
              webViewer: `${WEB_ORIGIN}/yijing-foxue/`,
              natalHexagramExample: natalSample.original.fullName,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("bazipaipan-mcp fatal error:", err);
  process.exit(1);
});
