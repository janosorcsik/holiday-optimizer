import { useEffect, useState } from "react";
import { createOptimizerClient } from "./client";
import type { OptimizerRequest, OptimizerResults } from "./worker";

const spawn = () =>
  new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });

interface Answer {
  params: OptimizerRequest | null;
  results: OptimizerResults | null;
}

/**
 * Az összes stratégiát egy Web Workerben számolja, hogy nagy keret vagy havi
 * korlát mellett se akadjon a felület. A `params` objektumnak memoizáltnak
 * kell lennie: amíg a legutóbbi válasz nem ehhez a `params`-hoz tartozik,
 * `pending` igaz. Az `answered` az a `params`, amihez a `results` tartozik, az
 * első válaszig null.
 */
export function useOptimizer(params: OptimizerRequest) {
  const [answer, setAnswer] = useState<Answer>({ params: null, results: null });
  const [client] = useState(() =>
    createOptimizerClient<OptimizerRequest, OptimizerResults>(spawn, {
      onResult: (request, results) => setAnswer({ params: request, results }),
      onError: (request) => setAnswer({ params: request, results: null }),
    }),
  );

  useEffect(() => client.dispose, [client]);
  useEffect(() => client.request(params), [client, params]);

  const pending = answer.params !== params;
  return {
    answered: answer.params,
    results: answer.results,
    pending,
    failed: !pending && !answer.results,
  };
}
