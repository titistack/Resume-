import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    // Bind mounts on some hosts need polling; enable with CHOKIDAR_USEPOLLING=true.
    watch: { usePolling: process.env.CHOKIDAR_USEPOLLING === 'true' },
  },
});
