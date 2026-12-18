import { evaluateRegex, type RegexEvalResult } from '../utils/regexUtils';

export interface RegexWorkerRequest {
  id: number;
  pattern: string;
  flags: string;
  testString: string;
  replacement?: string;
  maxMatches?: number;
}

export interface RegexWorkerResponse {
  id: number;
  result: RegexEvalResult;
}

self.onmessage = (event: MessageEvent<RegexWorkerRequest>) => {
  const { id, pattern, flags, testString, replacement, maxMatches } = event.data;
  const result = evaluateRegex(pattern, flags, testString, replacement, maxMatches);
  const response: RegexWorkerResponse = { id, result };
  self.postMessage(response);
};
