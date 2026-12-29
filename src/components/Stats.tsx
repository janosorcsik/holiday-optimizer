import type { Stats as PlanStats } from "../optimizer/optimize";

function note(stats: PlanStats | null) {
  if (!stats) return "";
  if (stats.breaks === 0)
    return "Nincs legalább 3 napos szünet. Növeld a keretet, vagy válassz másik stratégiát.";
  if (stats.remaining > 0)
    return `${stats.remaining} nap szabi kimaradt, ezt máskor is kiveheted.`;
  return "Az összesenben a hétvégék és az ünnepek is benne vannak.";
}

/** Számolás előtt is ugyanakkora, hogy a naptár ne ugorjon alatta. */
export default function Stats({
  stats,
  failed,
}: {
  stats: PlanStats | null;
  failed: boolean;
}) {
  const items: [string, number | undefined][] = [
    ["szünet", stats?.breaks],
    ["nap a leghosszabb", stats?.longest],
    ["nap összesen", stats?.totalDaysOff],
  ];
  return (
    <div className="flex flex-col gap-2">
      <dl className="grid grid-cols-3 gap-x-6 sm:flex sm:gap-x-12">
        {items.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-sm text-foreground-secondary sm:whitespace-nowrap">
              {label}
            </dt>
            <dd className="text-2xl font-semibold tabular-nums">
              {value ?? "–"}
            </dd>
          </div>
        ))}
      </dl>
      <p
        role={failed ? "alert" : undefined}
        className={`min-h-[2lh] text-sm sm:min-h-[1lh] ${failed ? "text-danger" : "text-foreground-secondary"}`}
      >
        {failed
          ? "A számolás nem sikerült. Próbáld kisebb kerettel vagy havi korlát nélkül."
          : note(stats)}
      </p>
    </div>
  );
}
