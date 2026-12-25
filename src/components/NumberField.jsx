import { useState } from "react";

import { fieldClass } from "./controls.js";

const show = (value) => (value === null ? "" : String(value));

/**
 * Szám mező, ami gépelés közben nem ugrál: üresen hagyható, és csak érvényes
 * számot ad tovább. `allowEmpty` esetén az üres érték null-t jelent.
 * @param {{ value: number | null, min: number, max: number, placeholder?: string, allowEmpty?: boolean, label?: string, invalid?: boolean, onChange: (value: number | null) => void }} props
 */
export default function NumberField({
  value,
  min,
  max,
  placeholder,
  allowEmpty = false,
  label,
  invalid = false,
  onChange,
}) {
  const [text, setText] = useState(show(value));
  const [prev, setPrev] = useState(value);
  if (value !== prev) {
    setPrev(value);
    setText(show(value));
  }
  return (
    <input
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      placeholder={placeholder}
      aria-label={label}
      aria-invalid={invalid || undefined}
      value={text}
      onChange={(e) => {
        const raw = e.target.value;
        setText(raw);
        if (raw === "") {
          if (allowEmpty) onChange(null);
          return;
        }
        const v = Math.floor(Number(raw));
        if (Number.isFinite(v)) onChange(Math.max(min, Math.min(max, v)));
      }}
      onBlur={() => setText(show(value))}
      className={fieldClass}
    />
  );
}
