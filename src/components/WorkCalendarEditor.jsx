import { useMemo, useState } from "react";
import { formatShort, weekday } from "../lib/date.js";
import { buttonClass, dateFieldClass } from "./controls.js";
import Icon from "./Icon.jsx";

const DUPLICATE = "Ez a nap már szerepel a listában.";

/**
 * @param {{ title: string, dates: string[], year: number, check: (date: string) => string | null, onAdd: (date: string) => void, onRemove: (date: string) => void }} props
 */
function DayList({ title, dates, year, check, onAdd, onRemove }) {
  const [date, setDate] = useState("");
  const [problem, setProblem] = useState(null);
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="flex min-h-9 flex-wrap items-center gap-2">
        {dates.length === 0 && (
          <li className="text-sm text-foreground-secondary">Nincs</li>
        )}
        {dates.map((d) => (
          <li
            key={d}
            className="flex items-center gap-1 rounded-lg bg-fill py-1 pr-1 pl-3 text-sm tabular-nums"
          >
            {formatShort(d)}
            <button
              type="button"
              aria-label={`${formatShort(d)} törlése`}
              onClick={() => onRemove(d)}
              className="relative flex size-7 cursor-pointer items-center justify-center rounded-sm text-foreground-secondary transition-colors before:absolute before:-inset-2 hover:bg-fill-strong hover:text-foreground"
            >
              <Icon name="x" />
            </button>
          </li>
        ))}
      </ul>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const found = date.startsWith(`${year}-`)
            ? check(date)
            : `Csak ${year}-es dátum adható meg.`;
          setProblem(found);
          if (found) return;
          onAdd(date);
          setDate("");
        }}
      >
        <input
          type="date"
          aria-label={title}
          aria-invalid={problem !== null || undefined}
          min={`${year}-01-01`}
          max={`${year}-12-31`}
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setProblem(null);
          }}
          className={`${dateFieldClass} min-w-0 flex-1`}
        />
        <button type="submit" disabled={date === ""} className={buttonClass}>
          <Icon name="plus" />
          Hozzáadás
        </button>
      </form>
      <p role="alert" className="min-h-[2lh] text-sm text-danger">
        {problem}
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
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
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
