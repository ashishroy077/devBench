import React, { Suspense, lazy } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { PreferencesProvider } from './contexts/PreferencesContext';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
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
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage }))
);

const RouteLoader: React.FC = () => (
  <div className="flex h-full items-center justify-center p-8 text-xs font-mono text-slate-500 dark:text-slate-400">
    Loading tool...
  </div>
);

export const App: React.FC = () => {
  return (
    <PreferencesProvider>
      <HashRouter>
        <Layout>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/json" element={<JsonFormatterPage />} />
              <Route path="/json-diff" element={<JsonDiffPage />} />
              <Route path="/text-diff" element={<TextDiffPage />} />
              <Route path="/yaml" element={<YamlFormatterPage />} />
              <Route path="/yaml-diff" element={<YamlDiffPage />} />
              <Route path="/regex" element={<RegexTesterPage />} />
              <Route path="/convert" element={<ConverterPage />} />
              <Route path="/jwt" element={<JwtDecoderPage />} />
              <Route path="/codec" element={<CodecPage />} />
              <Route path="/time-cron" element={<TimeCronPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </Layout>
      </HashRouter>
    </PreferencesProvider>
  );
};

export default App;
