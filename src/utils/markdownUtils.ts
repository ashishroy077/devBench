import { marked } from 'marked';
import DOMPurify from 'dompurify';

/**
 * Render Markdown to HTML and sanitize it. The output is the only thing
 * that may be injected into the DOM — raw marked output never is.
 */
export function renderMarkdownToSafeHtml(markdown: string): string {
  const rawHtml = marked.parse(markdown, { async: false, breaks: true, gfm: true }) as string;
  if (typeof DOMPurify.sanitize !== 'function') {
    throw new Error('Sanitizer unavailable in this environment.');
  }
  return DOMPurify.sanitize(rawHtml, { USE_PROFILES: { html: true } });
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function wrapHtmlDocument(title: string, bodyHtml: string): string {
  const esc = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.65; max-width: 760px; margin: 2rem auto; padding: 0 1rem; color: #111827; }
  pre { background: #f3f4f6; padding: 1rem; border-radius: 8px; overflow-x: auto; }
  code { font-family: ui-monospace, monospace; font-size: 0.9em; }
  table { border-collapse: collapse; } th, td { border: 1px solid #d1d5db; padding: 0.4rem 0.7rem; }
  blockquote { border-left: 3px solid #d1d5db; margin-left: 0; padding-left: 1rem; color: #4b5563; }
  img { max-width: 100%; }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>
`;
}
