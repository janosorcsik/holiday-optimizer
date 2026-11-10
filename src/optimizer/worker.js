import { optimize } from "./optimize.js";
import { STRATEGIES } from "./strategies.js";

/** @param {MessageEvent<{ id: number, days: any[], before: any[], after: any[], budget: number, today: string, maxPerMonth: number | null }>} event */
globalThis.onmessage = ({ data }) => {
  const { id, ...params } = data;
  const results = Object.fromEntries(
    Object.keys(STRATEGIES).map((strategy) => [
      strategy,
      optimize({ ...params, strategy }),
    ]),
  );
  globalThis.postMessage({ id, results });
};
