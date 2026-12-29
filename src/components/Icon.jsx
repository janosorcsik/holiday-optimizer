/** 16 × 16-os rácson, 1,5 pontos vonallal. */
const PATHS = {
  x: "M4.5 4.5l7 7M11.5 4.5l-7 7",
  chevron: "M6 3.5 10.5 8 6 12.5",
  undo: "M5.5 3.5 2.5 6.5l3 3M2.5 6.5h7a3.5 3.5 0 0 1 0 7H7",
  plus: "M8 3v10M3 8h10",
};

/** @param {{ name: keyof typeof PATHS, className?: string }} props */
export default function Icon({ name, className = "" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`size-4 shrink-0 ${className}`}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
