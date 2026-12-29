import { LEGEND, TODAY, TONES } from "./tones.js";

/**
 * A minták kicsi napok, mert az ünnepet csak a számjegy színe különbözteti meg.
 * @param {{ showToday: boolean }} props
 */
export default function Legend({ showToday }) {
  const items = showToday ? [...LEGEND, ["workday", "Ma", TODAY]] : LEGEND;
  return (
    <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {items.map(([tone, label, extra = ""]) => (
        <li
          key={label}
          className="flex items-center gap-2 text-sm text-foreground-secondary"
        >
          <span
            aria-hidden="true"
            className={`flex size-6 items-center justify-center rounded-md text-xs tabular-nums ${TONES[tone].surface} ${TONES[tone].ink} ${extra}`}
          >
            8
          </span>
          {label}
        </li>
      ))}
    </ul>
  );
}
