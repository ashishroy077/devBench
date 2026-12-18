import type { ToolCategory, ToolMeta } from '../types/tools';

export const CATEGORY_LABELS: Record<ToolCategory, string> = {
  formatters: 'Formatters & Validators',
  compare: 'Compare & Diff',
  testing: 'Regex & Debugging',
};

export const TOOLS: ToolMeta[] = [
  {
    id: 'json',
    path: '/json',
    title: 'JSON Formatter & Validator',
    shortTitle: 'JSON Formatter',
    description: 'Pretty-print, minify, sort keys, and inspect syntax errors with exact line/column pointers.',
    category: 'formatters',
    keywords: ['json', 'format', 'pretty', 'minify', 'validate', 'lint', 'sort keys', 'beautify'],
    shortcut: '1',
  },
  {
    id: 'yaml',
    path: '/yaml',
    title: 'YAML Formatter & Validator',
    shortTitle: 'YAML Formatter',
    description: 'Validate YAML with error pointers, reformat indentation, preserve comments, and export JSON.',
    category: 'formatters',
    keywords: ['yaml', 'yml', 'format', 'validate', 'comments', 'indent', 'kubernetes', 'config'],
    shortcut: '2',
  },
  {
    id: 'json-diff',
    path: '/json-diff',
    title: 'JSON Compare / Diff',
    shortTitle: 'JSON Diff',
    description: 'Side-by-side and inline structural JSON diff with ignore key order and copyable JSONPaths.',
    category: 'compare',
    keywords: ['json', 'diff', 'compare', 'structural', 'jsonpath', 'merge', 'patch'],
    shortcut: '3',
  },
  {
    id: 'yaml-diff',
    path: '/yaml-diff',
    title: 'YAML Compare / Diff',
    shortTitle: 'YAML Diff',
    description: 'Compare parsed YAML structures semantically or inspect raw line-by-line text differences.',
    category: 'compare',
    keywords: ['yaml', 'yml', 'diff', 'compare', 'structural', 'equivalence', 'k8s'],
    shortcut: '4',
  },
  {
    id: 'text-diff',
    path: '/text-diff',
    title: 'Text Compare / Diff Checker',
    shortTitle: 'Text Diff',
    description: 'Side-by-side and unified diff with line, word, or character granularity and whitespace/case toggles.',
    category: 'compare',
    keywords: ['text', 'diff', 'compare', 'unified', 'side-by-side', 'patch', 'word', 'char'],
    shortcut: '5',
  },
  {
    id: 'regex',
    path: '/regex',
    title: 'Regex Tester & Debugger',
    shortTitle: 'Regex Tester',
    description: 'Live match highlighting, capture groups, replace preview, quick reference, and ReDoS worker guard.',
    category: 'testing',
    keywords: ['regex', 'regexp', 'regular expression', 'match', 'groups', 'replace', 'redos', 'debug'],
    shortcut: '6',
  },
];

export function getToolByPath(pathname: string): ToolMeta | undefined {
  return TOOLS.find((t) => t.path === pathname);
}
