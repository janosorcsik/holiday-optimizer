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
  const filled = month !== "" && day !== "";
  const hint = notSaturday
    ? "Csak szombati dátum adható meg."
    : filled && iso === null
      ? "Ilyen dátum nincs ebben az évben."
      : month === "" && day === ""
        ? "Add meg a hónapot és a napot."
        : !filled
          ? month === ""
            ? "Add meg a hónapot is."
            : "Add meg a napot is."
          : "";
  const isError = filled && !valid;
  return (
    <div>
      <h3 className="text-base font-medium">{title}</h3>
      <ul className="mt-3 flex min-h-9 flex-wrap gap-2">
        {dates.length === 0 && (
          <li className="py-1 text-sm text-foreground-secondary">Nincs</li>
        )}
        {dates.map((d) => (
          <li
            key={d}
            className="flex items-center gap-1 rounded-lg bg-fill py-1 pr-1 pl-2.5 text-sm text-foreground tabular-nums"
          >
            {formatShort(d)}
            <button
              type="button"
              aria-label={`${formatShort(d)} törlése`}
              onClick={() => onRemove(d)}
              className="flex size-9 items-center justify-center rounded-md text-foreground-subtle transition-[color,background-color] duration-150 ease-out hover:bg-fill-strong hover:text-foreground focus-visible:outline-2 focus-visible:outline-sys-blue"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <form
        className="mt-3 flex gap-3"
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
          className={`${buttonClass} bg-sys-blue text-white inset-ring-0 hover:text-white hover:opacity-90 disabled:bg-fill-strong disabled:text-foreground-secondary disabled:opacity-60`}
        >
          Hozzáadás
        </button>
      </form>
      <p
        role={isError ? "alert" : undefined}
        className={`mt-2 min-h-5 text-sm ${isError ? "text-negative" : "text-foreground-secondary"}`}
      >
        {hint}
      </p>
    </div>
  );
}

export default function WorkCalendarEditor({ year, plan, dispatch }) {
  return (
    <div className="grid gap-8 md:grid-cols-2">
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
