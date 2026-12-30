import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Register Force Fitness PWA Service Worker outside OneSignal host and AI Studio preview hosts
const isPreviewHost = /(^|\.)run\.app$/i.test(window.location.hostname);
const isOneSignalHost = /forcefitgym\.netlify\.app$/i.test(window.location.hostname);

if ('serviceWorker' in navigator) {
  if (isPreviewHost) {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => regs.forEach((r) => r.unregister()))
      .catch(() => {
        /* ignore */
      });
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) => keys.forEach((k) => caches.delete(k)))
        .catch(() => {
          /* ignore */
        });
    }
  } else if (
    (window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1') &&
    !isOneSignalHost
  ) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
        // ignore SW registration failure in restricted sandboxed previews
      });
    });
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
