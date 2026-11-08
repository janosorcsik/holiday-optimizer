import { cn } from "../lib/cn.js";

/** `digits`: ennyi karakternyi hely van fenntartva az értéknek, hogy ne ugráljon. */
export default function Chip({ label, value, tone = "default", digits = 2 }) {
  return (
    <div className="flex items-baseline gap-1.5 rounded-lg bg-white/5 px-2.5 py-1 text-xs">
      <span className="text-foreground-subtle">{label}</span>
      <span
        className={cn(
          "text-right tabular-nums",
          digits === 3 ? "min-w-[3ch]" : "min-w-[2ch]",
          tone === "bad" ? "text-negative" : "text-foreground",
        )}
      >
        {value}
      </span>
    </div>
  );
}
