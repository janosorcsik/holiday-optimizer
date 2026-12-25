/** @param {{ title: string, aside?: import("react").ReactNode, collapsible?: boolean, children: import("react").ReactNode }} props */
export default function Section({
  title,
  aside = null,
  collapsible = false,
  children,
}) {
  const heading = (
    <h2 className="text-base font-semibold text-foreground">{title}</h2>
  );
  if (collapsible)
    return (
      <details>
        <summary className="mb-3 min-h-11 cursor-pointer content-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sys-blue [&>h2]:inline">
          {heading}
        </summary>
        {children}
      </details>
    );
  return (
    <section>
      <div className="mb-3 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {heading}
        {aside}
      </div>
      {children}
    </section>
  );
}
