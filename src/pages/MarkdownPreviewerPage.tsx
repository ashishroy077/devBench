import React, { useMemo, useState } from 'react';
import { Download, FileText, Trash2 } from 'lucide-react';
import { countWords, renderMarkdownToSafeHtml, wrapHtmlDocument } from '../utils/markdownUtils';
import { downloadTextFile } from '../utils/fileHelpers';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import {
  CopyButton,
  ErrorBanner,
  ToolPageHeader,
  cardSurface,
  ghostBtn,
  hintClass,
  labelClass,
  monoInputClass,
} from '../components/toolUi';

const SAMPLE = `# Release notes

Ship **faster** with *fewer* surprises.

## Highlights

- Live preview, sanitized before it touches the DOM
- GitHub-flavoured tables and task lists
- Export as \`.md\` or standalone \`.html\`

| Tool | Local? |
| --- | --- |
| This previewer | Yes |
| Upload-based editors | No |

- [x] Write the doc
- [ ] Ship it

> Your text never leaves this tab.

\`\`\`bash
rg "TODO" src/
\`\`\`
`;

export const MarkdownPreviewerPage: React.FC = () => {
  useDocumentMeta({
    title: 'Markdown Previewer (Live, Sanitized, Client-Side) | DevBench',
    description:
      'Write Markdown with a live sanitized preview in your browser. GitHub-flavoured Markdown, word count, copy HTML, download .md or standalone .html. Nothing is uploaded.',
    canonicalPath: '/tools/markdown-previewer',
  });

  const [input, setInput] = useState(SAMPLE);

  const { html, error } = useMemo(() => {
    try {
      return { html: renderMarkdownToSafeHtml(input), error: '' };
    } catch {
      return { html: '', error: 'Preview failed to render — the Markdown itself is untouched.' };
    }
  }, [input]);

  const words = countWords(input);
  const readingMins = Math.max(1, Math.round(words / 200));

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <ToolPageHeader title="Markdown Previewer">
        Live GitHub-flavoured Markdown preview, sanitized with DOMPurify before rendering so
        embedded scripts and event handlers are stripped. Everything runs locally — drafts never
        leave your browser.
      </ToolPageHeader>

      <section className={`${cardSurface} space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className={hintClass}>
            {words.toLocaleString()} words · {input.length.toLocaleString()} characters · ~
            {readingMins} min read
          </span>
          <div className="ml-auto flex flex-wrap gap-2">
            <button type="button" className={ghostBtn} onClick={() => setInput(SAMPLE)}>
              <FileText className="h-3.5 w-3.5" /> Sample
            </button>
            <button type="button" className={ghostBtn} onClick={() => setInput('')}>
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </button>
            <CopyButton text={html} label="Copy HTML" />
            <button type="button" className={ghostBtn} disabled={!input}
              onClick={() => downloadTextFile(input, 'document.md', 'text/markdown;charset=utf-8')}>
              <Download className="h-3.5 w-3.5" /> .md
            </button>
            <button type="button" className={ghostBtn} disabled={!html}
              onClick={() =>
                downloadTextFile(wrapHtmlDocument('Markdown document', html), 'document.html', 'text/html;charset=utf-8')
              }>
              <Download className="h-3.5 w-3.5" /> .html
            </button>
          </div>
        </div>

        {error && <ErrorBanner message={error} />}

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="md-input" className={labelClass}>Markdown</label>
            <textarea id="md-input" value={input} onChange={(e) => setInput(e.target.value)}
              rows={24} spellCheck={false} placeholder="# Start writing…"
              className={monoInputClass} />
          </div>
          <div className="space-y-1.5">
            <span className={labelClass}>Preview</span>
            <div
              aria-label="Rendered Markdown preview"
              className="markdown-preview min-h-[24rem] overflow-auto rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-5 py-4 text-sm leading-relaxed text-[#111827] dark:border-[#282B30] dark:bg-[#101214] dark:text-[#E5E7EB]"
              // Safe: html is DOMPurify-sanitized in renderMarkdownToSafeHtml.
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </div>
        <p className={hintClass}>
          Raw HTML in your Markdown is allowed through the sanitizer only where it is safe —
          scripts, iframes and <code className="font-mono">on*</code> handlers are removed, which
          is exactly what you want before pasting the HTML anywhere else.
        </p>
      </section>
    </div>
  );
};
