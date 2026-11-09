import { STRATEGIES } from "../optimizer/strategies.js";

export default function StrategyPicker({ value, stats, onChange }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="sr-only">Stratégia</legend>
      {Object.entries(STRATEGIES).map(([key, s]) => (
        <label key={key} className="flex cursor-pointer items-start gap-3">
          <input
            type="radio"
            name="strategy"
            checked={key === value}
            onChange={() => onChange(key)}
            className="mt-1 size-4"
          />
          <span className="flex-1">
            <span className="block font-medium">{s.label}</span>
            <span className="block text-sm text-foreground-secondary">
              {s.hint}
            </span>
          </span>
          <span className="text-right text-sm text-foreground-secondary tabular-nums">
            +{stats[key].gain} nap
          </span>
        </label>
      ))}
    </fieldset>
  );
}
