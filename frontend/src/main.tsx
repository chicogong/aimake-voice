import React from 'react';
import ReactDOM from 'react-dom/client';
import { AppRoot } from '@/components/AppShell';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppRoot publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY} />
  </React.StrictMode>
);
