import { cn } from "../lib/cn.js";

function tone(day) {
  if (day.pto)
    return "bg-emerald-500/15 text-emerald-200 inset-ring inset-ring-emerald-400/40";
  if (day.planned)
    return "bg-blue-500/15 text-blue-200 inset-ring-2 inset-ring-blue-400/60";
  switch (day.kind) {
    case "holiday":
      return "bg-amber-500/15 text-amber-200";
    case "restDay":
      return "text-amber-200 inset-ring-2 inset-ring-amber-400/50";
    case "workingSaturday":
      return "bg-rose-500/10 text-rose-200 inset-ring-2 inset-ring-rose-400/70";
    case "weekend":
      return "bg-white/5 text-foreground-subtle";
    default:
      return "text-foreground-secondary";
  }
}

function describe(day) {
  const parts = [day.date];
  if (day.label) parts.push(day.label);
  if (day.pto) parts.push("kivett szabi");
  else if (day.planned) parts.push("javasolt szabi");
  return parts.join(" · ");
}

export default function DayCell({ day, today, onToggle }) {
  const clickable = !day.isOff;
  const cls = cn(
    "flex aspect-square items-center justify-center rounded-md text-xs tabular-nums transition-[color,background-color,box-shadow,scale] duration-150 ease-out",
    tone(day),
    day.date < today && "opacity-65",
    day.date === today &&
      "font-bold text-foreground underline underline-offset-2",
    clickable &&
      "cursor-pointer hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground motion-safe:active:scale-96",
  );
  const text = Number(day.date.slice(8));
  if (!clickable)
    return (
      <div className={cls} title={describe(day)}>
        {text}
      </div>
    );
  return (
    <button
      type="button"
      className={cls}
      title={describe(day)}
      onClick={() => onToggle(day.date)}
    >
      {text}
    </button>
  );
}
