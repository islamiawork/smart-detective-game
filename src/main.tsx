import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register Offline-First Service Worker
if ('serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onOfflineReady() {
      window.dispatchEvent(new CustomEvent('smart-detective-offline-ready'));
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
