import type { CalendarDay } from "../calendar/buildCalendar";
import { formatShort } from "./date";

export function describeDay(day: CalendarDay) {
  const parts = [formatShort(day.date)];
  if (day.label) parts.push(day.label);
  else if (day.kind === "weekend") parts.push("hétvége");
  if (day.pto) parts.push("kivett szabi");
  else if (day.planned) parts.push("javasolt szabi");
  else if (!day.isOff) parts.push("munkanap");
  return parts.join(" · ");
}
