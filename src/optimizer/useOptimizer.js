import { useEffect, useRef, useState } from "react";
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
  const [answer, setAnswer] = useState({
    params: null,
    results: null,
    failed: false,
  });
  const client = useRef(null);

  useEffect(() => {
    const c = createOptimizerClient(spawn, {
      onResult: (forParams, results) =>
        setAnswer({ params: forParams, results, failed: false }),
      onError: (forParams) =>
        setAnswer({ params: forParams, results: null, failed: true }),
    });
    client.current = c;
    return () => {
      c.dispose();
      client.current = null;
    };
  }, []);

  useEffect(() => {
    client.current?.request(params);
  }, [params]);

  const settled = answer.params === params;
  return {
    results: answer.results,
    pending: !settled,
    failed: settled && answer.failed,
  };
}
