/**
 * Kívül ugyanolyan magas, mint a többi vezérlő; a belső gombok 2 ponttal kisebbek.
 */
export default function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: T[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex rounded-lg bg-fill p-0.5">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label
          key={option}
          className="relative flex h-10 flex-1 cursor-pointer items-center justify-center rounded-md px-3 text-base font-semibold tabular-nums transition-colors not-has-checked:text-foreground-secondary not-has-checked:hover:bg-fill not-has-checked:hover:text-foreground has-checked:bg-field has-checked:inset-ring has-checked:inset-ring-border has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent dark:has-checked:bg-field-hover pointer-fine:h-8"
        >
          <input
            type="radio"
            name={label}
            checked={option === value}
            onChange={() => onChange(option)}
            className="sr-only"
          />
          {option}
        </label>
      ))}
    </fieldset>
  );
}
