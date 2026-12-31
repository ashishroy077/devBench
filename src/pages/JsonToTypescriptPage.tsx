import React, { useMemo, useState } from 'react';
import { jsonToTypescript } from '../utils/jsonToTypescript';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import {
  CopyButton,
  ErrorBanner,
  ToolPageHeader,
  cardSurface,
  ghostBtn,
  hintClass,
  inputClass,
  labelClass,
  monoInputClass,
} from '../components/toolUi';

const SAMPLE = `{
  "id": 42,
  "name": "Ada",
  "email": null,
  "tags": ["admin", "beta"],
  "address": { "city": "London", "postcode": "SW1A 1AA" },
  "orders": [
    { "total": 19.99, "paid": true },
    { "total": 5, "paid": false, "note": "gift" }
  ]
}`;

export const JsonToTypescriptPage: React.FC = () => {
  useDocumentMeta({
    title: 'JSON to TypeScript — Generate Interfaces Locally | DevBench',
    description:
      'Paste JSON and generate TypeScript interfaces in your browser: nested objects, merged array shapes with optional keys, unions and null. No upload, no signup.',
    canonicalPath: '/tools/json-to-typescript',
  });

  const [input, setInput] = useState(SAMPLE);
  const [rootName, setRootName] = useState('User');
  const [exported, setExported] = useState(true);
  const [readonlyProps, setReadonlyProps] = useState(false);

  const result = useMemo(() => {
    if (!input.trim()) return { output: '', error: '' };
    try {
      const parsed: unknown = JSON.parse(input);
      return {
        output: jsonToTypescript(parsed, {
          rootName,
          exportInterfaces: exported,
          readonlyProps,
        }),
        error: '',
      };
    } catch (err) {
      return {
        output: '',
        error: err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON.',
      };
    }
  }, [input, rootName, exported, readonlyProps]);

  const download = () => {
    const blob = new Blob([result.output], { type: 'text/typescript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'types.ts';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <ToolPageHeader title="JSON to TypeScript">
        Paste an API response or config object and get TypeScript interfaces — nested objects become
        their own interfaces, arrays of objects merge into one shape with optional keys where a field
        is missing. Runs locally; your JSON never leaves the tab.
      </ToolPageHeader>

      <section className={`${cardSurface} space-y-4`}>
        <div className="flex flex-wrap items-end gap-4">
          <label className="w-44 space-y-1.5">
            <span className={labelClass}>Root interface name</span>
            <input
              className={inputClass}
              value={rootName}
              onChange={(e) => setRootName(e.target.value)}
              placeholder="Root"
              spellCheck={false}
            />
          </label>
          <label className="flex cursor-pointer items-center gap-2 pb-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
            <input type="checkbox" className="h-4 w-4 accent-[#2AC984]" checked={exported}
              onChange={(e) => setExported(e.target.checked)} />
            export interfaces
          </label>
          <label className="flex cursor-pointer items-center gap-2 pb-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
            <input type="checkbox" className="h-4 w-4 accent-[#2AC984]" checked={readonlyProps}
              onChange={(e) => setReadonlyProps(e.target.checked)} />
            readonly properties
          </label>
        </div>

        {result.error && <ErrorBanner message={result.error} />}

        <div className="grid gap-4 lg:grid-cols-2">
          <label className="space-y-1.5">
            <span className={labelClass}>JSON input</span>
            <textarea
              className={`${monoInputClass} h-80 w-full resize-y`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='{"id": 1, "name": "Ada"}'
              spellCheck={false}
              aria-label="JSON input"
            />
          </label>
          <div className="space-y-1.5">
            <span className={labelClass}>TypeScript output</span>
            <textarea
              className={`${monoInputClass} h-80 w-full resize-y`}
              value={result.output}
              readOnly
              placeholder="Interfaces appear here…"
              spellCheck={false}
              aria-label="TypeScript output"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CopyButton text={result.output} label="Copy TypeScript" />
          <button type="button" className={ghostBtn} disabled={!result.output} onClick={download}>
            Download types.ts
          </button>
          <span className={hintClass}>
            One sample only proves the shape you pasted — fields that are sometimes absent need a
            sample where they are missing (or add <code className="font-mono">?</code> by hand).
          </span>
        </div>
      </section>
    </div>
  );
};
