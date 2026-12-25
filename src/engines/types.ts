export interface BirthInput {
  name: string;
  gender: "male" | "female";
  calendar: "solar" | "lunar";
  year: number;
  month: number;
  day: number;
  hour: number; // 0-23
  minute: number; // 0-59
  birthPlace?: string;
}

export const DEFAULT_BIRTH_INPUT: BirthInput = {
  name: "",
  gender: "male",
  calendar: "solar",
  year: 1995,
  month: 6,
  day: 15,
  hour: 10,
  minute: 30,
  birthPlace: "北京",
};

const STORAGE_KEY = "po18_life_chart_profile_v1";

export function saveBirthProfile(input: BirthInput): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(input));
  } catch {
    // ignore storage errors
  }
}

export function loadBirthProfile(): BirthInput | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BirthInput>;
    if (
      typeof parsed.year === "number" &&
      typeof parsed.month === "number" &&
      typeof parsed.day === "number"
    ) {
      return {
        ...DEFAULT_BIRTH_INPUT,
        ...parsed,
      };
    }
    return null;
  } catch {
    return null;
  }
}
