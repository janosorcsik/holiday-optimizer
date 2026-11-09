import { useState } from "react";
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

function Month({ index, days, today, onToggle, onInspect }) {
  const lead = (weekday(days[0].date) + 6) % 7;
  return (
    <div>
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
        {days.map((d, i) => {
          const col = (lead + i) % 7;
          const key = runKey(d);
          return (
            <DayCell
              key={d.date}
              day={d}
              today={today}
              onToggle={onToggle}
              onInspect={onInspect}
              joinPrev={
                Boolean(key) && col > 0 && i > 0 && runKey(days[i - 1]) === key
              }
              joinNext={
                Boolean(key) &&
                col < 6 &&
                i < days.length - 1 &&
                runKey(days[i + 1]) === key
              }
            />
          );
        })}
      </div>
    </div>
  );
}

const HINT = "Kattints egy munkanapra, ha már kivetted szabinak.";

export default function YearCalendar({ days, today, onToggle }) {
  const [active, setActive] = useState(null);
  const months = Array.from({ length: 12 }, () => []);
  for (const d of days) months[Number(d.date.slice(5, 7)) - 1].push(d);
  const shown = active ? days.find((d) => d.date === active) : null;
  return (
    <div>
      <p className="mb-6 min-h-6 text-foreground-secondary" aria-live="off">
        {shown ? describeDay(shown) : HINT}
      </p>
      <div
        className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-x-10 gap-y-10"
        onMouseLeave={() => setActive(null)}
      >
        {months.map((list, i) => (
          <Month
            key={i}
            index={i}
            days={list}
            today={today}
            onToggle={onToggle}
            onInspect={(d) => setActive(d.date)}
          />
        ))}
      </div>
    </div>
  );
}
