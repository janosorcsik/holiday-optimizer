import { useCallback, useMemo, useState } from "react";
import { buildCalendar } from "./calendar/buildCalendar.js";
import { hasWorkCalendar } from "./data/hu/workCalendar.js";
import { useOptimizer } from "./optimizer/useOptimizer.js";
import { usableStrategy } from "./optimizer/strategies.js";
import { usePlanner } from "./state/usePlanner.js";
import { todayIso } from "./lib/date.js";
import Section from "./components/Section.jsx";
import Segmented from "./components/Segmented.jsx";
import Budget, { BUDGET_MAX } from "./components/Budget.jsx";
import WorkCalendarEditor from "./components/DayList.jsx";
import YearCalendar from "./components/YearCalendar.jsx";
import Legend from "./components/Legend.jsx";
import Stats from "./components/Stats.jsx";
import { buttonClass } from "./components/controls.js";
import StrategyPicker from "./components/StrategyPicker.jsx";

const disabledClass =
  "disabled:cursor-not-allowed disabled:text-foreground-subtle disabled:inset-ring-foreground/10";

/** Ennyi napot lát az optimalizáló a szomszédos évekből. */
const CONTEXT_DAYS = 14;

const NO_DAYS = [];

const thisYear = new Date().getFullYear();
/** Az év utolsó két hetében már a következő évet érdemes tervezni. */
const startYear = todayIso() >= `${thisYear}-12-18` ? thisYear + 1 : thisYear;
const YEAR_VALUES = [thisYear, thisYear + 1];
const YEARS = YEAR_VALUES.map((y) => ({
  value: y,
  label: String(y),
}));

export default function App() {
  const { year, strategy, maxPerMonth, plan, previous, next, dispatch } =
    usePlanner(startYear, YEAR_VALUES);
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
    const counts = new Array(12).fill(0);
    calendar.forEach((d) => {
      if (!d.isOff) counts[Number(d.date.slice(5, 7)) - 1]++;
    });
    return Math.max(...counts);
  }, [calendar]);

  const budget = Math.min(plan.budget, BUDGET_MAX);
  const monthCap =
    maxPerMonth === null ? null : Math.min(maxPerMonth, monthLimit);

  const params = useMemo(
    () => ({
      days: calendar,
      before,
      after,
      budget,
      today,
      maxPerMonth: monthCap,
    }),
    [calendar, before, after, budget, today, monthCap],
  );
  const { results, pending, failed } = useOptimizer(params);

  const active = usableStrategy(results, strategy);
  const result = results?.[active] ?? null;
  const days = useMemo(() => {
    if (!result) return calendar;
    const planned = new Set(
      result.days.filter((d) => d.planned).map((d) => d.date),
    );
    return calendar.map((d) =>
      planned.has(d.date) && !d.isOff && !d.pto ? { ...d, planned: true } : d,
    );
  }, [calendar, result]);
  // Az évhatáron átnyúló szünet szomszéd évi napjai, hogy a naptárban is látsszanak.
  const leading = useMemo(() => {
    const first = result?.breaks.find((b) => b.earlier > 0);
    return first && first.start.startsWith(`${year - 1}-`)
      ? before.slice(-first.earlier)
      : NO_DAYS;
  }, [result, before, year]);
  const trailing = useMemo(() => {
    const last = result?.breaks.find((b) => b.later > 0);
    return last && last.end.startsWith(`${year + 1}-`)
      ? after.slice(0, last.later)
      : NO_DAYS;
  }, [result, after, year]);
  const booked = plan.pto.length;
  const hasMarks = booked > 0;
  const [undo, setUndo] = useState(null);
  const canUndo = undo !== null && undo.year === year && !hasMarks;
  const onToggle = useCallback(
    (date) => dispatch({ type: "togglePto", date }),
    [dispatch],
  );

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-12 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Szabioptimalizáló</h1>
          <p className="mt-1 text-foreground-secondary">
            Hol érdemes kivenni a szabadnapokat, hogy a lehető leghosszabb
            szünetet kapd?
          </p>
        </div>
        <Segmented
          label="Év"
          value={year}
          options={YEARS}
          onChange={(value) => dispatch({ type: "year", year: value })}
        />
      </header>

      <div className="flex flex-col gap-12 lg:flex-row lg:items-start">
        <aside className="flex flex-col gap-10 lg:w-80 lg:shrink-0">
          <Section title="Mennyi szabid van?">
            <Budget
              monthLimit={monthLimit}
              budget={budget}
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
              Ledolgozós szombatok és áthelyezett pihenőnapok. Az optimalizáló
              ezeket is figyelembe veszi.{" "}
              {hasWorkCalendar(year)
                ? `A ${year}. évi munkarend-rendelet napjai előre be vannak töltve.`
                : `Ehhez az évhez nincs beépített munkarend-rendelet: ha lesz áthelyezett munkanap, itt tudod megadni.`}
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
            title="Szünetek"
            aside={
              <span role="status" className="text-foreground-secondary">
                {pending ? "Számolás…" : ""}
              </span>
            }
          >
            {failed && (
              <p role="alert" className="text-negative">
                A számolás nem sikerült. Próbáld kisebb kerettel vagy havi
                korlát nélkül.
              </p>
            )}
            {result && <Stats stats={result.stats} />}
          </Section>

          <section aria-label="Naptár">
            <Legend />
            <YearCalendar
              year={year}
              days={days}
              leading={leading}
              trailing={trailing}
              today={today}
              onToggle={onToggle}
              actions={
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!canUndo}
                    onClick={() => dispatch({ type: "setPto", pto: undo.pto })}
                    className={`${buttonClass} ${disabledClass}`}
                  >
                    Visszavonás
                  </button>
                  <button
                    type="button"
                    disabled={!hasMarks}
                    onClick={() => {
                      setUndo({ year, pto: plan.pto });
                      dispatch({ type: "clearPto" });
                    }}
                    className={`${buttonClass} ${disabledClass}`}
                  >
                    Jelölések törlése
                  </button>
                </div>
              }
            />
          </section>
        </main>
      </div>
    </div>
  );
}
