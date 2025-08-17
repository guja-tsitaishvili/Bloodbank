import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import App from '@/App';
import store from '@/store/store';

/** Start MSW only when explicitly enabled */
async function enableMocks() {
  if (import.meta.env.VITE_API_MOCK === '1') {
    const { worker } = await import('./mocks/browser');
    await worker.start({ onUnhandledRequest: 'bypass' });
    console.info('[MSW] Mock API enabled');
  }
}

enableMocks().then(() => {
  const rootEl = document.getElementById('root') as HTMLElement;
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <Provider store={store}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </Provider>
    </React.StrictMode>
  );
});
