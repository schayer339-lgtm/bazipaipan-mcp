declare module "lunar-javascript" {
  export interface JieQiObj {
    getName(): string;
    getSolar(): SolarInstance;
  }

  export interface DaYunInstance {
    getStartYear(): number;
    getEndYear(): number;
    getStartAge(): number;
    getEndAge(): number;
    getGanZhi(): string;
  }

  export interface YunInstance {
    isForward(): boolean;
    getStartYear(): number;
    getDaYun(n?: number): DaYunInstance[];
  }

  export interface EightCharInstance {
    setSect(sect: number): void;
    getYear(): string;
    getMonth(): string;
    getDay(): string;
    getTime(): string;
    getYearGan(): string;
    getYearZhi(): string;
    getMonthGan(): string;
    getMonthZhi(): string;
    getDayGan(): string;
    getDayZhi(): string;
    getTimeGan(): string;
    getTimeZhi(): string;
    getYearNaYin(): string;
    getMonthNaYin(): string;
    getDayNaYin(): string;
    getTimeNaYin(): string;
    getYearDiShi(): string;
    getMonthDiShi(): string;
    getDayDiShi(): string;
    getTimeDiShi(): string;
    getYearXunKong(): string;
    getMonthXunKong(): string;
    getDayXunKong(): string;
    getTimeXunKong(): string;
    getYun(gender: number, sect?: number): YunInstance;
  }

  export interface LunarInstance {
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getYearGan(): string;
    getYearZhi(): string;
    getYearInGanZhi(): string;
    getMonthInChinese(): string;
    getDayInChinese(): string;
    getYearShengXiaoByLiChun(): string;
    getSolar(): SolarInstance;
    getEightChar(): EightCharInstance;
    getJieQiTable(): Record<string, SolarInstance>;
    getPrevJie(wholeDay?: boolean): JieQiObj;
    getNextJie(wholeDay?: boolean): JieQiObj;
    getPrevJieQi(wholeDay?: boolean): JieQiObj;
  }

  export interface SolarInstance {
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getHour(): number;
    getMinute(): number;
    getXingZuo(): string;
    getLunar(): LunarInstance;
  }

  export const Solar: {
    fromYmdHms(year: number, month: number, day: number, hour: number, minute: number, second: number): SolarInstance;
  };

  export const Lunar: {
    fromYmdHms(year: number, month: number, day: number, hour: number, minute: number, second: number): LunarInstance;
  };
}
