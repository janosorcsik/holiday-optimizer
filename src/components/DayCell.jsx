import { memo } from "react";
import { cn } from "../lib/cn.js";
import { describeDay } from "../lib/describeDay.js";

function tone(day) {
  if (day.pto) return "bg-sys-green text-background font-semibold";
  if (day.planned) return "bg-sys-blue/20 text-sys-blue-text font-semibold";
  switch (day.kind) {
    case "holiday":
      return "bg-sys-orange/20 text-sys-orange font-semibold";
    case "restDay":
      return "text-sys-orange font-semibold inset-ring-2 inset-ring-sys-orange/60";
    case "workingSaturday":
      return "bg-sys-red/15 text-sys-red font-semibold inset-ring-2 inset-ring-sys-red/60";
    case "weekend":
      return "bg-fill text-foreground-secondary";
    default:
      return "text-foreground";
  }
}

/** A kattintást, a fókuszt és a billentyűket a YearCalendar kezeli a data-date alapján. */
function DayCell({ day, today, outside, tabbable, joinPrev, joinNext }) {
  const clickable = !day.isOff;
  const rounding = cn(
    joinPrev ? "rounded-l-none" : "rounded-l-lg",
    joinNext ? "rounded-r-none" : "rounded-r-lg",
  );
  return (
    <div
      className={cn(
        "aspect-square min-h-8 py-0.5",
        joinPrev ? "pl-0" : "pl-0.5",
        joinNext ? "pr-0" : "pr-0.5",
      )}
    >
      {outside ? (
        <span
          title={describeDay(day)}
          className={cn(
            "flex size-full items-center justify-center text-xs tabular-nums opacity-60",
            tone(day),
            rounding,
          )}
        >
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
          className={cn(
            "flex size-full cursor-default items-center justify-center text-xs tabular-nums transition-[color,background-color,box-shadow] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sys-blue",
            tone(day),
            rounding,
            day.date < today &&
              !day.pto &&
              !day.planned &&
              "text-foreground-secondary",
            day.date === today && "font-bold underline underline-offset-4",
            clickable && "cursor-pointer hover:bg-fill-strong",
          )}
        >
          {Number(day.date.slice(8))}
        </button>
      )}
    </div>
  );
}

export default memo(DayCell);
