import { formatShort } from "../lib/date.js";

export function Stats({ stats }) {
  return (
    <p className="text-xl">
      <strong className="font-semibold tabular-nums">
        {stats.totalDaysOff} szabadnap
      </strong>{" "}
      {stats.breaks} szünetben, ebből{" "}
      <strong className="font-semibold tabular-nums">+{stats.gain}</strong> nap
      jár ajándékba. A {stats.planned} javasolt szabival még{" "}
      <span className={stats.remaining < 0 ? "text-negative" : undefined}>
        {stats.remaining}
      </span>{" "}
      napod marad.
    </p>
  );
}

export function BreakTable({ breaks }) {
  if (breaks.length === 0) {
    return (
      <p className="text-foreground-secondary">
        Nincs legalább 3 napos szünet. Növeld a keretet, vagy válassz másik
        stratégiát.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-separator text-left text-xs text-foreground-secondary">
            <th scope="col" className="py-3 pr-4 font-normal">
              Időszak
            </th>
            <th scope="col" className="py-3 pr-4 font-normal">
              Típus
            </th>
            <th scope="col" className="py-3 pr-4 font-normal">
              Ünnep
            </th>
            <th scope="col" className="py-3 pr-4 text-right font-normal">
              Napok
            </th>
            <th scope="col" className="py-3 pr-4 text-right font-normal">
              Szabi
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-separator">
          {breaks.map((b) => (
            <tr key={b.start}>
              <td className="py-3 pr-4 font-medium whitespace-nowrap text-foreground tabular-nums">
                {formatShort(b.start)} – {formatShort(b.end)}
              </td>
              <td className="py-3 pr-4 whitespace-nowrap text-foreground-secondary">
                {b.type}
              </td>
              <td className="py-3 pr-4 text-foreground-secondary">
                {b.labels.length > 0 ? b.labels.join(", ") : "–"}
              </td>
              <td className="py-3 pr-4 text-right whitespace-nowrap text-foreground tabular-nums">
                {b.length}
                {b.earlier > 0 && (
                  <span className="text-foreground-secondary">
                    {" "}
                    (+{b.earlier} {b.start.slice(0, 4)} végén)
                  </span>
                )}
                {b.later > 0 && (
                  <span className="text-foreground-secondary">
                    {" "}
                    (+{b.later} {b.end.slice(0, 4)} elején)
                  </span>
                )}
              </td>
              <td className="py-3 pr-4 text-right whitespace-nowrap text-foreground tabular-nums">
                {b.pto}
                {b.planned > 0 && b.planned < b.pto && (
                  <span className="text-foreground-secondary">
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
