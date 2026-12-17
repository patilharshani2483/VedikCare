import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { createApiProxy } from '../backend/api-proxy.mjs';

// The existing backend (Vercel serverless functions under /api, Supabase, Razorpay) is
// untouched. In development and preview, /api is proxied to the live deployment so the
// new frontend talks to the real endpoints. In production the new build is deployed into
// the same Vercel project, where /api is same-origin.
const API_ORIGIN = process.env.VEDIKCARE_API_ORIGIN ?? 'https://www.vedikcare.com';

// Same forwarder as backend/server.mjs: retries only when the connection never opened
// (so an order can never be sent twice) and returns a clear JSON error otherwise.
function apiProxy(): Plugin {
  const handle = createApiProxy(API_ORIGIN, console);
  const mount = (mw: { use: (p: string, h: (req: any, res: any) => void) => unknown }): void => {
    mw.use('/api', (req, res) => { req.url = req.originalUrl ?? '/api' + req.url; void handle(req, res); }); };
  return { name: 'vedikcare-api-proxy', configureServer(s) { mount(s.middlewares); }, configurePreviewServer(s) { mount(s.middlewares); } };
}

export default defineConfig({
  plugins: [react(), apiProxy()],
  server: { port: 5173 },
  preview: { port: 4173 },
  build: {
    target: 'es2022',
    cssCodeSplit: false, // one stylesheet in <head>: prerendered pages never flash unstyled
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react';
          if (id.includes('node_modules/react-router')) return 'router';
          if (id.includes('node_modules/zod')) return 'zod';
          return undefined;
        },
      },
    },
  },
  ssr: { noExternal: ['@fontsource/cormorant-garamond', '@fontsource-variable/manrope'] },
});
