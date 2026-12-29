/** A worker által használt rész, hogy a teszt kis álworkerrel is futhasson. */
export type WorkerLike = Pick<
  Worker,
  "postMessage" | "terminate" | "onmessage" | "onerror"
>;

/**
 * Egyszerre egy kérést számol. Ha új kérés jön, mielőtt az előző elkészült,
 * a futó workert leállítja, így az elavult számolás nem tartja fel az újat. A
 * leállított worker kései jelzései nem számítanak.
 */
export function createOptimizerClient<Params, Result>(
  spawn: () => WorkerLike,
  {
    onResult,
    onError,
  }: {
    onResult: (params: Params, result: Result) => void;
    onError: (params: Params) => void;
  },
) {
  let worker: WorkerLike | null = null;
  let current: { params: Params } | null = null;

  const stop = () => {
    worker?.terminate();
    worker = null;
    current = null;
  };

  const start = () => {
    const w = spawn();
    w.onmessage = ({ data }: MessageEvent<Result>) => {
      if (w !== worker || !current) return;
      const { params } = current;
      current = null;
      onResult(params, data);
    };
    w.onerror = (event) => {
      if (w !== worker) return;
      event.preventDefault();
      const pending = current;
      stop();
      if (pending) onError(pending.params);
    };
    return w;
  };

  return {
    request(params: Params) {
      if (current) stop();
      worker ??= start();
      current = { params };
      worker.postMessage(params);
    },
    dispose: stop,
  };
}
