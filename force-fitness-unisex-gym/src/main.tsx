import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Register Force Fitness PWA Service Worker outside the production host where OneSignal uses its own worker
if (
  'serviceWorker' in navigator &&
  (window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1') &&
  !/forcefitgym\.netlify\.app$/i.test(window.location.hostname)
) {
  window.addEventListener('load', () => {
    const baseUrl = import.meta.env.BASE_URL || '/';
    const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const swUrl = `${normalizedBase}sw.js`;

    navigator.serviceWorker.register(swUrl, { scope: normalizedBase }).catch(() => {
      // ignore SW registration failure in restricted sandboxed previews
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
