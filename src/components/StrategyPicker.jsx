import { STRATEGIES } from "../optimizer/strategies.js";

const MISFIT = {
  tooLong: "túl sok szabi",
  tooShort: "kevés a szabi",
};

export default function StrategyPicker({ value, results, onChange }) {
  return (
    <fieldset className="-mx-3 flex flex-col gap-1">
      <legend className="sr-only">Stratégia</legend>
      {Object.entries(STRATEGIES).map(([key, s]) => {
        const { stats, misfit = null } = results?.[key] ?? {};
        return (
          <label
            key={key}
            className="grid grid-cols-[auto_1fr_auto] gap-x-3 rounded-lg px-3 py-2.5 whitespace-nowrap tabular-nums transition-colors duration-150 ease-out has-checked:bg-fill has-enabled:cursor-pointer has-enabled:not-has-checked:hover:bg-fill/50 has-disabled:cursor-not-allowed has-disabled:text-foreground-subtle"
          >
            <input
              type="radio"
              name="strategy"
              checked={key === value}
              disabled={misfit !== null}
              onChange={() => onChange(key)}
              className="row-span-2 mt-1 size-4"
            />
            <span className="font-medium">{s.label}</span>
            <span className="text-right">{stats?.breaks ?? "–"} szünet</span>
            <span className="text-sm text-foreground-secondary">{s.hint}</span>
            <span className="text-right text-sm text-foreground-secondary">
              {MISFIT[misfit] ?? `${stats?.longest ?? "–"} nap max.`}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
