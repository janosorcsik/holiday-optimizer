import Icon from "./Icon.jsx";

/** @param {{ title: string, aside?: import("react").ReactNode, collapsible?: boolean, children: import("react").ReactNode }} props */
export default function Section({
  title,
  aside = null,
  collapsible = false,
  children,
}) {
  const heading = <h2 className="text-base font-semibold">{title}</h2>;
  if (collapsible)
    return (
      <details className="group">
        <summary className="-mx-3 flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 rounded-lg px-3 transition-colors hover:bg-fill [&::-webkit-details-marker]:hidden">
          {heading}
          <Icon
            name="chevron"
            className="text-foreground-secondary group-open:rotate-90 motion-safe:transition-transform"
          />
        </summary>
        <div className="mt-3">{children}</div>
      </details>
    );
  return (
    <section className="flex flex-col gap-3">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-2">
        {heading}
        {aside}
      </div>
      {children}
    </section>
  );
}
