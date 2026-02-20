import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { StartupGuard } from './components/StartupGuard';

console.time("EngineInit");
console.log("RenderStart: Initializing FrameForge Engine...");

// Catch global errors during bootstrap
window.onerror = (msg, url, line, col, error) => {
    console.error("Global Bootstrap Error:", msg, error);
    const root = document.getElementById('root');
    // If root exists but empty, we might have a white screen due to script crash
    if (root && root.childElementCount === 0) {
        root.style.backgroundColor = "#050505";
        root.innerHTML = `<div style="color:red; padding:20px; font-family:sans-serif;">Critical Startup Error. Please refresh.</div>`;
    }
    return false;
};

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);

// Wrap rendering in a safe block to ensure execution continuity
try {
    root.render(
      <React.StrictMode>
        <StartupGuard>
          <App />
        </StartupGuard>
      </React.StrictMode>
    );
} catch (e) {
    console.error("Critical: Engine render pipeline failed immediately.", e);
}