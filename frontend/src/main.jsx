import React, { Suspense, lazy } from 'react';
import ReactDOM from 'react-dom/client';
import './assets/css/styles.css';

const RootApp = lazy(() => import.meta.env.VITE_APP_MODE === 'customer'
  ? import('./customer/CustomerPortal')
  : import('./App'));

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Suspense fallback={<main className="app-startup" aria-busy="true">Opening PlanifyHer…</main>}>
      <RootApp />
    </Suspense>
  </React.StrictMode>,
);
