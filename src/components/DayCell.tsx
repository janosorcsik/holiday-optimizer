import { memo } from "react";
import { clsx } from "clsx";
import type { CalendarDay } from "../calendar/buildCalendar";
import type { IsoDate } from "../lib/date";
import { describeDay } from "../lib/describeDay";
import { TODAY, TONES } from "./tones";

/**
 * A `data-free` alapján az egymás melletti szabad napok egy sávnak látszanak:
 * a lekerekítés csak a sáv elején és végén van (run-start, run-end).
 * A kattintást, a fókuszt és a billentyűket a YearCalendar kezeli a data-date alapján.
 */
function DayCell({
  day,
  today,
  outside,
  tabbable,
}: {
  day: CalendarDay;
  today: IsoDate;
  outside: boolean;
  tabbable: boolean;
}) {
  const clickable = !day.isOff;
  const leave = (day.pto && "pto") || (day.planned && "planned");
  const { surface, ink, hover } = TONES[leave || day.kind];
  // Az elmúlt munkanapok és hétvégék halványak; az ünnep a színét megtartja.
  const special = day.kind === "holiday" || day.kind === "restDay";
  const faded = !leave && !special && day.date < today;
  const cell = clsx(
    "flex size-full items-center justify-center rounded-[inherit] text-xs tabular-nums",
    surface,
  );
  return (
    <div
      data-free={day.isOff || leave ? true : undefined}
      className="aspect-square min-h-8 run-start:rounded-l-lg run-end:rounded-r-lg"
    >
      {outside ? (
        <span title={describeDay(day)} className={clsx(cell, ink)}>
          {Number(day.date.slice(8))}
        </span>
      ) : (
        <button
          type="button"
          data-date={day.date}
          tabIndex={tabbable ? 0 : -1}
          aria-label={describeDay(day)}
          aria-current={day.date === today ? "date" : undefined}
          aria-pressed={clickable ? Boolean(day.pto) : undefined}
          aria-disabled={clickable ? undefined : "true"}
          className={clsx(
            cell,
            "transition-[color,background-color,box-shadow] focus-visible:outline-offset-1",
            faded ? "text-foreground-secondary" : ink,
            clickable ? "cursor-pointer" : "cursor-default",
            hover,
            day.date === today && TODAY,
          )}
        >
          {Number(day.date.slice(8))}
        </button>
      )}
    </div>
  );
}

export default memo(DayCell);
