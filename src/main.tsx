import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const enableMSW = import.meta.env.VITE_ENABLE_MSW !== 'false';

async function prepareApp() {
  if (enableMSW) {
    try {
      const { worker } = await import('./mock/browser');
      await worker.start({
        onUnhandledRequest: 'bypass',
      });
      console.log('[MSW] Mock Service Worker 已启动');
    } catch (error) {
      console.warn('[MSW] Mock Service Worker 启动失败，将使用真实 API:', error);
    }
  }
}

prepareApp().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
