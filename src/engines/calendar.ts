import { Lunar, Solar, type LunarInstance, type SolarInstance } from "lunar-javascript";
import type { BirthInput } from "./types.js";

export interface ResolvedCalendar {
  solar: SolarInstance;
  lunar: LunarInstance;
  solarDate: Date;
  adjustedDay: boolean;
  clampedDayNote?: string;
}

/**
 * Safely converts BirthInput (solar or lunar) into validated Solar & Lunar instances.
 * Prevents crashes on 29-day lunar months (when day=30) or invalid solar dates (e.g. Feb 30).
 */
export function resolveBirthCalendar(input: BirthInput): ResolvedCalendar {
  const safeYear = Math.min(2099, Math.max(1901, Math.floor(input.year || 1995)));
  const safeMonth = Math.min(12, Math.max(1, Math.floor(input.month || 1)));
  const rawDay = Math.min(31, Math.max(1, Math.floor(input.day || 1)));
  const safeHour = Math.min(23, Math.max(0, Math.floor(input.hour ?? 10)));
  const safeMinute = Math.min(59, Math.max(0, Math.floor(input.minute ?? 0)));

  let solar: SolarInstance;
  let lunar: LunarInstance;
  let clampedDayNote: string | undefined;

  if (input.calendar === "lunar") {
    let dayTry = Math.min(30, rawDay);
    while (dayTry >= 28) {
      try {
        lunar = Lunar.fromYmdHms(safeYear, safeMonth, dayTry, safeHour, safeMinute, 0);
        solar = lunar.getSolar();
        if (dayTry !== rawDay) {
          clampedDayNote = `该农历月为小月（${dayTry}天），已自动校准为${dayTry}日`;
        }
        return {
          solar,
          lunar,
          solarDate: new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay(), safeHour, safeMinute, 0),
          adjustedDay: dayTry !== rawDay,
          clampedDayNote,
        };
      } catch {
        dayTry -= 1;
      }
    }
    // Fallback for days 1..27
    lunar = Lunar.fromYmdHms(safeYear, safeMonth, Math.min(27, rawDay), safeHour, safeMinute, 0);
    solar = lunar.getSolar();
    return {
      solar,
      lunar,
      solarDate: new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay(), safeHour, safeMinute, 0),
      adjustedDay: false,
    };
  }

  const maxSolarDay = new Date(safeYear, safeMonth, 0).getDate();
  const safeDay = Math.min(maxSolarDay, rawDay);
  if (safeDay !== rawDay) {
    clampedDayNote = `${safeYear}年${safeMonth}月共${maxSolarDay}天，已自动校准为${safeDay}日`;
  }
  solar = Solar.fromYmdHms(safeYear, safeMonth, safeDay, safeHour, safeMinute, 0);
  lunar = solar.getLunar();

  return {
    solar,
    lunar,
    solarDate: new Date(solar.getYear(), solar.getMonth() - 1, solar.getDay(), safeHour, safeMinute, 0),
    adjustedDay: safeDay !== rawDay,
    clampedDayNote,
  };
}
