import { memo, useMemo, useState, type SyntheticEvent } from "react";
import type { CalendarDay } from "../calendar/buildCalendar";
import { navigate } from "../calendar/navigate";
import { describeDay } from "../lib/describeDay";
import { MONTHS, WEEKDAYS, weekday, type IsoDate } from "../lib/date";
import DayCell from "./DayCell";
import Legend from "./Legend";

/** Hat hét. Minden hónap ennyi helyet kap, így évváltáskor sem ugrik a naptár. */
const CELLS = 42;

const NO_DAYS: CalendarDay[] = [];

/**
 * A `before` és az `after` a szomszéd év napjai: látszanak, de nem jelölhetők.
 * Csak annyi fér ki belőlük, amennyi nem tolja el a hónap saját napjait.
 */
function MonthGrid({
  index,
  days,
  before,
  after,
  today,
  tabStop,
}: {
  index: number;
  days: CalendarDay[];
  before: CalendarDay[];
  after: CalendarDay[];
  today: IsoDate;
  tabStop: IsoDate | null;
}) {
  const offset = (weekday(days[0]!.date) + 6) % 7;
  const head = offset > 0 ? before.slice(-offset) : NO_DAYS;
  const tail = after.slice(0, CELLS - offset - days.length);
  const cells = [...head, ...days, ...tail];
  const lead = offset - head.length;
  return (
    <div className="max-w-96">
      <h3 className="mb-2 text-sm font-semibold capitalize">{MONTHS[index]}</h3>
      <div className="grid grid-cols-7 gap-y-2">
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
        {cells.map((d, i) => (
          <DayCell
            key={d.date}
            day={d}
            today={today}
            outside={i < head.length || i >= head.length + days.length}
            tabbable={d.date === tabStop}
          />
        ))}
        {Array.from({ length: CELLS - lead - cells.length }, (_, i) => (
          <span key={`rest-${i}`} className="aspect-square min-h-8" />
        ))}
      </div>
    </div>
  );
}

const Month = memo(MonthGrid);

const HINT = "Kattints egy munkanapra, ha már kivetted szabinak.";

function cellOf(event: SyntheticEvent) {
  if (!(event.target instanceof Element)) return null;
  const cell = event.target.closest<HTMLElement>("[data-date]");
  const date = cell?.dataset["date"];
  return cell && date ? { cell, date } : null;
}

export default function YearCalendar({
  year,
  days,
  leading,
  trailing,
  today,
  onToggle,
}: {
  year: number;
  days: CalendarDay[];
  leading: CalendarDay[];
  trailing: CalendarDay[];
  today: IsoDate;
  onToggle: (date: IsoDate) => void;
}) {
  const [active, setActive] = useState<IsoDate | null>(null);
  const [focused, setFocused] = useState<IsoDate | null>(null);
  const months = useMemo(() => {
    const lists = Array.from({ length: 12 }, (): CalendarDay[] => []);
    for (const d of days) lists[Number(d.date.slice(5, 7)) - 1]!.push(d);
    return lists;
  }, [days]);
  const shown = active ? days.find((d) => d.date === active) : null;

  // A naptárban egyetlen nap érhető el Tabbal, onnan a nyilak visznek tovább.
  const inYear = (date: IsoDate | null): date is IsoDate =>
    date !== null && date.startsWith(`${year}-`);
  const tabStop = inYear(focused)
    ? focused
    : inYear(today)
      ? today
      : `${year}-01-01`;
  const tabMonth = Number(tabStop.slice(5, 7)) - 1;

  const inspect = (e: SyntheticEvent) => {
    const found = cellOf(e);
    if (found) setActive(found.date);
    return found;
  };

  return (
    <div className="flex flex-col gap-3">
      <Legend showToday={inYear(today)} />
      <p className="line-clamp-2 min-h-[2lh] text-sm text-foreground-secondary sm:line-clamp-1 sm:min-h-[1lh]">
        {shown ? describeDay(shown) : HINT}
      </p>
      <div
        role="group"
        aria-label={`${year} naptár, a napok között a nyílbillentyűkkel léphetsz`}
        className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-6 sm:gap-x-12 pointer-coarse:grid-cols-[repeat(auto-fill,minmax(min(100%,21rem),1fr))]"
        onMouseOver={inspect}
        onMouseLeave={() => setActive(null)}
        onFocus={(e) => {
          const found = inspect(e);
          if (found) setFocused(found.date);
        }}
        onClick={(e) => {
          const found = inspect(e);
          if (found && found.cell.getAttribute("aria-disabled") !== "true")
            onToggle(found.date);
        }}
        onKeyDown={(e) => {
          if (e.altKey || e.ctrlKey || e.metaKey) return;
          const found = cellOf(e);
          const target = found && navigate(found.date, e.key);
          if (!target) return;
          e.preventDefault();
          e.currentTarget
            .querySelector<HTMLElement>(`[data-date="${target}"]`)
            ?.focus();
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
