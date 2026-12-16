import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The existing backend (Vercel serverless functions under /api, Supabase, Razorpay) is
// untouched. In development and preview, /api is proxied to the live deployment so the
// new frontend talks to the real endpoints. In production the new build is deployed into
// the same Vercel project, where /api is same-origin.
const API_ORIGIN = process.env.VEDIKCARE_API_ORIGIN ?? 'https://www.vedikcare.com';

const proxy = {
  '/api': { target: API_ORIGIN, changeOrigin: true, secure: true },
};

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy },
  preview: { port: 4173, proxy },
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
