export interface BenchmarkRow {
  task: string;
  toolATime: string;
  toolBTime: string;
  command: string;
  notes?: string;
}

export interface InstallCommand {
  label: string;
  platform: 'macOS' | 'Linux' | 'Windows' | 'Cross-platform';
  command: string;
}

export interface FeatureRow {
  feature: string;
  toolA: string;
  toolB: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface MigrationStep {
  title: string;
  command: string;
  note?: string;
}

export interface AffiliateNote {
  label: string;
  description: string;
  url?: string;
  ctaLabel?: string;
}

export interface ComparisonEntry {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  toolA: string;
  toolB: string;
  category: 'Search & Files' | 'Python & Packages' | 'Shell & Navigation' | 'Git & Diff' | 'AI Coding CLIs';
  batch: 1 | 2;
  featured: boolean;
  lastTested: string;
  benchmarkStatus: 'pending' | 'verified' | 'editorial';
  versionsTested: {
    toolA: string;
    toolB: string;
  };
  machineSpec: string;
  summary: string;
  verdict: {
    oneLiner: string;
    useAIf: string;
    useBIf: string;
  };
  benchmarkSummary?: string;
  benchmarkCommentary?: string;
  methodNote?: string;
  benchmarks: BenchmarkRow[];
  quickCommands?: {
    toolA: { command: string; comment?: string }[];
    toolB: { command: string; comment?: string }[];
  };
  pricing?: {
    summary: string;
    note?: string;
    rows: { plan: string; price: string; included: string }[];
  };
  sources?: { label: string; url: string }[];
  installCommands: {
    toolA: InstallCommand[];
    toolB: InstallCommand[];
  };
  features: FeatureRow[];
  whenAWins: string[];
  whenBWins: string[];
  migrationPath: MigrationStep[];
  faqs: FaqItem[];
  video?: {
    title: string;
    youtubeId?: string;
    duration?: string;
    status: 'planned' | 'live';
  };
  affiliate?: AffiliateNote;
  relatedComparisons: string[];
  relatedGuideSlug?: string;
  relatedToolPath?: string;
}

export interface GuideSection {
  heading: string;
  summary: string;
  examples: {
    label: string;
    command: string;
    output?: string;
  }[];
}

export interface GuideEntry {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  category: 'CLI Cheat-Sheet' | 'Workflow Guide';
  lastUpdated: string;
  readingTime: string;
  summary: string;
  testedVersion?: string;
  sampleFile?: { filename: string; content: string };
  installCommands: InstallCommand[];
  sections: GuideSection[];
  faqs?: FaqItem[];
  sources?: { label: string; url: string }[];
  methodNote?: string;
  relatedComparisons: string[];
  relatedToolPath?: string;
}
