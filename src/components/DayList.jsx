import { useMemo, useState } from "react";
import { formatShort, pad, parseIso, toIso, weekday } from "../lib/date.js";
import { primaryButtonClass } from "./controls.js";
import NumberField from "./NumberField.jsx";

/** Létező dátum az adott évben, különben null. */
function isoOf(year, month, day) {
  if (month === null || day === null) return null;
  const iso = `${year}-${pad(month)}-${pad(day)}`;
  return toIso(parseIso(iso)) === iso ? iso : null;
}

const DUPLICATE = "Ez a nap már szerepel a listában.";

/**
 * @param {{ title: string, dates: string[], year: number, check: (date: string) => string | null, onAdd: (date: string) => void, onRemove: (date: string) => void }} props
 */
function DayList({ title, dates, year, check, onAdd, onRemove }) {
  const [month, setMonth] = useState(/** @type {number | null} */ (null));
  const [day, setDay] = useState(/** @type {number | null} */ (null));
  const iso = isoOf(year, month, day);
  const problem = iso === null ? null : check(iso);
  const valid = iso !== null && problem === null;
  const filled = month !== null && day !== null;
  const hint = problem
    ? problem
    : filled && iso === null
      ? "Ilyen dátum nincs ebben az évben."
      : month === null && day === null
        ? "Add meg a hónapot és a napot."
        : !filled
          ? month === null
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
            className="flex items-center gap-1 rounded-lg bg-fill py-1 pr-1 pl-2.5 text-sm tabular-nums"
          >
            {formatShort(d)}
            <button
              type="button"
              aria-label={`${formatShort(d)} törlése`}
              onClick={() => onRemove(d)}
              className="relative flex size-7 cursor-pointer items-center justify-center rounded-md text-foreground-secondary transition-colors duration-150 ease-out before:absolute before:-inset-2 hover:bg-fill-strong hover:text-foreground"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <form
        className="mt-3 flex flex-wrap gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          onAdd(iso);
          setMonth(null);
          setDay(null);
        }}
      >
        <NumberField
          label={`${title}: hónap`}
          invalid={isError}
          placeholder="hó"
          min={1}
          max={12}
          allowEmpty
          value={month}
          onChange={setMonth}
        />
        <NumberField
          label={`${title}: nap`}
          invalid={isError}
          placeholder="nap"
          min={1}
          max={31}
          allowEmpty
          value={day}
          onChange={setDay}
        />
        <button type="submit" disabled={!valid} className={primaryButtonClass}>
          Hozzáadás
        </button>
      </form>
      <p
        role={isError ? "alert" : undefined}
        className={`mt-2 min-h-10 text-sm ${isError ? "text-negative" : "text-foreground-secondary"}`}
      >
        {hint}
      </p>
    </div>
  );
}

export default function WorkCalendarEditor({ year, plan, calendar, dispatch }) {
  const holidays = useMemo(
    () =>
      new Set(calendar.filter((d) => d.kind === "holiday").map((d) => d.date)),
    [calendar],
  );
  const checkWorkingSaturday = (iso) => {
    if (plan.workingSaturdays.includes(iso)) return DUPLICATE;
    if (weekday(iso) !== 6) return "Csak szombati dátum adható meg.";
    if (holidays.has(iso)) return "Ez a szombat ünnepnap, nem lehet munkanap.";
    return null;
  };
  const checkRestDay = (iso) => {
    if (plan.restDays.includes(iso)) return DUPLICATE;
    if (plan.workingSaturdays.includes(iso))
      return "Ez a nap ledolgozós szombat, előbb töröld onnan.";
    if (holidays.has(iso)) return "Ez a nap ünnepnap, eleve szabad.";
    if (weekday(iso) === 0 || weekday(iso) === 6)
      return "Ez a nap hétvége, eleve szabad.";
    return null;
  };
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1">
      <DayList
        title="Ledolgozós szombatok"
        dates={plan.workingSaturdays}
        year={year}
        check={checkWorkingSaturday}
        onAdd={(date) => dispatch({ type: "addWorkingSaturday", date })}
        onRemove={(date) => dispatch({ type: "removeWorkingSaturday", date })}
      />
      <DayList
        title="Áthelyezett pihenőnapok"
        dates={plan.restDays}
        year={year}
        check={checkRestDay}
        onAdd={(date) => dispatch({ type: "addRestDay", date })}
        onRemove={(date) => dispatch({ type: "removeRestDay", date })}
      />
    </div>
  );
}
