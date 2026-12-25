const ITEMS = [
  ["bg-planned", "Javasolt szabi"],
  ["bg-sys-green", "Kivett szabi"],
  ["bg-fill", "Hétvége"],
  ["bg-sys-orange/20", "Ünnep"],
  ["inset-ring-2 inset-ring-sys-orange/60", "Pihenőnap"],
  ["bg-sys-red/15 inset-ring-2 inset-ring-sys-red/60", "Ledolgozós szombat"],
];

export default function Legend() {
  return (
    <ul className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2">
      {ITEMS.map(([swatch, label]) => (
        <li
          key={label}
          className="flex items-center gap-1.5 text-sm text-foreground-secondary"
        >
          <span aria-hidden="true" className={`size-4 rounded-sm ${swatch}`} />
          {label}
        </li>
      ))}
    </ul>
  );
}
