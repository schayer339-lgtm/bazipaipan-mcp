# bazipaipan-mcp — Deterministic Chinese Metaphysics & BaZi Astrology MCP Server

[![Website](https://img.shields.io/badge/Web%20App-bazipaipan.cc-d8b467?style=flat-square)](https://www.bazipaipan.cc)
[![Traditional Chinese](https://img.shields.io/badge/%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-zh--TW-7c5cff?style=flat-square)](https://www.bazipaipan.cc/zh-TW/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

> **Stop letting LLMs hallucinate Chinese Four Pillars (BaZi) and lunar calendars.**  
> `bazipaipan-mcp` gives Claude, Cursor, Windsurf, Cline, and Antigravity **deterministic, astronomically accurate** calculation engines for **6 Chinese & Eastern metaphysics systems** — powered by [Bazipaipan (人生命盘 / 人生命盤)](https://www.bazipaipan.cc).

- **简体中文完整网页版（免下载免费）**：[https://www.bazipaipan.cc/bazi/](https://www.bazipaipan.cc/bazi/)
- **繁體中文台灣/香港/新馬專版**：[https://www.bazipaipan.cc/zh-TW/bazi/](https://www.bazipaipan.cc/zh-TW/bazi/)
- **60 甲子日柱 / 64 卦 / 78 塔羅 / 100 月老靈籤百科**：[https://www.bazipaipan.cc/baike/](https://www.bazipaipan.cc/baike/)

---

## Why `bazipaipan-mcp`?

LLMs routinely miscalculate Chinese solar-term boundaries (e.g., treating Lunar New Year instead of **LiChun / 立春** as the BaZi year change, or mishandling the **23:00–23:59 Late-Zi hour / 晚子时** day rollover). `bazipaipan-mcp` computes every pillar, star, palace, flying star, hexagram, and tarot spread deterministically in TypeScript so your AI assistant can focus purely on insightful interpretation.

### 6 Built-in MCP Tools

| Tool Name | System | What It Calculates Deterministically |
| :--- | :--- | :--- |
| `bazi_chart` | **四柱八字 (BaZi)** | Solar/Lunar conversion (1901–2099), exact LiChun & 12 Solar Terms, Early/Late Zi-hour rollover, Four Pillars, Ten Gods, Hidden Stems, WuXing %, Day Master Strength, XiYongShen, 8-step DaYun & LiuNian |
| `ziwei_chart` | **紫微斗数 (Ziwei Doushu)** | 12 Palaces, 14 Major Stars, Auspicious/Malefic Stars, WuXing Ju, Birth-Year SiHua (禄权科忌) |
| `qimen_chart` | **奇门遁甲 (Qimen Dunjia)** | Time-based Yin/Yang Dun 9-Palace Ju, ZhiFu Star, ZhiShi Gate, Best Action Directions |
| `fengshui_chart` | **阳宅风水 (Fengshui)** | Bazhai MingGua (East/West 4 Life) + XuanKong Flying Stars (Period 9 / 2024–2043 + Annual overlay) |
| `yinyuan_hehun` | **月老姻缘合婚 (Compatibility)** | 4-Dimension Double BaZi Marriage Compatibility + 100 Classical Yuelao Love Sticks |
| `yijing_tarot_divine` | **周易六十四卦 & 78张塔罗** | I Ching Plum Blossom Divination (Original/Mutual/Changed Hexagram) & 78-Card Rider-Waite Tarot Spreads |

---

## Quick Start (Claude Desktop / Cursor / Windsurf / Antigravity)

Add to your MCP configuration (`claude_desktop_config.json` or `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "bazipaipan": {
      "command": "npx",
      "args": ["-y", "bazipaipan-mcp"]
    }
  }
}
```

### Local Development

```bash
npm install
npm run build
npm start
```

---

## Interactive Web Charts & Full Encyclopedia

For visual charts, interactive 12-palace Ziwei clicking, DaYun fortune curves, and daily master case studies, visit:

- [Online BaZi Four Pillars Calculator (在线八字排盘)](https://www.bazipaipan.cc/bazi/)
- [Traditional Chinese BaZi & Ziwei (繁體八字排盤與紫微斗數)](https://www.bazipaipan.cc/zh-TW/)
- [Daily Anonymized Master Case Studies (每日典型命盘案例)](https://www.bazipaipan.cc/cases/)
- [60 Jiazi Day Pillars Encyclopedia (六十甲子日柱大全)](https://www.bazipaipan.cc/baike/rizhu/)

## License

MIT © [Bazipaipan.cc](https://www.bazipaipan.cc)
