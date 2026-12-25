import { memo, useMemo, useState } from "react";
import { navigate } from "../calendar/navigate.js";
import { describeDay } from "../lib/describeDay.js";
import { MONTHS, WEEKDAYS, weekday } from "../lib/date.js";
import DayCell from "./DayCell.jsx";

const isFree = (day) => day.isOff || day.pto || day.planned;

/** Hat hét. Minden hónap ennyi helyet kap, így évváltáskor sem ugrik a naptár. */
const CELLS = 42;

const NO_DAYS = [];

/**
 * A `before` és az `after` a szomszéd év napjai: látszanak, de nem jelölhetők.
 * Csak annyi fér ki belőlük, amennyi nem tolja el a hónap saját napjait.
 */
function MonthGrid({ index, days, before, after, today, tabStop }) {
  const offset = (weekday(days[0].date) + 6) % 7;
  const head = offset > 0 ? before.slice(-offset) : NO_DAYS;
  const tail = after.slice(0, CELLS - offset - days.length);
  const cells = [...head, ...days, ...tail];
  const lead = offset - head.length;
  return (
    <div className="max-w-96">
      <h3 className="mb-3 text-base font-medium capitalize">{MONTHS[index]}</h3>
      <div className="grid grid-cols-7">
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
          const free = isFree(d);
          return (
            <DayCell
              key={d.date}
              day={d}
              today={today}
              outside={i < head.length || i >= head.length + days.length}
              tabbable={d.date === tabStop}
              joinPrev={free && i > 0 && isFree(cells[i - 1])}
              joinNext={free && i < cells.length - 1 && isFree(cells[i + 1])}
            />
          );
        })}
        {Array.from({ length: CELLS - lead - cells.length }, (_, i) => (
          <span key={`rest-${i}`} className="aspect-square min-h-8" />
        ))}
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
      <div className="mb-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p
          className="line-clamp-2 min-h-12 text-foreground-secondary sm:line-clamp-1 sm:min-h-0"
          aria-live="off"
        >
          {shown ? describeDay(shown) : HINT}
        </p>
        {actions}
      </div>
      <div
        role="group"
        aria-label={`${year} naptár, a napok között a nyílbillentyűkkel léphetsz`}
        className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-6 sm:gap-x-10"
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
