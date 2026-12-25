/**
 * Egyszerre egy kérést számol. Ha új kérés jön, mielőtt az előző elkészült,
 * a futó workert leállítja, így az elavult számolás nem tartja fel az újat. A
 * leállított worker kései jelzései nem számítanak.
 * @param {() => Worker} spawn
 * @param {{ onResult: (params: object, results: object) => void, onError: (params: object) => void }} handlers
 */
export function createOptimizerClient(spawn, { onResult, onError }) {
  let worker = null;
  let current = null;

  const stop = () => {
    worker?.terminate();
    worker = null;
    current = null;
  };

  const start = () => {
    const w = spawn();
    w.onmessage = ({ data }) => {
      if (w !== worker) return;
      const params = current;
      current = null;
      onResult(params, data);
    };
    w.onerror = (event) => {
      if (w !== worker) return;
      event.preventDefault?.();
      const params = current;
      stop();
      if (params) onError(params);
    };
    return w;
  };

  return {
    request(params) {
      if (current) stop();
      worker ??= start();
      current = params;
      worker.postMessage(params);
    },
    dispose: stop,
  };
}
