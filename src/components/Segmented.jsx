const STEPS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export default function Segmented({ value, options, onChange, label }) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex rounded-lg bg-fill p-0.5"
      onKeyDown={(e) => {
        const step = STEPS[e.key];
        if (!step) return;
        e.preventDefault();
        const index = options.findIndex((o) => o.value === value);
        const next = (index + step + options.length) % options.length;
        onChange(options[next].value);
        /** @type {HTMLElement} */ (e.currentTarget.children[next]).focus();
      }}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            data-active={active || undefined}
            onClick={() => onChange(o.value)}
            className="min-h-11 flex-1 cursor-pointer rounded-md px-4 py-2 text-base font-medium text-foreground tabular-nums transition-colors duration-150 ease-out not-data-active:hover:bg-fill data-active:bg-background dark:data-active:bg-fill-strong"
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
