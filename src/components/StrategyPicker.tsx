import type { Misfit } from "../optimizer/optimize";
import {
  STRATEGIES,
  STRATEGY_KEYS,
  type StrategyKey,
} from "../optimizer/strategies";
import type { OptimizerResults } from "../optimizer/worker";

const MISFIT: Record<Misfit, string> = {
  tooLong: "túl sok szabi",
  tooShort: "kevés a szabi",
};

export default function StrategyPicker({
  value,
  results,
  onChange,
}: {
  value: StrategyKey;
  results: OptimizerResults | null;
  onChange: (value: StrategyKey) => void;
}) {
  return (
    <fieldset className="-mx-3 flex flex-col gap-1">
      <legend className="sr-only">Stratégia</legend>
      {STRATEGY_KEYS.map((key) => {
        const s = STRATEGIES[key];
        const result = results?.[key];
        const stats = result?.stats;
        const misfit = result?.misfit ?? null;
        return (
          <label
            key={key}
            className="grid grid-cols-[auto_1fr_auto] gap-x-3 rounded-lg px-3 py-2 whitespace-nowrap tabular-nums transition-colors has-checked:bg-fill-strong has-enabled:cursor-pointer has-enabled:not-has-checked:hover:bg-fill has-disabled:cursor-not-allowed has-disabled:opacity-50"
          >
            <input
              type="radio"
              name="strategy"
              checked={key === value}
              disabled={misfit !== null}
              onChange={() => onChange(key)}
              className="row-span-2 mt-[calc((1lh-1rem)/2)] size-4"
            />
            <span className="font-semibold">{s.label}</span>
            <span className="text-right">{stats?.breaks ?? "–"} szünet</span>
            <span className="text-sm text-foreground-secondary">{s.hint}</span>
            <span className="text-right text-sm text-foreground-secondary">
              {misfit ? MISFIT[misfit] : `${stats?.longest ?? "–"} nap max.`}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
