import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ToolSeoContent } from './components/ToolSeoContent';
import { PreferencesProvider } from './contexts/PreferencesContext';
import { HomePage } from './pages/HomePage';
const CompareIndexPage = lazy(() =>
  import('./pages/CompareIndexPage').then((m) => ({ default: m.CompareIndexPage }))
);
const ComparisonDetailPage = lazy(() =>
  import('./pages/ComparisonDetailPage').then((m) => ({ default: m.ComparisonDetailPage }))
);
const ToolsIndexPage = lazy(() =>
  import('./pages/ToolsIndexPage').then((m) => ({ default: m.ToolsIndexPage }))
);
const GuidesIndexPage = lazy(() =>
  import('./pages/GuidesIndexPage').then((m) => ({ default: m.GuidesIndexPage }))
);
const GuideDetailPage = lazy(() =>
  import('./pages/GuideDetailPage').then((m) => ({ default: m.GuideDetailPage }))
);
const ReposIndexPage = lazy(() =>
  import('./pages/ReposIndexPage').then((m) => ({ default: m.ReposIndexPage }))
);
const RepoDetailPage = lazy(() =>
  import('./pages/RepoDetailPage').then((m) => ({ default: m.RepoDetailPage }))
);
const RepoOfTheWeekPage = lazy(() =>
  import('./pages/RepoOfTheWeekPage').then((m) => ({ default: m.RepoOfTheWeekPage }))
);
const ArticlesIndexPage = lazy(() =>
  import('./pages/ArticlesIndexPage').then((m) => ({ default: m.ArticlesIndexPage }))
);
const ArticleDetailPage = lazy(() =>
  import('./pages/ArticleDetailPage').then((m) => ({ default: m.ArticleDetailPage }))
);
const NewsletterPage = lazy(() =>
  import('./pages/NewsletterPage').then((m) => ({ default: m.NewsletterPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const MethodologyPage = lazy(() =>
  import('./pages/MethodologyPage').then((m) => ({ default: m.MethodologyPage }))
);
const AffiliateDisclosurePage = lazy(() =>
  import('./pages/AffiliateDisclosurePage').then((m) => ({ default: m.AffiliateDisclosurePage }))
);
const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((m) => ({ default: m.TermsPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const JsonFormatterPage = lazy(() =>
  import('./pages/JsonFormatterPage').then((m) => ({ default: m.JsonFormatterPage }))
);
const JsonDiffPage = lazy(() =>
  import('./pages/JsonDiffPage').then((m) => ({ default: m.JsonDiffPage }))
);
const TextDiffPage = lazy(() =>
  import('./pages/TextDiffPage').then((m) => ({ default: m.TextDiffPage }))
);
const YamlFormatterPage = lazy(() =>
  import('./pages/YamlFormatterPage').then((m) => ({ default: m.YamlFormatterPage }))
);
const YamlDiffPage = lazy(() =>
  import('./pages/YamlDiffPage').then((m) => ({ default: m.YamlDiffPage }))
);
const RegexTesterPage = lazy(() =>
  import('./pages/RegexTesterPage').then((m) => ({ default: m.RegexTesterPage }))
);
const ConverterPage = lazy(() =>
  import('./pages/ConverterPage').then((m) => ({ default: m.ConverterPage }))
);
const JwtDecoderPage = lazy(() =>
  import('./pages/JwtDecoderPage').then((m) => ({ default: m.JwtDecoderPage }))
);
const CodecPage = lazy(() =>
  import('./pages/CodecPage').then((m) => ({ default: m.CodecPage }))
);
const TimeCronPage = lazy(() =>
  import('./pages/TimeCronPage').then((m) => ({ default: m.TimeCronPage }))
);
const UuidGeneratorPage = lazy(() =>
  import('./pages/UuidGeneratorPage').then((m) => ({ default: m.UuidGeneratorPage }))
);
const ConfigGeneratorPage = lazy(() =>
  import('./pages/ConfigGeneratorPage').then((m) => ({ default: m.ConfigGeneratorPage }))
);
const QrBarcodeGeneratorPage = lazy(() =>
  import('./pages/QrBarcodeGeneratorPage').then((m) => ({ default: m.QrBarcodeGeneratorPage }))
);
const HashPasswordPage = lazy(() =>
  import('./pages/HashPasswordPage').then((m) => ({ default: m.HashPasswordPage }))
);
const SqlFormatterPage = lazy(() =>
  import('./pages/SqlFormatterPage').then((m) => ({ default: m.SqlFormatterPage }))
);
const MarkdownPreviewerPage = lazy(() =>
  import('./pages/MarkdownPreviewerPage').then((m) => ({ default: m.MarkdownPreviewerPage }))
);
const TomlEnvPage = lazy(() =>
  import('./pages/TomlEnvPage').then((m) => ({ default: m.TomlEnvPage }))
);
const ImageCompressorPage = lazy(() =>
  import('./pages/ImageCompressorPage').then((m) => ({ default: m.ImageCompressorPage }))
);
const PdfResizerPage = lazy(() =>
  import('./pages/PdfResizerPage').then((m) => ({ default: m.PdfResizerPage }))
);
const PdfMergerPage = lazy(() =>
  import('./pages/PdfMergerPage').then((m) => ({ default: m.PdfMergerPage }))
);
const PdfUnlockPage = lazy(() =>
  import('./pages/PdfUnlockPage').then((m) => ({ default: m.PdfUnlockPage }))
);
const ColorConverterPage = lazy(() =>
  import('./pages/ColorConverterPage').then((m) => ({ default: m.ColorConverterPage }))
);
const SubnetCalculatorPage = lazy(() =>
  import('./pages/SubnetCalculatorPage').then((m) => ({ default: m.SubnetCalculatorPage }))
);
const ChmodCalculatorPage = lazy(() =>
  import('./pages/ChmodCalculatorPage').then((m) => ({ default: m.ChmodCalculatorPage }))
);
const JsonToTypescriptPage = lazy(() =>
  import('./pages/JsonToTypescriptPage').then((m) => ({ default: m.JsonToTypescriptPage }))
);
const PdfRotatePage = lazy(() =>
  import('./pages/PdfRotatePage').then((m) => ({ default: m.PdfRotatePage }))
);
const ErrorsIndexPage = lazy(() =>
  import('./pages/ErrorsIndexPage').then((m) => ({ default: m.ErrorsIndexPage }))
);
const ErrorDetailPage = lazy(() =>
  import('./pages/ErrorDetailPage').then((m) => ({ default: m.ErrorDetailPage }))
);
const LeaderboardPage = lazy(() =>
  import('./pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage }))
);

const RouteLoader: React.FC = () => (
  <div className="flex min-h-[75vh] items-center justify-center p-8 text-xs font-mono text-slate-500 dark:text-slate-400">
    Loading...
  </div>
);

export const App: React.FC = () => {
  return (
    <PreferencesProvider>
      <BrowserRouter>
        <Layout>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />

              {/* Comparisons */}
              <Route path="/compare" element={<CompareIndexPage />} />
              <Route path="/compare/:slug" element={<ComparisonDetailPage />} />

              {/* Free Online Tools */}
              <Route path="/tools" element={<ToolsIndexPage />} />
              <Route path="/tools/json-formatter" element={<><JsonFormatterPage /><ToolSeoContent toolId="json" /></>} />
              <Route path="/tools/json-diff" element={<><JsonDiffPage /><ToolSeoContent toolId="json-diff" /></>} />
              <Route path="/tools/text-diff" element={<><TextDiffPage /><ToolSeoContent toolId="text-diff" /></>} />
              <Route path="/tools/yaml-formatter" element={<><YamlFormatterPage /><ToolSeoContent toolId="yaml" /></>} />
              <Route path="/tools/yaml-diff" element={<><YamlDiffPage /><ToolSeoContent toolId="yaml-diff" /></>} />
              <Route path="/tools/regex-tester" element={<><RegexTesterPage /><ToolSeoContent toolId="regex" /></>} />
              <Route path="/tools/format-converter" element={<><ConverterPage /><ToolSeoContent toolId="convert" /></>} />
              <Route path="/tools/jwt-decoder" element={<><JwtDecoderPage /><ToolSeoContent toolId="jwt" /></>} />
              <Route path="/tools/base64-url" element={<><CodecPage /><ToolSeoContent toolId="codec" /></>} />
              <Route path="/tools/time-cron" element={<><TimeCronPage /><ToolSeoContent toolId="time-cron" /></>} />
              <Route path="/tools/uuid-generator" element={<><UuidGeneratorPage /><ToolSeoContent toolId="uuid" /></>} />
              <Route path="/tools/config-generator" element={<><ConfigGeneratorPage /><ToolSeoContent toolId="config-gen" /></>} />
              <Route path="/tools/qr-barcode-generator" element={<><QrBarcodeGeneratorPage /><ToolSeoContent toolId="qr-barcode" /></>} />
              <Route path="/tools/hash-password-generator" element={<><HashPasswordPage /><ToolSeoContent toolId="hash-password" /></>} />
              <Route path="/tools/sql-formatter" element={<><SqlFormatterPage /><ToolSeoContent toolId="sql" /></>} />
              <Route path="/tools/markdown-previewer" element={<><MarkdownPreviewerPage /><ToolSeoContent toolId="markdown" /></>} />
              <Route path="/tools/toml-env" element={<><TomlEnvPage /><ToolSeoContent toolId="toml-env" /></>} />
              <Route path="/tools/image-compressor" element={<><ImageCompressorPage /><ToolSeoContent toolId="image" /></>} />
              <Route path="/tools/pdf-resizer" element={<><PdfResizerPage /><ToolSeoContent toolId="pdf-resizer" /></>} />
              <Route path="/tools/pdf-merger" element={<><PdfMergerPage /><ToolSeoContent toolId="pdf-merger" /></>} />
              <Route path="/tools/unlock-pdf" element={<><PdfUnlockPage /><ToolSeoContent toolId="unlock-pdf" /></>} />
              <Route path="/tools/color-converter" element={<><ColorConverterPage /><ToolSeoContent toolId="color" /></>} />
              <Route path="/tools/subnet-calculator" element={<><SubnetCalculatorPage /><ToolSeoContent toolId="subnet" /></>} />
              <Route path="/tools/chmod-calculator" element={<><ChmodCalculatorPage /><ToolSeoContent toolId="chmod" /></>} />
              <Route path="/tools/json-to-typescript" element={<><JsonToTypescriptPage /><ToolSeoContent toolId="json-typescript" /></>} />
              <Route path="/tools/rotate-pdf" element={<><PdfRotatePage /><ToolSeoContent toolId="rotate-pdf" /></>} />

              {/* Error Fixes & Leaderboard */}
              <Route path="/errors" element={<ErrorsIndexPage />} />
              <Route path="/errors/merge-conflict" element={<Navigate to="/errors/git-merge-conflict" replace />} />
              <Route path="/guides/git-merge-conflict" element={<Navigate to="/errors/git-merge-conflict" replace />} />
              <Route path="/errors/:slug" element={<ErrorDetailPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />

              {/* Legacy tool route redirects */}
              <Route path="/json" element={<Navigate to="/tools/json-formatter" replace />} />
              <Route path="/json-diff" element={<Navigate to="/tools/json-diff" replace />} />
              <Route path="/text-diff" element={<Navigate to="/tools/text-diff" replace />} />
              <Route path="/yaml" element={<Navigate to="/tools/yaml-formatter" replace />} />
              <Route path="/yaml-diff" element={<Navigate to="/tools/yaml-diff" replace />} />
              <Route path="/regex" element={<Navigate to="/tools/regex-tester" replace />} />
              <Route path="/convert" element={<Navigate to="/tools/format-converter" replace />} />
              <Route path="/jwt" element={<Navigate to="/tools/jwt-decoder" replace />} />
              <Route path="/codec" element={<Navigate to="/tools/base64-url" replace />} />
              <Route path="/time-cron" element={<Navigate to="/tools/time-cron" replace />} />
              <Route path="/hash" element={<Navigate to="/tools/hash-password-generator" replace />} />
              <Route path="/password-generator" element={<Navigate to="/tools/hash-password-generator" replace />} />
              <Route path="/sql" element={<Navigate to="/tools/sql-formatter" replace />} />
              <Route path="/markdown" element={<Navigate to="/tools/markdown-previewer" replace />} />
              <Route path="/toml" element={<Navigate to="/tools/toml-env" replace />} />
              <Route path="/image-compressor" element={<Navigate to="/tools/image-compressor" replace />} />
              <Route path="/pdf-resizer" element={<Navigate to="/tools/pdf-resizer" replace />} />
              <Route path="/pdf-merger" element={<Navigate to="/tools/pdf-merger" replace />} />
              <Route path="/unlock-pdf" element={<Navigate to="/tools/unlock-pdf" replace />} />
              <Route path="/color" element={<Navigate to="/tools/color-converter" replace />} />
              <Route path="/color-converter" element={<Navigate to="/tools/color-converter" replace />} />
              <Route path="/subnet" element={<Navigate to="/tools/subnet-calculator" replace />} />
              <Route path="/subnet-calculator" element={<Navigate to="/tools/subnet-calculator" replace />} />
              <Route path="/cidr" element={<Navigate to="/tools/subnet-calculator" replace />} />
              <Route path="/chmod" element={<Navigate to="/tools/chmod-calculator" replace />} />
              <Route path="/chmod-calculator" element={<Navigate to="/tools/chmod-calculator" replace />} />
              <Route path="/json-to-typescript" element={<Navigate to="/tools/json-to-typescript" replace />} />
              <Route path="/rotate-pdf" element={<Navigate to="/tools/rotate-pdf" replace />} />

              {/* Guides, Repos & Editorial */}
              <Route path="/guides" element={<GuidesIndexPage />} />
              <Route path="/guides/:slug" element={<GuideDetailPage />} />
              <Route path="/repos" element={<ReposIndexPage />} />
              <Route path="/repos/repo-of-the-week" element={<RepoOfTheWeekPage />} />
              <Route path="/repos/:slug" element={<RepoDetailPage />} />
              <Route path="/articles" element={<ArticlesIndexPage />} />
              <Route path="/articles/:slug" element={<ArticleDetailPage />} />
              <Route path="/newsletter" element={<NewsletterPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/methodology" element={<MethodologyPage />} />
              <Route path="/affiliate-disclosure" element={<AffiliateDisclosurePage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />

              {/* 404 with Search */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </Layout>
      </BrowserRouter>
    </PreferencesProvider>
  );
};

export default App;
