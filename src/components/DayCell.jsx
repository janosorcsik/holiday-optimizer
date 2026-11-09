import { cn } from "../lib/cn.js";
import { describeDay } from "../lib/describeDay.js";

function tone(day) {
  if (day.pto) return "bg-sys-green text-white font-semibold";
  if (day.planned) return "bg-sys-blue/20 text-sys-blue font-semibold";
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

export default function DayCell({
  day,
  today,
  onToggle,
  onInspect,
  joinPrev,
  joinNext,
}) {
  const clickable = !day.isOff;
  const cls = cn(
    "flex size-full items-center justify-center text-xs tabular-nums transition-[color,background-color,box-shadow,scale] duration-150 ease-out",
    tone(day),
    joinPrev ? "rounded-l-none" : "rounded-l-lg",
    joinNext ? "rounded-r-none" : "rounded-r-lg",
    day.date < today && !day.pto && !day.planned && "text-foreground-secondary",
    day.date === today && "font-bold underline underline-offset-4",
    clickable &&
      "cursor-pointer hover:bg-fill-strong focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sys-blue",
  );
  const text = Number(day.date.slice(8));
  const cell = (inner) => (
    <div
      className={cn(
        "aspect-square min-h-8 py-0.5",
        joinPrev ? "pl-0" : "pl-0.5",
        joinNext ? "pr-0" : "pr-0.5",
      )}
    >
      {inner}
    </div>
  );
  if (!clickable)
    return cell(
      <div
        className={cls}
        onMouseEnter={() => onInspect(day)}
        onClick={() => onInspect(day)}
        aria-label={describeDay(day)}
        role="img"
      >
        {text}
      </div>,
    );
  return cell(
    <button
      type="button"
      className={cls}
      onMouseEnter={() => onInspect(day)}
      onFocus={() => onInspect(day)}
      aria-label={describeDay(day)}
      aria-current={day.date === today ? "date" : undefined}
      aria-pressed={Boolean(day.pto)}
      onClick={() => {
        onInspect(day);
        onToggle(day.date);
      }}
    >
      {text}
    </button>,
  );
}
