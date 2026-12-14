import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The preview proxy forwards a sandbox-scoped Host header; allow the whole
// sandbox host domain (the sandbox id rotates) instead of pinning an exact host.
const allowedHosts = ['localhost', '127.0.0.1'];
if (process.env.BASE44_SANDBOX_HOST_DOMAIN) {
  allowedHosts.push(`.${process.env.BASE44_SANDBOX_HOST_DOMAIN}`);
}

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    allowedHosts,
  },
});
