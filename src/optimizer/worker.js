import { optimize } from "./optimize.js";
import { STRATEGIES } from "./strategies.js";

/** @param {MessageEvent<{ days: any[], before: any[], after: any[], budget: number, today: string, maxPerMonth: number | null }>} event */
globalThis.onmessage = ({ data }) => {
  globalThis.postMessage(
    Object.fromEntries(
      Object.keys(STRATEGIES).map((strategy) => [
        strategy,
        optimize({ ...data, strategy }),
      ]),
    ),
  );
};
