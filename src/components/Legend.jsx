import { LEGEND, TONES } from "./tones.js";

/** A minták kicsi napok, mert az ünnepet csak a számjegy színe különbözteti meg. */
export default function Legend() {
  return (
    <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {LEGEND.map(([tone, label]) => (
        <li
          key={tone}
          className="flex items-center gap-2 text-sm text-foreground-secondary"
        >
          <span
            aria-hidden="true"
            className={`flex size-6 items-center justify-center rounded-md text-xs tabular-nums ${TONES[tone].surface} ${TONES[tone].ink}`}
          >
            8
          </span>
          {label}
        </li>
      ))}
    </ul>
  );
}
