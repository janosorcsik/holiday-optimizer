import { MONTHS, WEEKDAYS, weekday } from "../lib/date.js";
import DayCell from "./DayCell.jsx";

function Month({ index, days, today, onToggle }) {
  const lead = (weekday(days[0].date) + 6) % 7;
  return (
    <div>
      <h4 className="mb-2 text-sm font-medium text-foreground-secondary capitalize">
        {MONTHS[index]}
      </h4>
      <div className="grid grid-cols-7 gap-0.5">
        {WEEKDAYS.map((w) => (
          <span
            key={w}
            className="pb-1 text-center text-xs text-foreground-subtle"
          >
            {w}
          </span>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <span key={`lead-${i}`} />
        ))}
        {days.map((d) => (
          <DayCell key={d.date} day={d} today={today} onToggle={onToggle} />
        ))}
      </div>
    </div>
  );
}

export default function YearCalendar({ days, today, onToggle }) {
  const months = Array.from({ length: 12 }, () => []);
  for (const d of days) months[Number(d.date.slice(5, 7)) - 1].push(d);
  return (
    <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {months.map((list, i) => (
        <Month
          key={i}
          index={i}
          days={list}
          today={today}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
}
