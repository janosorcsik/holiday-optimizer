import { useMemo, useState } from "react";
import { buildCalendar, type CalendarDay } from "./calendar/buildCalendar";
import { hasWorkCalendar } from "./data/hu/workCalendar";
import { useOptimizer } from "./optimizer/useOptimizer";
import { usableStrategy } from "./optimizer/strategies";
import { usePlanner } from "./state/usePlanner";
import { todayIso, type IsoDate } from "./lib/date";
import Section from "./components/Section";
import Segmented from "./components/Segmented";
import Budget from "./components/Budget";
import WorkCalendarEditor from "./components/WorkCalendarEditor";
import YearCalendar from "./components/YearCalendar";
import Icon from "./components/Icon";
import Stats from "./components/Stats";
import { buttonClass } from "./components/controls";
import StrategyPicker from "./components/StrategyPicker";

/** Ennyi napot lát az optimalizáló a szomszédos évekből. */
const CONTEXT_DAYS = 14;

const thisYear = new Date().getFullYear();
/** Az év utolsó két hetében már a következő évet érdemes tervezni. */
const startYear = todayIso() >= `${thisYear}-12-18` ? thisYear + 1 : thisYear;
const YEARS = [thisYear, thisYear + 1];

export default function App() {
  const { year, strategy, maxPerMonth, plan, previous, next, dispatch } =
    usePlanner(startYear, YEARS);
  const today = todayIso();

  const calendar = useMemo(
    () =>
      buildCalendar(year, {
        workingSaturdays: plan.workingSaturdays,
        restDays: plan.restDays,
        pto: plan.pto,
      }),
    [year, plan.workingSaturdays, plan.restDays, plan.pto],
  );
  const before = useMemo(
    () => buildCalendar(year - 1, previous).slice(-CONTEXT_DAYS),
    [year, previous],
  );
  const after = useMemo(
    () => buildCalendar(year + 1, next).slice(0, CONTEXT_DAYS),
    [year, next],
  );

  const monthLimit = useMemo(() => {
    const counts = new Array<number>(12).fill(0);
    calendar.forEach((d) => {
      const month = Number(d.date.slice(5, 7)) - 1;
      if (!d.isOff) counts[month] = (counts[month] ?? 0) + 1;
    });
    return Math.max(...counts);
  }, [calendar]);

  const monthCap =
    maxPerMonth === null ? null : Math.min(maxPerMonth, monthLimit);

  const params = useMemo(
    () => ({
      days: calendar,
      before,
      after,
      budget: plan.budget,
      today,
      maxPerMonth: monthCap,
    }),
    [calendar, before, after, plan.budget, today, monthCap],
  );
  const { answered, results, pending, failed } = useOptimizer(params);

  // Évváltáskor az előző év marad a naptárban, amíg az új terv elkészül, így a
  // napok és a javaslat egyszerre váltanak.
  const otherYear =
    answered !== null && answered.days[0]?.date !== calendar[0]?.date;
  const view = otherYear ? answered : params;

  const active = usableStrategy(results, strategy);
  const result = results?.[active] ?? null;
  const days = useMemo(() => {
    if (!result) return view.days;
    const planned = new Set(
      result.days.filter((d) => d.planned).map((d) => d.date),
    );
    return view.days.map((d) =>
      planned.has(d.date) && !d.isOff && !d.pto ? { ...d, planned: true } : d,
    );
  }, [view.days, result]);
  // Az évhatáron átnyúló szünet szomszéd évi napjai is látszanak a naptárban.
  const breaks = result?.breaks ?? [];
  const inBreak = (d: CalendarDay) =>
    breaks.some((b) => b.start <= d.date && d.date <= b.end);
  const booked = plan.pto.length;
  const [undo, setUndo] = useState<{ year: number; pto: IsoDate[] } | null>(
    null,
  );
  const canUndo = undo !== null && undo.year === year && booked === 0;

  // Az első terv előtt nincs mit mutatni: a számok és a jelölések csak ugranának.
  if (!answered) return null;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-12 px-6 py-12">
      <header>
        <h1 className="text-2xl font-bold">Szabioptimalizáló</h1>
        <p className="mt-1 text-foreground-secondary">
          Hol érdemes kivenni a szabadnapokat, hogy a lehető leghosszabb
          szünetet kapd?
        </p>
      </header>

      <div className="flex flex-col gap-12 lg:flex-row lg:items-start">
        <aside className="flex flex-col gap-12 lg:sticky lg:top-0 lg:-mx-3 lg:-my-6 lg:max-h-dvh lg:w-86 lg:shrink-0 lg:overflow-y-auto lg:px-3 lg:py-6">
          <Section title="Melyik évre tervezel?">
            <Segmented
              label="Év"
              value={year}
              options={YEARS}
              onChange={(value) => dispatch({ type: "year", year: value })}
            />
          </Section>
          <Section title="Mennyi szabid van?">
            <Budget
              monthLimit={monthLimit}
              budget={plan.budget}
              booked={booked}
              onChange={(value) => dispatch({ type: "budget", value })}
              maxPerMonth={monthCap}
              onMaxPerMonth={(value) =>
                dispatch({ type: "maxPerMonth", value })
              }
            />
          </Section>
          <Section title="Hogyan szeretnéd kivenni?">
            <StrategyPicker
              value={active}
              results={results}
              onChange={(value) => dispatch({ type: "strategy", value })}
            />
          </Section>
          <Section title="Munkarend módosítása" collapsible>
            <p className="mb-6 text-sm text-foreground-secondary">
              Ledolgozós szombatok és áthelyezett pihenőnapok.{" "}
              {hasWorkCalendar(year)
                ? "Az évi rendelet napjai már benne vannak."
                : "Ehhez az évhez még nincs beépített rendelet."}
            </p>
            <WorkCalendarEditor
              year={year}
              plan={plan}
              calendar={calendar}
              dispatch={dispatch}
            />
          </Section>
        </aside>

        <main
          aria-busy={pending}
          className="flex min-w-0 flex-1 flex-col gap-12"
        >
          <Section
            title="Javasolt terv"
            aside={
              <span role="status" className="text-sm text-foreground-secondary">
                {pending ? "Számolás…" : ""}
              </span>
            }
          >
            <Stats stats={result?.stats ?? null} failed={failed} />
          </Section>

          <Section
            title="Naptár"
            aside={
              <button
                type="button"
                disabled={booked === 0 && !canUndo}
                onClick={() => {
                  if (!canUndo) setUndo({ year, pto: plan.pto });
                  dispatch({ type: "setPto", pto: canUndo ? undo.pto : [] });
                }}
                className={`${buttonClass} w-44`}
              >
                {canUndo && <Icon name="undo" />}
                {canUndo ? "Visszavonás" : "Jelölések törlése"}
              </button>
            }
          >
            <YearCalendar
              year={Number(view.days[0]!.date.slice(0, 4))}
              days={days}
              leading={view.before.filter(inBreak)}
              trailing={view.after.filter(inBreak)}
              today={today}
              onToggle={(date) => dispatch({ type: "togglePto", date })}
            />
          </Section>
        </main>
      </div>
    </div>
  );
}
