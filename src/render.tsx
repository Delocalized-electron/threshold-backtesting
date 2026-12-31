import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import NotFound from './NotFound';

/* Turns a page into HTML. vite.config.ts runs this for every page, so visitors,
   search engines and AdSense get the full text without running any script. */
export function render(page: string) {
  return renderToString(<StrictMode>{page === 'not-found' ? <NotFound /> : <App />}</StrictMode>);
}
