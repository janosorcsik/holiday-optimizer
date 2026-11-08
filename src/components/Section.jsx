/** @param {{ title: string, aside?: import("react").ReactNode, children: import("react").ReactNode }} props */
export default function Section({ title, aside = null, children }) {
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}
