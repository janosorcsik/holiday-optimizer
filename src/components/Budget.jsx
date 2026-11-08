import { useState } from "react";
import Chip from "./Chip.jsx";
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
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm text-foreground-secondary">
        Éves szabi
        <NumberField
          value={budget}
          min={0}
          max={BUDGET_MAX}
          onChange={(value) => onChange(value ?? 0)}
        />
        nap
      </label>
      <label className="flex items-center gap-2 text-sm text-foreground-secondary">
        Havonta legfeljebb
        <NumberField
          value={maxPerMonth}
          min={1}
          max={monthLimit}
          placeholder="nincs"
          allowEmpty
          onChange={onMaxPerMonth}
        />
        nap
      </label>
      <div className="flex flex-wrap gap-2">
        <Chip label="kivett" value={stats.booked} />
        <Chip
          label="tervezhető"
          value={Math.max(0, stats.planned + stats.remaining)}
        />
        {stats.booked > budget && (
          <Chip label="túllépve" value={stats.booked - budget} tone="bad" />
        )}
      </div>
    </div>
  );
}
