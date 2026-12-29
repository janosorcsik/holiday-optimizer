import { BUDGET_MAX } from "../state/reducer";
import NumberField from "./NumberField";

export default function Budget({
  budget,
  booked,
  onChange,
  maxPerMonth,
  monthLimit,
  onMaxPerMonth,
}: {
  budget: number;
  booked: number;
  onChange: (value: number) => void;
  maxPerMonth: number | null;
  monthLimit: number;
  onMaxPerMonth: (value: number | null) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <label className="flex items-center justify-between gap-6">
        Szabadnapok az évben
        <NumberField
          value={budget}
          min={0}
          max={BUDGET_MAX}
          onChange={onChange}
        />
      </label>
      <label className="flex items-center justify-between gap-6">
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
          optional
          onChange={onMaxPerMonth}
        />
      </label>
      {booked > budget ? (
        <p className="text-sm text-danger">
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
