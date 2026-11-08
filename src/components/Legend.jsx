const ITEMS = [
  ["bg-white/5", "Hétvége"],
  ["bg-amber-500/15 inset-ring inset-ring-amber-400/40", "Ünnep"],
  ["inset-ring-2 inset-ring-amber-400/50", "Pihenőnap"],
  ["bg-rose-500/10 inset-ring-2 inset-ring-rose-400/70", "Ledolgozós szombat"],
  ["bg-emerald-500/15 inset-ring inset-ring-emerald-400/40", "Kivett szabi"],
  ["bg-blue-500/15 inset-ring-2 inset-ring-blue-400/60", "Javasolt szabi"],
];

export default function Legend() {
  return (
    <ul className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1">
      {ITEMS.map(([swatch, label]) => (
        <li
          key={label}
          className="flex items-center gap-1.5 text-xs text-foreground-subtle"
        >
          <span className={`inline-block size-3 rounded-sm ${swatch}`} />
          {label}
        </li>
      ))}
    </ul>
  );
}
