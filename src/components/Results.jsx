import { formatShort } from "../lib/date.js";
import Chip from "./Chip.jsx";

export function Stats({ stats }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Chip label="szabadnap szünetekben" value={stats.totalDaysOff} />
      <Chip label="ebből plusz" value={`+${stats.gain}`} digits={3} />
      <Chip label="szünet" value={stats.breaks} />
      <Chip label="javasolt szabi" value={stats.planned} />
      <Chip
        label="maradék"
        value={stats.remaining}
        tone={stats.remaining < 0 ? "bad" : "default"}
      />
    </div>
  );
}

export function BreakTable({ breaks }) {
  if (breaks.length === 0) {
    return (
      <p className="text-sm text-foreground-subtle">
        Nincs legalább 3 napos szünet. Növeld a keretet, vagy válassz másik
        stratégiát.
      </p>
    );
  }

  return (
    <div className="-mx-(--page-px) overflow-x-auto border-y border-white/10 lg:mx-0">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-white/10 text-left text-xs text-foreground-subtle">
            <th className="py-2 pr-4 pl-(--page-px) font-normal lg:pl-0">
              Időszak
            </th>
            <th className="py-2 pr-4 font-normal">Típus</th>
            <th className="py-2 pr-4 font-normal">Ünnep</th>
            <th className="py-2 pr-4 font-normal">Napok</th>
            <th className="py-2 pr-(--page-px) font-normal lg:pr-0">Szabi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {breaks.map((b) => (
            <tr key={b.start}>
              <td className="py-2 pr-4 pl-(--page-px) whitespace-nowrap text-foreground tabular-nums lg:pl-0">
                {formatShort(b.start)} – {formatShort(b.end)}
              </td>
              <td className="py-2 pr-4 whitespace-nowrap text-foreground-secondary">
                {b.type}
              </td>
              <td className="py-2 pr-4 text-foreground-secondary">
                {b.labels.length > 0 ? b.labels.join(", ") : "–"}
              </td>
              <td className="py-2 pr-4 text-foreground tabular-nums">
                {b.length}
              </td>
              <td className="py-2 pr-(--page-px) whitespace-nowrap text-foreground tabular-nums lg:pr-0">
                {b.pto}
                {b.planned > 0 && b.planned < b.pto && (
                  <span className="text-foreground-subtle">
                    {" "}
                    ({b.planned} javasolt)
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
