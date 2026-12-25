import { memo } from "react";
import { clsx } from "clsx";
import { describeDay } from "../lib/describeDay.js";

const FILL_HOVER = "hover:bg-fill-strong";
const RING_HOVER = "hover:inset-ring-2 hover:inset-ring-foreground/30";

/** Naptípusonként a felület, a szövegszín és a hover. Egy cella mindig pontosan egyet kap. */
const TONES = {
  pto: {
    surface: "bg-sys-green font-semibold",
    ink: "text-background",
    hover: RING_HOVER,
  },
  planned: {
    surface: "bg-planned font-semibold",
    ink: "text-white",
    hover: RING_HOVER,
  },
  holiday: {
    surface: "bg-sys-orange/20 font-semibold",
    ink: "text-sys-orange",
  },
  restDay: {
    surface: "font-semibold inset-ring-2 inset-ring-sys-orange/60",
    ink: "text-sys-orange",
  },
  workingSaturday: {
    surface: "bg-sys-red/15 font-semibold inset-ring-2 inset-ring-sys-red/60",
    ink: "text-sys-red",
    hover: "hover:inset-ring-sys-red",
  },
  weekend: { surface: "bg-fill", ink: "text-foreground-secondary" },
  workday: { surface: "", ink: "text-foreground", hover: FILL_HOVER },
};

/**
 * A `data-free` alapján az egymás melletti szabad napok egy sávnak látszanak:
 * a nagy lekerekítés csak a sáv elején és végén van (run-start, run-end).
 * A kattintást, a fókuszt és a billentyűket a YearCalendar kezeli a data-date alapján.
 */
function DayCell({ day, today, outside, tabbable }) {
  const clickable = !day.isOff;
  const leave = (day.pto && "pto") || (day.planned && "planned");
  const { surface, ink, hover } = TONES[leave || day.kind];
  const faded = !leave && day.date < today;
  return (
    <div
      data-free={day.isOff || leave ? true : undefined}
      className="aspect-square min-h-8 run-start:rounded-l-lg run-end:rounded-r-lg"
    >
      {outside ? (
        <span
          title={describeDay(day)}
          className={clsx(
            "flex size-full items-center justify-center rounded-[inherit] text-xs tabular-nums",
            surface,
            ink,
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
          className={clsx(
            "flex size-full items-center justify-center rounded-[inherit] text-xs tabular-nums transition-[color,background-color,box-shadow] focus-visible:outline-offset-1",
            surface,
            faded ? "text-foreground-secondary" : ink,
            clickable ? "cursor-pointer" : "cursor-default",
            hover,
            day.date === today && "underline decoration-2 underline-offset-4",
          )}
        >
          {Number(day.date.slice(8))}
        </button>
      )}
    </div>
  );
}

export default memo(DayCell);
