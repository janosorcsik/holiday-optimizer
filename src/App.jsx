import { useMemo, useState } from "react";
import { buildCalendar } from "./calendar/buildCalendar.js";
import { useOptimizer } from "./optimizer/useOptimizer.js";
import { STRATEGIES } from "./optimizer/strategies.js";
import { usePlanner } from "./state/usePlanner.js";
import { todayIso } from "./lib/date.js";
import Section from "./components/Section.jsx";
import Segmented from "./components/Segmented.jsx";
import Budget, { BUDGET_MAX } from "./components/Budget.jsx";
import WorkCalendarEditor from "./components/DayList.jsx";
import YearCalendar from "./components/YearCalendar.jsx";
import Legend from "./components/Legend.jsx";
import { Stats, BreakTable } from "./components/Results.jsx";
import { buttonClass } from "./components/controls.js";
import StrategyPicker from "./components/StrategyPicker.jsx";

const disabledClass =
  "disabled:cursor-not-allowed disabled:text-foreground-subtle disabled:inset-ring-foreground/10";

const thisYear = new Date().getFullYear();
const YEARS = [thisYear, thisYear + 1].map((y) => ({
  value: y,
  label: String(y),
}));

const emptyStats = (budget) => ({
  totalDaysOff: 0,
  breaks: 0,
  gain: 0,
  booked: 0,
  planned: 0,
  remaining: budget,
});

export default function App() {
  const { year, plan, dispatch } = usePlanner(thisYear);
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

  const monthLimit = useMemo(() => {
    const counts = new Array(12).fill(0);
    calendar.forEach((d) => {
      if (!d.isOff) counts[Number(d.date.slice(5, 7)) - 1]++;
    });
    return Math.max(...counts);
  }, [calendar]);

  const budget = Math.min(plan.budget, BUDGET_MAX);
  const maxPerMonth =
    plan.maxPerMonth === null ? null : Math.min(plan.maxPerMonth, monthLimit);

  const params = useMemo(
    () => ({
      days: calendar,
      budget,
      today,
      maxPerMonth,
    }),
    [calendar, budget, today, maxPerMonth],
  );
  const { results, pending } = useOptimizer(params);

  const result = results?.[plan.strategy] ?? {
    days: calendar,
    breaks: [],
    stats: emptyStats(budget),
  };
  const strategyStats = useMemo(
    () =>
      Object.fromEntries(
        Object.keys(STRATEGIES).map((key) => [
          key,
          results?.[key]?.stats ?? emptyStats(budget),
        ]),
      ),
    [results, budget],
  );
  const days = useMemo(() => {
    const planned = new Set(
      result.days.filter((d) => d.planned).map((d) => d.date),
    );
    return calendar.map((d) =>
      planned.has(d.date) && !d.isOff && !d.pto ? { ...d, planned: true } : d,
    );
  }, [calendar, result.days]);
  const hasMarks = calendar.some((d) => d.pto);
  const [undo, setUndo] = useState(null);
  const canUndo = undo !== null && undo.year === year && !hasMarks;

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
              stats={result.stats}
              onChange={(value) => dispatch({ type: "budget", value })}
              maxPerMonth={maxPerMonth}
              onMaxPerMonth={(value) =>
                dispatch({ type: "maxPerMonth", value })
              }
            />
          </Section>
          <Section title="Hogyan szeretnéd kivenni?">
            <StrategyPicker
              value={plan.strategy}
              stats={strategyStats}
              onChange={(value) => dispatch({ type: "strategy", value })}
            />
          </Section>
        </aside>

        <main
          aria-busy={pending}
          className="flex min-w-0 flex-1 flex-col gap-12"
        >
          <Section
            title={`${year} naptár`}
            aside={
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
          >
            <Legend />
            <YearCalendar
              days={days}
              today={today}
              onToggle={(date) => dispatch({ type: "togglePto", date })}
            />
          </Section>

          <Section
            title="Szünetek"
            aside={
              <span role="status" className="text-foreground-secondary">
                {pending ? "Számolás…" : ""}
              </span>
            }
          >
            <div className="flex flex-col gap-6">
              <Stats stats={result.stats} />
              {results && <BreakTable breaks={result.breaks} />}
            </div>
          </Section>

          <Section title="Munkarend módosítása">
            <p className="mb-6 text-foreground-secondary">
              Ledolgozós szombatok és áthelyezett pihenőnapok. Az optimalizáló
              ezeket is figyelembe veszi.
            </p>
            <WorkCalendarEditor year={year} plan={plan} dispatch={dispatch} />
          </Section>
        </main>
      </div>
    </div>
  );
}
