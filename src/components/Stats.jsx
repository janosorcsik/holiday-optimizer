function note(stats) {
  if (!stats) return "";
  if (stats.breaks === 0)
    return "Nincs legalább 3 napos szünet. Növeld a keretet, vagy válassz másik stratégiát.";
  if (stats.remaining > 0)
    return `${stats.remaining} nap szabi kimaradt, ezt máskor is kiveheted.`;
  return "Az összesenben a hétvégék és az ünnepek is benne vannak.";
}

/** Számolás előtt is ugyanakkora, hogy a naptár ne ugorjon alatta. */
export default function Stats({ stats, failed }) {
  const items = [
    ["szünet", stats?.breaks],
    ["nap a leghosszabb", stats?.longest],
    ["nap összesen", stats?.totalDaysOff],
  ];
  return (
    <div>
      <dl className="grid grid-cols-[4rem_1fr_1fr] gap-x-4 sm:grid-cols-[4rem_9rem_9rem] sm:gap-x-10">
        {items.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-sm whitespace-nowrap text-foreground-secondary">
              {label}
            </dt>
            <dd className="font-display text-2xl font-semibold tabular-nums">
              {value ?? "–"}
            </dd>
          </div>
        ))}
      </dl>
      <p
        role={failed ? "alert" : undefined}
        className={`mt-2 min-h-10 text-sm sm:min-h-5 ${failed ? "text-negative" : "text-foreground-secondary"}`}
      >
        {failed
          ? "A számolás nem sikerült. Próbáld kisebb kerettel vagy havi korlát nélkül."
          : note(stats)}
      </p>
    </div>
  );
}
