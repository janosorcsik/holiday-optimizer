/**
 * Egyszerre egy kérést számol. Ha új kérés jön, mielőtt az előző elkészült,
 * a futó workert leállítja, így az elavult számolás nem tartja fel az újat.
 * @param {() => Worker} spawn
 * @param {{ onResult: (params: object, results: object) => void, onError: (params: object) => void }} handlers
 */
export function createOptimizerClient(spawn, { onResult, onError }) {
  let worker = null;
  let current = null;
  let lastId = 0;

  const stop = () => {
    worker?.terminate();
    worker = null;
    current = null;
  };

  const start = () => {
    const w = spawn();
    w.onmessage = ({ data }) => {
      if (!current || data.id !== current.id) return;
      const { params } = current;
      current = null;
      onResult(params, data.results);
    };
    w.onerror = (event) => {
      event.preventDefault?.();
      const params = current?.params;
      stop();
      if (params) onError(params);
    };
    return w;
  };

  return {
    request(params) {
      if (current) stop();
      worker ??= start();
      current = { id: ++lastId, params };
      worker.postMessage({ id: current.id, ...params });
    },
    dispose: stop,
  };
}
