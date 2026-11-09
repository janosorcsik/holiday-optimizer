import { useState } from "react";

import { fieldClass } from "./controls.js";

export const BUDGET_MAX = 45;

const show = (value) => (value === null ? "" : String(value));

/**
 * Szám mező, ami gépelés közben nem ugrál: üresen hagyható, és csak érvényes
 * számot ad tovább. `allowEmpty` esetén az üres érték null-t jelent.
 * @param {{ value: number | null, min: number, max: number, placeholder?: string, allowEmpty?: boolean, onChange: (value: number | null) => void }} props
 */
function NumberField({
  value,
  min,
  max,
  placeholder,
  allowEmpty = false,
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

export default function Budget({
  budget,
  stats,
  onChange,
  maxPerMonth,
  monthLimit,
  onMaxPerMonth,
}) {
  const planable = Math.max(0, stats.planned + stats.remaining);
  return (
    <div className="flex flex-col gap-3">
      <label className="flex items-center justify-between gap-4">
        Hány nap szabid van idén?
        <NumberField
          value={budget}
          min={0}
          max={BUDGET_MAX}
          onChange={(value) => onChange(value ?? 0)}
        />
      </label>
      <label className="flex items-center justify-between gap-4">
        <span>
          Egy hónapban legfeljebb
          <span className="block text-sm text-foreground-secondary">
            Üresen hagyva nincs korlát.
          </span>
        </span>
        <NumberField
          value={maxPerMonth}
          min={1}
          max={monthLimit}
          placeholder="—"
          allowEmpty
          onChange={onMaxPerMonth}
        />
      </label>
      <p className="text-sm text-foreground-secondary">
        Kivettél {stats.booked} napot, még {planable} tervezhető.
        {stats.booked > budget && (
          <span className="text-negative">
            {" "}
            A kereted {stats.booked - budget} nappal túl van lépve.
          </span>
        )}
      </p>
    </div>
  );
}
