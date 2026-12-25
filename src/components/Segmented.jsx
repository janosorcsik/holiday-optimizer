/** @param {{ label: string, value: number, options: number[], onChange: (value: number) => void }} props */
export default function Segmented({ label, value, options, onChange }) {
  return (
    <fieldset className="flex rounded-lg bg-fill p-0.5">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label
          key={option}
          className="relative flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-md px-4 text-base font-medium tabular-nums transition-colors not-has-checked:hover:bg-fill not-dark:has-checked:bg-background has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-sys-blue dark:has-checked:bg-fill-strong"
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
