import { m } from "framer-motion";
import { STRATEGIES } from "../optimizer/strategies.js";

/** @type {import("framer-motion").Transition} */
const SPRING = { type: "spring", duration: 0.3, bounce: 0 };

export default function StrategyPicker({ value, stats, onChange }) {
  return (
    <div
      role="radiogroup"
      aria-label="Stratégia"
      className="-mx-3 flex flex-col gap-1"
    >
      {Object.entries(STRATEGIES).map(([key, s]) => {
        const active = key === value;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={active}
            data-active={active || undefined}
            onClick={() => onChange(key)}
            className="relative flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-foreground-muted transition-[color,background-color,scale] duration-150 ease-out hover:text-foreground not-data-active:hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground data-active:text-foreground motion-safe:active:scale-96"
          >
            {active && (
              <m.span
                layoutId="strategy"
                className="absolute inset-0 rounded-lg bg-white/10"
                transition={SPRING}
              />
            )}
            <span className="relative min-w-0">
              <span className="block text-sm font-medium">{s.label}</span>
              <span className="block text-xs text-foreground-subtle">
                {s.hint}
              </span>
            </span>
            <span className="relative min-w-[3ch] shrink-0 text-right tabular-nums">
              <span className="block text-sm font-semibold text-foreground">
                +{stats[key].gain}
              </span>
              <span className="block text-xs text-foreground-subtle">
                {stats[key].breaks} szünet · {stats[key].totalDaysOff} nap
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
