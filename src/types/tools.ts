export type ToolId =
  | 'home'
  | 'json'
  | 'json-diff'
  | 'text-diff'
  | 'yaml'
  | 'yaml-diff'
  | 'regex';

export type ToolCategory = 'formatters' | 'compare' | 'testing';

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
