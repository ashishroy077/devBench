import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ComputeWorkerPayload,
  ComputeWorkerRequest,
  ComputeWorkerResponse,
} from '../workers/compute.worker';
import type { RegexEvalResult } from '../utils/regexUtils';
import type { RegexWorkerRequest, RegexWorkerResponse } from '../workers/regex.worker';

type RequestBody =
  | Omit<Extract<ComputeWorkerRequest, { type: 'json-format' }>, 'id'>
  | Omit<Extract<ComputeWorkerRequest, { type: 'json-diff' }>, 'id'>
  | Omit<Extract<ComputeWorkerRequest, { type: 'yaml-format' }>, 'id'>
  | Omit<Extract<ComputeWorkerRequest, { type: 'yaml-diff' }>, 'id'>
  | Omit<Extract<ComputeWorkerRequest, { type: 'text-diff' }>, 'id'>;

export function useComputeWorker() {
  const workerRef = useRef<Worker | null>(null);
  const nextIdRef = useRef(1);
  const pendingRef = useRef<Map<number, (payload: ComputeWorkerPayload) => void>>(new Map());

  const ensureWorker = useCallback(() => {
    if (!workerRef.current) {
      const worker = new Worker(new URL('../workers/compute.worker.ts', import.meta.url), {
        type: 'module',
      });
      worker.onmessage = (event: MessageEvent<ComputeWorkerResponse>) => {
        const { id, payload } = event.data;
        const resolve = pendingRef.current.get(id);
        if (resolve) {
          pendingRef.current.delete(id);
          resolve(payload);
        }
      };
      workerRef.current = worker;
    }
    return workerRef.current;
  }, []);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
      pendingRef.current.clear();
    };
  }, []);

  const runTask = useCallback(
    <T extends ComputeWorkerPayload>(request: RequestBody): Promise<T> => {
      const worker = ensureWorker();
      const id = nextIdRef.current++;
      return new Promise<T>((resolve) => {
        pendingRef.current.set(id, (payload) => resolve(payload as T));
        worker.postMessage({ ...request, id } as ComputeWorkerRequest);
      });
    },
    [ensureWorker]
  );

  return { runTask };
}

export interface RegexWorkerState {
  running: boolean;
  timedOut: boolean;
  terminatedManually: boolean;
  result: RegexEvalResult | null;
}

export function useRegexWorker(timeoutMs = 2000) {
  const workerRef = useRef<Worker | null>(null);
  const timerRef = useRef<number | null>(null);
  const latestIdRef = useRef(0);

  const [state, setState] = useState<RegexWorkerState>({
    running: false,
    timedOut: false,
    terminatedManually: false,
    result: null,
  });

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const killWorker = useCallback(() => {
    clearTimer();
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  }, [clearTimer]);

  useEffect(() => {
    return () => {
      killWorker();
    };
  }, [killWorker]);

  const terminate = useCallback(() => {
    latestIdRef.current += 1;
    killWorker();
    setState((prev) => ({
      ...prev,
      running: false,
      timedOut: false,
      terminatedManually: true,
    }));
  }, [killWorker]);

  const evaluate = useCallback(
    (pattern: string, flags: string, testString: string, replacement?: string) => {
      // If a worker is already running, terminate it immediately so slow inputs don't queue
      if (workerRef.current) {
        killWorker();
      }

      const id = ++latestIdRef.current;
      const worker = new Worker(new URL('../workers/regex.worker.ts', import.meta.url), {
        type: 'module',
      });
      workerRef.current = worker;

      setState((prev) => ({
        ...prev,
        running: true,
        timedOut: false,
        terminatedManually: false,
      }));

      worker.onmessage = (event: MessageEvent<RegexWorkerResponse>) => {
        if (event.data.id !== latestIdRef.current) return;
        clearTimer();
        worker.terminate();
        workerRef.current = null;
        setState({
          running: false,
          timedOut: false,
          terminatedManually: false,
          result: event.data.result,
        });
      };

      worker.onerror = () => {
        if (id !== latestIdRef.current) return;
        clearTimer();
        worker.terminate();
        workerRef.current = null;
        setState({
          running: false,
          timedOut: false,
          terminatedManually: false,
          result: {
            valid: false,
            error: 'Worker execution error while evaluating regex.',
            matches: [],
            truncated: false,
            elapsedMs: 0,
          },
        });
      };

      timerRef.current = window.setTimeout(() => {
        if (id !== latestIdRef.current) return;
        killWorker();
        setState((prev) => ({
          ...prev,
          running: false,
          timedOut: true,
          terminatedManually: false,
        }));
      }, timeoutMs);

      const req: RegexWorkerRequest = {
        id,
        pattern,
        flags,
        testString,
        replacement,
      };
      worker.postMessage(req);
    },
    [clearTimer, killWorker, timeoutMs]
  );

  return { ...state, evaluate, terminate };
}
