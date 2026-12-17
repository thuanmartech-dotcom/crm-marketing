import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { Sl00WebApp } from './App.js';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <Sl00WebApp />
    </StrictMode>,
  );
}
