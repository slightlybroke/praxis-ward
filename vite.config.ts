import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Backend for the dev proxy. Override to point a second dev server at another backend copy.
const BACKEND = process.env.PRAXIS_WARD_BACKEND_URL || 'http://127.0.0.1:8787';

const PROXY = {
  // Backend training routes. The trailing slash avoids matching page paths.
  '^/agent/': {
    target: BACKEND,
    changeOrigin: true,
  },
  // Real-time voice, backend mints Agora RTC/RTM tokens and starts the Conversational AI agent.
  '^/voice/': {
    target: BACKEND,
    changeOrigin: true,
  },
  // Teacher Portal lessons + typed Q&A (backend/teacher.py).
  '^/teach/': {
    target: BACKEND,
    changeOrigin: true,
  },
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false, // never auto-open a browser tab; reuse the one already open
    proxy: PROXY,
  },
  preview: {
    port: 5173,
    proxy: PROXY,
  },
});

