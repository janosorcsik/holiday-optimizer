import { useId, useState } from "react";
import Icon from "./Icon.jsx";

/** @param {{ title: string, aside?: import("react").ReactNode, collapsible?: boolean, children: import("react").ReactNode }} props */
export default function Section({
  title,
  aside = null,
  collapsible = false,
  children,
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (collapsible)
    return (
      <section>
        <h2 className="text-base font-semibold">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen(!open)}
            className="-mx-3 flex min-h-11 w-[calc(100%+--spacing(6))] cursor-pointer items-center justify-between gap-6 rounded-lg px-3 text-left font-semibold transition-colors hover:bg-fill"
          >
            {title}
            <Icon
              name="chevron"
              className={`text-foreground-secondary motion-safe:transition-transform ${open ? "rotate-90" : ""}`}
            />
          </button>
        </h2>
        <div id={id} hidden={!open} className="mt-3">
          {children}
        </div>
      </section>
    );
  return (
    <section className="flex flex-col gap-3">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className="text-base font-semibold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
