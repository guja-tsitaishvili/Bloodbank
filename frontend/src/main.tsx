// File: src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import store from './store/store';

const mount = document.getElementById('root');
if (!mount) {
  // Why: fail fast with a clear message if #root is missing.
  throw new Error('Root element with id "root" not found');
}

ReactDOM.createRoot(mount as HTMLElement).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
