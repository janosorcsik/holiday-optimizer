export default function Stats({ stats }) {
  return (
    <div>
      {stats.breaks === 0 ? (
        <p>
          Nincs legalább 3 napos szünet. Növeld a keretet, vagy válassz másik
          stratégiát.
        </p>
      ) : (
        <p className="text-xl">
          {stats.pto} nap szabiból{" "}
          <strong className="font-semibold tabular-nums">
            {stats.breaks} szünet
          </strong>
          , a leghosszabb{" "}
          <strong className="font-semibold tabular-nums">
            {stats.longest} nap
          </strong>
          .
        </p>
      )}
      <p className="mt-1 text-foreground-secondary tabular-nums">
        {stats.breaks > 0 &&
          `Az évben összesen ${stats.totalDaysOff} nap, a hétvégékkel és ünnepekkel együtt.`}
        {stats.remaining > 0 &&
          ` ${stats.remaining} nap szabi kimaradt, ezt máskor is kiveheted.`}
      </p>
    </div>
  );
}
