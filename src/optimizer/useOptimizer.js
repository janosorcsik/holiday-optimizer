import { useEffect, useState } from "react";
import { createOptimizerClient } from "./client.js";

const spawn = () =>
  new Worker(new URL("./worker.js", import.meta.url), { type: "module" });

/**
 * Az összes stratégiát egy Web Workerben számolja, hogy nagy keret vagy havi
 * korlát mellett se akadjon a felület. A `params` objektumnak memoizáltnak
 * kell lennie: amíg a legutóbbi válasz nem ehhez a `params`-hoz tartozik,
 * `pending` igaz.
 * @param {{ days: any[], before: any[], after: any[], budget: number, today: string, maxPerMonth: number | null }} params
 * @returns {{ results: Record<string, any> | null, pending: boolean, failed: boolean }}
 */
export function useOptimizer(params) {
  const [answer, setAnswer] = useState({ params: null, results: null });
  const [client] = useState(() =>
    createOptimizerClient(spawn, {
      onResult: (params, results) => setAnswer({ params, results }),
      onError: (params) => setAnswer({ params, results: null }),
    }),
  );

  useEffect(() => client.dispose, [client]);
  useEffect(() => client.request(params), [client, params]);

  const pending = answer.params !== params;
  return {
    results: answer.results,
    pending,
    failed: !pending && !answer.results,
  };
}
