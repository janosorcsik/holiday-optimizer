import { useMemo, useState } from "react";
import { formatShort, pad, parseIso, toIso, weekday } from "../lib/date.js";
import { primaryButtonClass } from "./controls.js";
import NumberField from "./NumberField.jsx";

/** Létező dátum az adott évben, különben null. */
function isoOf(year, month, day) {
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
  const filled = month !== null && day !== null;
  const iso = filled ? isoOf(year, month, day) : null;
  let problem = null;
  if (filled) problem = iso ? check(iso) : "Ilyen dátum nincs ebben az évben.";
  const valid = filled && !problem;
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
              className="relative flex size-7 cursor-pointer items-center justify-center rounded-md text-foreground-secondary transition-colors before:absolute before:-inset-2 hover:bg-fill-strong hover:text-foreground"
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
          invalid={problem !== null}
          placeholder="hó"
          min={1}
          max={12}
          allowEmpty
          value={month}
          onChange={setMonth}
        />
        <NumberField
          label={`${title}: nap`}
          invalid={problem !== null}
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
        role={problem !== null ? "alert" : undefined}
        className={`mt-2 min-h-10 text-sm ${problem !== null ? "text-negative" : "text-foreground-secondary"}`}
      >
        {problem ?? (filled ? "" : "Add meg a hónapot és a napot.")}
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
        onAdd={(date) =>
          dispatch({ type: "addDay", list: "workingSaturdays", date })
        }
        onRemove={(date) =>
          dispatch({ type: "removeDay", list: "workingSaturdays", date })
        }
      />
      <DayList
        title="Áthelyezett pihenőnapok"
        dates={plan.restDays}
        year={year}
        check={checkRestDay}
        onAdd={(date) => dispatch({ type: "addDay", list: "restDays", date })}
        onRemove={(date) =>
          dispatch({ type: "removeDay", list: "restDays", date })
        }
      />
    </div>
  );
}
