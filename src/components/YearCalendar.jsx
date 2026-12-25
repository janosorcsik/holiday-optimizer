import { memo, useMemo, useState } from "react";
import { navigate } from "../calendar/navigate.js";
import { describeDay } from "../lib/describeDay.js";
import { MONTHS, WEEKDAYS, weekday } from "../lib/date.js";
import DayCell from "./DayCell.jsx";

function runKey(day) {
  if (day.pto) return "pto";
  if (day.planned) return "planned";
  if (day.kind === "holiday") return "holiday";
  if (day.kind === "weekend") return "weekend";
  return null;
}

const NO_DAYS = [];

/** A `before` és az `after` a szomszéd év napjai: látszanak, de nem jelölhetők. */
function MonthGrid({ index, days, before, after, today, tabStop }) {
  const cells = [...before, ...days, ...after];
  const lead = (weekday(cells[0].date) + 6) % 7;
  return (
    <div className="max-w-96">
      <h3 className="mb-3 text-base font-medium text-foreground-secondary capitalize">
        {MONTHS[index]}
      </h3>
      <div className="grid grid-cols-7 gap-y-0">
        {WEEKDAYS.map((w) => (
          <span
            key={w}
            className="pb-1 text-center text-xs text-foreground-secondary"
          >
            {w}
          </span>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <span key={`lead-${i}`} />
        ))}
        {cells.map((d, i) => {
          const col = (lead + i) % 7;
          const key = runKey(d);
          return (
            <DayCell
              key={d.date}
              day={d}
              today={today}
              outside={i < before.length || i >= before.length + days.length}
              tabbable={d.date === tabStop}
              joinPrev={
                Boolean(key) && col > 0 && i > 0 && runKey(cells[i - 1]) === key
              }
              joinNext={
                Boolean(key) &&
                col < 6 &&
                i < cells.length - 1 &&
                runKey(cells[i + 1]) === key
              }
            />
          );
        })}
      </div>
    </div>
  );
}

const Month = memo(MonthGrid);

const HINT = "Kattints egy munkanapra, ha már kivetted szabinak.";

/** @returns {HTMLElement | null} */
function cellOf(event) {
  return /** @type {HTMLElement} */ (event.target).closest("[data-date]");
}

export default function YearCalendar({
  year,
  days,
  leading = NO_DAYS,
  trailing = NO_DAYS,
  today,
  onToggle,
  actions = null,
}) {
  const [active, setActive] = useState(null);
  const [focused, setFocused] = useState(null);
  const months = useMemo(() => {
    const lists = Array.from({ length: 12 }, () => []);
    for (const d of days) lists[Number(d.date.slice(5, 7)) - 1].push(d);
    return lists;
  }, [days]);
  const shown = active ? days.find((d) => d.date === active) : null;

  // A naptárban egyetlen nap érhető el Tabbal, onnan a nyilak visznek tovább.
  const inYear = (date) => date !== null && date.startsWith(`${year}-`);
  const tabStop = inYear(focused)
    ? focused
    : inYear(today)
      ? today
      : `${year}-01-01`;
  const tabMonth = Number(tabStop.slice(5, 7)) - 1;

  const inspect = (e) => {
    const cell = cellOf(e);
    if (cell) setActive(cell.dataset.date);
    return cell;
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="min-h-6 text-foreground-secondary" aria-live="off">
          {shown ? describeDay(shown) : HINT}
        </p>
        {actions}
      </div>
      <div
        role="group"
        aria-label={`${year} naptár, a napok között a nyílbillentyűkkel léphetsz`}
        className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-x-6 gap-y-10 sm:gap-x-10"
        onMouseOver={inspect}
        onMouseLeave={() => setActive(null)}
        onFocus={(e) => {
          const cell = inspect(e);
          if (cell) setFocused(cell.dataset.date);
        }}
        onClick={(e) => {
          const cell = inspect(e);
          if (cell && cell.getAttribute("aria-disabled") !== "true")
            onToggle(cell.dataset.date);
        }}
        onKeyDown={(e) => {
          if (e.altKey || e.ctrlKey || e.metaKey) return;
          const cell = cellOf(e);
          const target = cell && navigate(cell.dataset.date, e.key);
          if (!target) return;
          e.preventDefault();
          /** @type {HTMLElement | null} */ (
            e.currentTarget.querySelector(`[data-date="${target}"]`)
          )?.focus();
        }}
      >
        {months.map((list, i) => (
          <Month
            key={i}
            index={i}
            days={list}
            before={i === 0 ? leading : NO_DAYS}
            after={i === 11 ? trailing : NO_DAYS}
            today={today}
            tabStop={i === tabMonth ? tabStop : null}
          />
        ))}
      </div>
    </div>
  );
}
