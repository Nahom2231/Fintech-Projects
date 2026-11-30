import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Suppress benign browser extension & userscript errors (e.g. React DevTools bridge disconnect, verifayda-ui-fix, etc.)
if (typeof window !== 'undefined') {
  const isIgnorableError = (message?: string, filename?: string, stack?: string) => {
    const text = `${message || ''} ${filename || ''} ${stack || ''}`.toLowerCase();
    return (
      text.includes('bridge that has been shut down') ||
      text.includes('sendscroll') ||
      text.includes('react_devtools_backend') ||
      text.includes('verifayda') ||
      text.includes('ensurethemetoggle') ||
      text.includes('applyuifixes') ||
      text.includes('installhook')
    );
  };

  window.addEventListener('error', (event) => {
    if (isIgnorableError(event.message, event.filename, event.error?.stack)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return true;
    }
  });

  window.addEventListener('unhandledrejection', (event) => {
    if (isIgnorableError(event.reason?.message, '', event.reason?.stack)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
