import { useState } from "react";

import { numberFieldClass } from "./controls";

const show = (value: number | null) => (value === null ? "" : String(value));

/**
 * Szám mező, ami gépelés közben nem ugrál: üresen hagyható, és csak érvényes
 * számot ad tovább. Üresen hagyva a `required` mező nem változik, az
 * opcionális null-t ad.
 */
export default function NumberField(
  props: {
    value: number | null;
    min: number;
    max: number;
    placeholder?: string;
  } & (
    | { optional?: false; onChange: (value: number) => void }
    | { optional: true; onChange: (value: number | null) => void }
  ),
) {
  const { value, min, max, placeholder } = props;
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
      value={text}
      onChange={(e) => {
        const raw = e.target.value;
        setText(raw);
        if (raw === "") {
          if (props.optional) props.onChange(null);
          return;
        }
        const v = Math.floor(Number(raw));
        if (v >= min) props.onChange(Math.min(max, v));
      }}
      onBlur={() => setText(show(value))}
      className={numberFieldClass}
    />
  );
}
