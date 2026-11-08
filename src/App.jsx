import { useMemo } from "react";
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
import StrategyPicker from "./components/StrategyPicker.jsx";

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
  const hasMarks = plan.pto.length > 0;

  return (
    <div className="min-h-dvh lg:flex">
      <aside className="scrollbar-thin border-b border-white/10 px-4 py-8 lg:sticky lg:top-0 lg:h-dvh lg:w-96 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-6 lg:py-10">
        <h1 className="font-display text-2xl font-bold tracking-tight text-balance text-foreground">
          Szabioptimalizáló
        </h1>
        <p className="mt-1 text-sm text-foreground-subtle">
          Ünnepek, ledolgozós szombatok, kivett szabik.
        </p>

        <div className="mt-6 flex flex-col gap-8">
          <Section title="Év" aside={null}>
            <Segmented
              id="year"
              label="Év"
              value={year}
              options={YEARS}
              onChange={(value) => dispatch({ type: "year", year: value })}
            />
          </Section>

          <Section title="Keret">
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

          <Section
            title="Stratégia"
            aside={
              <span className="text-xs text-foreground-subtle">
                plusz szabadnap
              </span>
            }
          >
            <StrategyPicker
              value={plan.strategy}
              stats={strategyStats}
              onChange={(value) => dispatch({ type: "strategy", value })}
            />
          </Section>

          <Section title="Munkarend">
            <WorkCalendarEditor year={year} plan={plan} dispatch={dispatch} />
          </Section>
        </div>
      </aside>

      <main
        aria-busy={pending}
        className="min-w-0 flex-1 px-(--page-px) py-8 transition-opacity duration-150 ease-out [--page-px:--spacing(4)] aria-busy:opacity-60 aria-busy:delay-200 lg:py-10 lg:[--page-px:--spacing(10)]"
      >
        <Stats stats={result.stats} />
        <div className="mt-8 mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="text-sm text-foreground-subtle">
            Kattints egy munkanapra, ha már kivetted szabinak.
          </p>
          {hasMarks && (
            <button
              type="button"
              onClick={() => dispatch({ type: "clearPto" })}
              className="text-sm text-foreground-muted underline-offset-4 transition-colors duration-150 ease-out hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              Jelölések törlése
            </button>
          )}
        </div>
        <Legend />
        <YearCalendar
          days={days}
          today={today}
          onToggle={(date) => dispatch({ type: "togglePto", date })}
        />
        <div className="mt-8">
          <BreakTable breaks={result.breaks} />
        </div>
      </main>
    </div>
  );
}
