import { useState } from "react";
import { formatShort, pad, parseIso, toIso, weekday } from "../lib/date.js";
import { buttonClass, fieldClass } from "./controls.js";

/** Létező dátum az adott évben, különben null. */
function isoOf(year, month, day) {
  const m = Number(month);
  const d = Number(day);
  if (!Number.isInteger(m) || !Number.isInteger(d)) return null;
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const iso = `${year}-${pad(m)}-${pad(d)}`;
  return toIso(parseIso(iso)) === iso ? iso : null;
}

/**
 * @param {{ title: string, dates: string[], year: number, saturdayOnly?: boolean, onAdd: (date: string) => void, onRemove: (date: string) => void }} props
 */
function DayList({
  title,
  dates,
  year,
  saturdayOnly = false,
  onAdd,
  onRemove,
}) {
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const iso = isoOf(year, month, day);
  const notSaturday = saturdayOnly && iso !== null && weekday(iso) !== 6;
  const valid = iso !== null && !notSaturday;
  return (
    <div>
      <h4 className="text-sm font-medium text-foreground-secondary">{title}</h4>
      <ul className="mt-2 flex min-h-8 flex-wrap gap-2">
        {dates.length === 0 && (
          <li className="py-1 text-xs text-foreground-subtle">Nincs</li>
        )}
        {dates.map((d) => (
          <li
            key={d}
            className="flex items-center gap-1 rounded-lg bg-white/5 py-1 pr-1 pl-2.5 text-xs text-foreground tabular-nums"
          >
            {formatShort(d)}
            <button
              type="button"
              aria-label={`${formatShort(d)} törlése`}
              onClick={() => onRemove(d)}
              className="flex size-6 items-center justify-center rounded-md text-foreground-subtle transition-[color,background-color] duration-150 ease-out hover:bg-white/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <form
        className="mt-2 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          onAdd(iso);
          setMonth("");
          setDay("");
        }}
      >
        <input
          type="number"
          inputMode="numeric"
          aria-label={`${title}: hónap`}
          aria-invalid={notSaturday || undefined}
          placeholder="hó"
          min={1}
          max={12}
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className={fieldClass}
        />
        <input
          type="number"
          inputMode="numeric"
          aria-label={`${title}: nap`}
          aria-invalid={notSaturday || undefined}
          placeholder="nap"
          min={1}
          max={31}
          value={day}
          onChange={(e) => setDay(e.target.value)}
          className={fieldClass}
        />
        <button
          type="submit"
          disabled={!valid}
          className={`${buttonClass} disabled:opacity-35`}
        >
          Hozzáadás
        </button>
      </form>
      {notSaturday && (
        <p className="mt-2 text-xs text-negative">
          Csak szombati dátum adható meg.
        </p>
      )}
    </div>
  );
}

export default function WorkCalendarEditor({ year, plan, dispatch }) {
  return (
    <div className="flex flex-col gap-6">
      <DayList
        title="Ledolgozós szombatok"
        dates={plan.workingSaturdays}
        year={year}
        saturdayOnly
        onAdd={(date) => dispatch({ type: "addWorkingSaturday", date })}
        onRemove={(date) => dispatch({ type: "removeWorkingSaturday", date })}
      />
      <DayList
        title="Áthelyezett pihenőnapok"
        dates={plan.restDays}
        year={year}
        onAdd={(date) => dispatch({ type: "addRestDay", date })}
        onRemove={(date) => dispatch({ type: "removeRestDay", date })}
      />
    </div>
  );
}
