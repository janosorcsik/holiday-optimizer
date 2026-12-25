/**
 * A `step` a célsávon belüli minden további nap értéke. A hosszú hétvégéknél
 * kevesebb, mint egy új hétvége (7), így két szabit nem tesz egymás mellé. A
 * `holidayBonus` az ünnepi hosszú hétvége melletti szabié: ezzel 1 szabiból
 * 4 nap többet ér, mint 1 szabiból 3 nap egy sima hétvégén.
 */
export const STRATEGIES = {
  balanced: {
    label: "Kiegyensúlyozott",
    hint: "A keret fele egy hosszabb szabadságra, a többi hosszú hétvégékre.",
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
      {
        share: 1,
        min: 3,
        max: 4,
        bonus: 6,
        step: 6.5,
        holidayBonus: 1,
        period: 1,
        gap: 0,
      },
    ],
  },
  longWeekends: {
    label: "Hosszú hétvégék",
    hint: "Minél több 3–4 napos hosszú hétvége, egy-egy péntek vagy hétfő kivételével.",
    min: 3,
    max: 4,
    bonus: 6,
    step: 6.5,
    holidayBonus: 1,
    period: 1,
    gap: 0,
  },
  miniBreaks: {
    label: "Mini szünetek",
    hint: "5–6 napos szünetek, köztük legalább egy hét kihagyással.",
    min: 5,
    max: 6,
    bonus: 8,
    step: 2,
    period: 2,
    gap: 7,
  },
  weekLong: {
    label: "Egyhetes szünetek",
    hint: "7–9 napos szünetek, köztük legalább egy hét kihagyással.",
    min: 7,
    max: 9,
    bonus: 10,
    step: 2,
    period: 2,
    gap: 7,
  },
  extended: {
    label: "Hosszú szabadság",
    hint: "Kevesebb, de 10–15 napos szünet, köztük legalább két hét kihagyással.",
    min: 10,
    max: 15,
    bonus: 14,
    step: 2,
    period: 3,
    gap: 14,
  },
};

export function strategyPhases(strategy) {
  return strategy.phases ?? [{ share: 1, ...strategy }];
}

export const DEFAULT_STRATEGY = "balanced";

/**
 * A választott stratégia, vagy ha az most nem megvalósítható (`misfit`), az
 * első, ami igen. Ha egyik sem az, marad a választott.
 * @param {Record<string, { misfit: string | null }> | null} results
 * @param {string} selected
 */
export function usableStrategy(results, selected) {
  if (!results || !results[selected]?.misfit) return selected;
  return (
    Object.keys(STRATEGIES).find((key) => !results[key]?.misfit) ?? selected
  );
}

/** Ennél rövidebb szabad blokk nem számít szünetnek. */
export const MIN_BREAK = 3;

export function breakType(length) {
  if (length >= 10) return "Hosszú szabadság";
  if (length >= 7) return "Egyhetes szünet";
  if (length >= 5) return "Mini szünet";
  return "Hosszú hétvége";
}
