import { useEffect, useRef, useState } from "react";

/**
 * Az összes stratégiát egy Web Workerben számolja, hogy nagy keret vagy havi
 * korlát mellett se akadjon a felület. A `params` objektumnak memoizáltnak
 * kell lennie: amíg a legutóbbi válasz nem ehhez a `params`-hoz tartozik,
 * `pending` igaz.
 * @param {{ days: any[], budget: number, today: string, maxPerMonth: number | null }} params
 * @returns {{ results: Record<string, any> | null, pending: boolean }}
 */
export function useOptimizer(params) {
  const [answer, setAnswer] = useState({ params: null, results: null });
  const worker = useRef(null);
  const requestId = useRef(0);
  const inflight = useRef(new Map());

  useEffect(() => {
    const w = new Worker(new URL("./worker.js", import.meta.url), {
      type: "module",
    });
    const pendingParams = inflight.current;
    w.onmessage = ({ data }) => {
      const forParams = pendingParams.get(data.id);
      pendingParams.delete(data.id);
      if (data.id !== requestId.current) return;
      setAnswer({ params: forParams, results: data.results });
    };
    worker.current = w;
    return () => {
      w.terminate();
      worker.current = null;
      pendingParams.clear();
    };
  }, []);

  useEffect(() => {
    const id = ++requestId.current;
    inflight.current.set(id, params);
    worker.current?.postMessage({ id, ...params });
  }, [params]);

  return { results: answer.results, pending: answer.params !== params };
}
