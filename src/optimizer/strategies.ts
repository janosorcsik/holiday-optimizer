/** Egy keresési menet célsávja és súlyai; lásd `runValue` és `searchPlan`. */
export interface Phase {
  min: number;
  max: number;
  bonus: number;
  step: number;
  holidayBonus?: number;
  period: number;
  gap: number;
}

export interface Strategy {
  label: string;
  hint: string;
  /** Egymás után futó menetek; a `share` a keret addig elkölthető része. */
  phases: (Phase & { share: number })[];
}

export type StrategyKey =
  | "balanced"
  | "longWeekends"
  | "miniBreaks"
  | "weekLong"
  | "extended";

const LONG_WEEKEND: Phase = {
  min: 3,
  max: 4,
  bonus: 6,
  step: 6.5,
  holidayBonus: 1,
  period: 1,
  gap: 0,
};

/**
 * A `step` a célsávon belüli minden további nap értéke. A hosszú hétvégéknél
 * kevesebb, mint egy új hétvége (7), így két szabit nem tesz egymás mellé. A
 * `holidayBonus` az ünnepi hosszú hétvége melletti szabié: ezzel 1 szabiból
 * 4 nap többet ér, mint 1 szabiból 3 nap egy sima hétvégén.
 */
export const STRATEGIES: Record<StrategyKey, Strategy> = {
  balanced: {
    label: "Kiegyensúlyozott",
    hint: "Hosszú és rövid is",
    phases: [
      {
        share: 0.5,
        min: 7,
        max: 15,
        bonus: 10,
        step: 2,
        period: 4,
        gap: 14,
      },
      { share: 1, ...LONG_WEEKEND },
    ],
  },
  longWeekends: {
    label: "Hosszú hétvégék",
    hint: "3–4 napos szünetek",
    phases: [{ share: 1, ...LONG_WEEKEND }],
  },
  miniBreaks: {
    label: "Mini szünetek",
    hint: "5–6 napos szünetek",
    phases: [
      { share: 1, min: 5, max: 6, bonus: 8, step: 2, period: 2, gap: 7 },
    ],
  },
  weekLong: {
    label: "Egyhetes szünetek",
    hint: "7–9 napos szünetek",
    phases: [
      { share: 1, min: 7, max: 9, bonus: 10, step: 2, period: 2, gap: 7 },
    ],
  },
  extended: {
    label: "Hosszú szabadság",
    hint: "10–15 napos szünetek",
    phases: [
      { share: 1, min: 10, max: 15, bonus: 14, step: 2, period: 3, gap: 14 },
    ],
  },
};

export const STRATEGY_KEYS = Object.keys(STRATEGIES) as StrategyKey[];

export const isStrategyKey = (value: unknown): value is StrategyKey =>
  typeof value === "string" && Object.hasOwn(STRATEGIES, value);

export const DEFAULT_STRATEGY: StrategyKey = "balanced";

/**
 * A választott stratégia, vagy ha az most nem megvalósítható (`misfit`), az
 * első, ami igen. Ha egyik sem az, marad a választott.
 */
export function usableStrategy(
  results: Partial<Record<StrategyKey, { misfit: string | null }>> | null,
  selected: StrategyKey,
): StrategyKey {
  if (!results?.[selected]?.misfit) return selected;
  return STRATEGY_KEYS.find((key) => !results[key]?.misfit) ?? selected;
}

/** Ennél rövidebb szabad blokk nem számít szünetnek. */
export const MIN_BREAK = 3;
