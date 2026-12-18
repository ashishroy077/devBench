import { compareJson, validateAndFormatJson, type JsonDiffResult, type JsonFormatResult } from '../utils/jsonUtils';
import { compareYaml, validateAndFormatYaml, type YamlDiffResult, type YamlFormatResult } from '../utils/yamlUtils';
import { computeTextDiff, type DiffGranularity, type TextDiffResult } from '../utils/diffUtils';
import type { TabWidthOption } from '../types/tools';

export type ComputeWorkerRequest =
  | {
      id: number;
      type: 'json-format';
      input: string;
      options: { indent?: TabWidthOption; sortKeys?: boolean; minify?: boolean };
    }
  | {
      id: number;
      type: 'json-diff';
      left: string;
      right: string;
      options: { ignoreKeyOrder: boolean; indent?: 2 | 4 };
    }
  | {
      id: number;
      type: 'yaml-format';
      input: string;
      options: { indent?: 2 | 4; sortKeys?: boolean };
    }
  | {
      id: number;
      type: 'yaml-diff';
      left: string;
      right: string;
      options: { ignoreKeyOrder: boolean };
    }
  | {
      id: number;
      type: 'text-diff';
      left: string;
      right: string;
      options: { granularity: DiffGranularity; ignoreWhitespace: boolean; ignoreCase: boolean };
    };

export type ComputeWorkerPayload =
  | JsonFormatResult
  | JsonDiffResult
  | YamlFormatResult
  | YamlDiffResult
  | TextDiffResult;

export interface ComputeWorkerResponse {
  id: number;
  type: ComputeWorkerRequest['type'];
  payload: ComputeWorkerPayload;
}

self.onmessage = (event: MessageEvent<ComputeWorkerRequest>) => {
  const req = event.data;
  let payload: ComputeWorkerPayload;

  switch (req.type) {
    case 'json-format':
      payload = validateAndFormatJson(req.input, req.options);
      break;
    case 'json-diff':
      payload = compareJson(req.left, req.right, req.options);
      break;
    case 'yaml-format':
      payload = validateAndFormatYaml(req.input, req.options);
      break;
    case 'yaml-diff':
      payload = compareYaml(req.left, req.right, req.options);
      break;
    case 'text-diff':
      payload = computeTextDiff(req.left, req.right, req.options);
      break;
  }

  const response: ComputeWorkerResponse = {
    id: req.id,
    type: req.type,
    payload,
  };
  self.postMessage(response);
};
