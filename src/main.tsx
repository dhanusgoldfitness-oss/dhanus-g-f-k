import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Redirect relative API calls to the production Render host when running inside native mobile webview
if (typeof window !== 'undefined') {
  const isNative = (window as any).Capacitor || window.location.protocol === 'capacitor:' || (window.location.hostname === 'localhost' && !window.location.port);
  if (isNative) {
    const originalFetch = window.fetch;
    const apiBase = (import.meta.env?.VITE_API_URL) || 'https://dgf-one-click-seo-ai.onrender.com';
    
    window.fetch = function (input: RequestInfo | URL, init?: RequestInit) {
      if (typeof input === 'string' && input.startsWith('/api/')) {
        const absoluteUrl = `${apiBase.replace(/\/$/, '')}${input}`;
        return originalFetch(absoluteUrl, init);
      }
      return originalFetch(input, init);
    };
  }
}



if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js');
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
