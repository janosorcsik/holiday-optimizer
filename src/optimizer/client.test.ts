import { describe, expect, it, vi } from "vitest";
import { createOptimizerClient, type WorkerLike } from "./client";

interface FakeWorker {
  posted: unknown[];
  terminated: boolean;
  onmessage: ((event: { data: unknown }) => void) | null;
  onerror: ((event: { preventDefault(): void }) => void) | null;
  postMessage(message: unknown): void;
  terminate(): void;
}

function setup() {
  const workers: FakeWorker[] = [];
  const spawn = () => {
    const w: FakeWorker = {
      posted: [],
      terminated: false,
      onmessage: null,
      onerror: null,
      postMessage(message) {
        this.posted.push(message);
      },
      terminate() {
        this.terminated = true;
      },
    };
    workers.push(w);
    // A teszt worker csak a használt részt valósítja meg.
    return w as unknown as WorkerLike;
  };
  const onResult = vi.fn();
  const onError = vi.fn();
  const client = createOptimizerClient<object, unknown>(spawn, {
    onResult,
    onError,
  });
  return { client, workers, onResult, onError };
}

describe("createOptimizerClient", () => {
  it("a választ a kérés paramétereivel adja vissza", () => {
    const { client, workers, onResult } = setup();
    const params = { budget: 20 };
    client.request(params);
    expect(workers[0]!.posted).toEqual([params]);
    workers[0]!.onmessage!({ data: { balanced: 1 } });
    expect(onResult).toHaveBeenCalledWith(params, { balanced: 1 });
  });

  it("kész worker újrahasznosul", () => {
    const { client, workers } = setup();
    client.request({ budget: 1 });
    workers[0]!.onmessage!({ data: {} });
    client.request({ budget: 2 });
    expect(workers).toHaveLength(1);
    expect(workers[0]!.terminated).toBe(false);
  });

  it("új kérés leállítja a még futó számolást", () => {
    const { client, workers, onResult } = setup();
    client.request({ budget: 1 });
    const params = { budget: 2 };
    client.request(params);
    expect(workers[0]!.terminated).toBe(true);
    expect(workers).toHaveLength(2);
    workers[0]!.onmessage!({ data: { stale: true } });
    expect(onResult).not.toHaveBeenCalled();
    workers[1]!.onmessage!({ data: { fresh: true } });
    expect(onResult).toHaveBeenCalledExactlyOnceWith(params, { fresh: true });
  });

  it("hiba után jelez, és a következő kérés új workert indít", () => {
    const { client, workers, onError, onResult } = setup();
    const params = { budget: 1 };
    client.request(params);
    workers[0]!.onerror!({ preventDefault() {} });
    expect(onError).toHaveBeenCalledExactlyOnceWith(params);
    expect(workers[0]!.terminated).toBe(true);
    client.request({ budget: 2 });
    workers[1]!.onmessage!({ data: {} });
    expect(onResult).toHaveBeenCalledTimes(1);
  });

  it("a leállított worker kései hibája nem állítja le az újat", () => {
    const { client, workers, onError, onResult } = setup();
    client.request({ budget: 1 });
    const params = { budget: 2 };
    client.request(params);
    workers[0]!.onerror!({ preventDefault() {} });
    expect(onError).not.toHaveBeenCalled();
    expect(workers[1]!.terminated).toBe(false);
    workers[1]!.onmessage!({ data: { fresh: true } });
    expect(onResult).toHaveBeenCalledExactlyOnceWith(params, { fresh: true });
  });

  it("dispose után nem jön több válasz", () => {
    const { client, workers, onResult } = setup();
    client.request({ budget: 1 });
    client.dispose();
    expect(workers[0]!.terminated).toBe(true);
    workers[0]!.onmessage!({ data: {} });
    expect(onResult).not.toHaveBeenCalled();
  });
});
