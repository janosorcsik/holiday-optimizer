import { optimize, type OptimizeParams, type OptimizeResult } from "./optimize";
import { STRATEGY_KEYS, type StrategyKey } from "./strategies";

export type OptimizerRequest = Required<Omit<OptimizeParams, "strategy">>;

export type OptimizerResults = Record<StrategyKey, OptimizeResult>;

globalThis.onmessage = ({ data }: MessageEvent<OptimizerRequest>) => {
  const results = Object.fromEntries(
    STRATEGY_KEYS.map((strategy) => [
      strategy,
      optimize({ ...data, strategy }),
    ]),
  ) as OptimizerResults;
  globalThis.postMessage(results);
};
