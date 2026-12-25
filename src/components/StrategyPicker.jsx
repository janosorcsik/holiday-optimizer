import { STRATEGIES } from "../optimizer/strategies.js";

const MISFIT = {
  tooLong: "Ennyi szabi már csak hosszabb szünetekben férne el.",
  tooShort: "Ehhez kevés a szabi.",
};

export default function StrategyPicker({ value, results, onChange }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="sr-only">Stratégia</legend>
      {Object.entries(STRATEGIES).map(([key, s]) => {
        const result = results?.[key];
        const misfit = result?.misfit ?? null;
        return (
          <label
            key={key}
            className={`flex items-start gap-3 ${misfit ? "cursor-not-allowed text-foreground-subtle" : "cursor-pointer"}`}
          >
            <input
              type="radio"
              name="strategy"
              checked={key === value}
              disabled={misfit !== null}
              onChange={() => onChange(key)}
              className="mt-1 size-4"
            />
            <span className="flex-1">
              <span className="block font-medium">{s.label}</span>
              <span
                className={`block text-sm ${misfit ? "" : "text-foreground-secondary"}`}
              >
                {misfit ? MISFIT[misfit] : s.hint}
              </span>
              {result && !misfit && result.stats.breaks > 0 && (
                <span className="mt-0.5 block text-sm tabular-nums">
                  {result.stats.breaks} szünet, a leghosszabb{" "}
                  {result.stats.longest} nap
                </span>
              )}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
