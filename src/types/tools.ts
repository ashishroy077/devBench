export type ToolId =
  | 'home'
  | 'json'
  | 'yaml'
  | 'convert'
  | 'json-diff'
  | 'yaml-diff'
  | 'text-diff'
  | 'regex'
  | 'jwt'
  | 'codec'
  | 'time-cron'
  | 'uuid'
  | 'config-gen'
  | 'qr-barcode'
  | 'hash-password'
  | 'sql'
  | 'markdown'
  | 'toml-env'
  | 'image'
  | 'pdf-resizer'
  | 'pdf-merger'
  | 'unlock-pdf'
  | 'color'
  | 'subnet'
  | 'chmod'
  | 'json-typescript'
  | 'rotate-pdf';

export type ToolCategory =
  | 'formatters'
  | 'compare'
  | 'testing'
  | 'encoding'
  | 'utilities'
  | 'security'
  | 'media';

export interface ToolMeta {
  id: Exclude<ToolId, 'home'>;
  path: string;
  title: string;
  shortTitle: string;
  description: string;
  category: ToolCategory;
  keywords: string[];
  shortcut?: string;
}

export type ThemeMode = 'dark' | 'light';
export type TabWidthOption = 2 | 4 | 'tab';

export interface UserPreferences {
  theme: ThemeMode;
  tabWidth: TabWidthOption;
  fontSize: number;
  sidebarCollapsed: boolean;
}

export interface SyntaxErrorInfo {
  message: string;
  line: number;
  column: number;
  offset?: number;
}
