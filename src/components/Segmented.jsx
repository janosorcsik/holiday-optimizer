import { m } from "framer-motion";

/** @type {import("framer-motion").Transition} */
const SPRING = { type: "spring", duration: 0.3, bounce: 0 };

export default function Segmented({ id, value, options, onChange, label }) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex flex-wrap rounded-lg bg-white/5 p-0.5"
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            data-active={active || undefined}
            onClick={() => onChange(o.value)}
            className="relative rounded-md px-3 py-2 text-sm text-foreground-subtle tabular-nums transition-[color,scale] duration-150 ease-out hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground data-active:text-foreground motion-safe:active:scale-96"
          >
            {active && (
              <m.span
                layoutId={id}
                className="absolute inset-0 rounded-md bg-white/10"
                transition={SPRING}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
