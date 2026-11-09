/** @param {{ title: string, aside?: import("react").ReactNode, children: import("react").ReactNode }} props */
export default function Section({ title, aside = null, children }) {
  return (
    <section>
      <div className="mb-3 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
