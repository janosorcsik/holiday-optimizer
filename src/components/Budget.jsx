import NumberField from "./NumberField.jsx";

export const BUDGET_MAX = 45;

export default function Budget({
  budget,
  booked,
  onChange,
  maxPerMonth,
  monthLimit,
  onMaxPerMonth,
}) {
  return (
    <div className="flex flex-col gap-3">
      <label className="flex items-center justify-between gap-4">
        Szabadnapok az évben
        <NumberField
          value={budget}
          min={0}
          max={BUDGET_MAX}
          onChange={(value) => onChange(value ?? 0)}
        />
      </label>
      <label className="flex items-center justify-between gap-4">
        <span>
          Egy hónapban legfeljebb
          <span className="block text-sm text-foreground-secondary">
            Üresen hagyva nincs korlát.
          </span>
        </span>
        <NumberField
          value={maxPerMonth}
          min={1}
          max={monthLimit}
          placeholder="—"
          allowEmpty
          onChange={onMaxPerMonth}
        />
      </label>
      {booked > budget ? (
        <p className="text-sm text-negative">
          {booked - budget} nappal túllépted a keretet.
        </p>
      ) : (
        <p className="text-sm text-foreground-secondary">
          Kivettél {booked} napot, még {budget - booked} tervezhető.
        </p>
      )}
    </div>
  );
}
