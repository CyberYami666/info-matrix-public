import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Safety guard against external injected scripts throwing miniProgram errors
if (typeof window !== 'undefined') {
  const suppress = (e: any) => {
    try {
      const msg = (e && (e.message || (e.error && e.error.message) || (e.reason && (e.reason.message || e.reason)))) + '';
      if (msg.includes('miniProgram')) {
        if (e.preventDefault) e.preventDefault();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        return true;
      }
    } catch (_) {}
  };
  window.addEventListener('error', suppress, true);
  window.addEventListener('unhandledrejection', suppress, true);
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

