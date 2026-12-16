import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './components/ui/ui.css';
import './styles/motion.css';
// Global styles first so component styles (imported via App) win ties.
import { App } from './App';

const root = document.getElementById('root')!;
const tree = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Prerendered pages carry the path they were rendered for. Hydrate only when it matches
// (a host may serve the home page's HTML as the SPA fallback for other routes).
const norm = (p: string) => p.replace(/\/+$/, '') || '/';
if (root.dataset.ssr && norm(root.dataset.ssr) === norm(window.location.pathname)) {
  hydrateRoot(root, tree);
} else {
  root.innerHTML = '';
  createRoot(root).render(tree);
}
