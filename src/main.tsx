import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import App from './App';
import NotFound from './NotFound';

/* The HTML already holds the finished page (see render.tsx). This brings it to life. */

const root = document.getElementById('root')!;

hydrateRoot(
  root,
  <StrictMode>{root.dataset.page === 'not-found' ? <NotFound /> : <App />}</StrictMode>,
);
