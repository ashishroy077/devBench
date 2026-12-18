import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

try {
  const raw = localStorage.getItem('devbench:prefs');
  if (raw) {
    const prefs = JSON.parse(raw) as { theme?: string };
    if (prefs.theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  }
} catch {
  // Ignore localStorage errors
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
