import { formatShort } from "./date.js";

export function describeDay(day) {
  const parts = [formatShort(day.date)];
  if (day.label) parts.push(day.label);
  else if (day.kind === "weekend") parts.push("hétvége");
  if (day.pto) parts.push("kivett szabi");
  else if (day.planned) parts.push("javasolt szabi");
  else if (!day.isOff) parts.push("munkanap");
  return parts.join(" · ");
}
