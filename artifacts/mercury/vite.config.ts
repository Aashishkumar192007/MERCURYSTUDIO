import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

const isVercel = process.env.VERCEL === '1';
const rawPort = process.env.PORT ?? '1200';
const port = Number(rawPort);

if (!isVercel && (Number.isNaN(port) || port <= 0)) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH ?? '/';

const isReplitDev =
  process.env.NODE_ENV !== 'production' &&
  process.env.REPL_ID !== undefined;

const replitPlugins = isReplitDev
  ? await Promise.all([
      import('@replit/vite-plugin-cartographer').then((m) =>
        m.cartographer({
          root: path.resolve(import.meta.dirname, '..'),
        }),
      ),
      import('@replit/vite-plugin-dev-banner').then((m) => m.devBanner()),
    ])
  : [];

export default defineConfig({
  base: basePath,
  plugins: [
    react(),
    tailwindcss({ optimize: false }),
    ...replitPlugins,
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@assets': path.resolve(
        import.meta.dirname,
        '..',
        '..',
        'attached_assets',
      ),
    },
    dedupe: ['react', 'react-dom'],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist/public'),
    emptyOutDir: true,
    // Improve chunk splitting for performance
    rollupOptions: {
      output: {
        manualChunks: {
          'react-core': ['react', 'react-dom'],
          'three-core': ['three', '@react-three/fiber', '@react-three/drei'],
          'framer': ['framer-motion'],
          'gsap': ['gsap'],
        },
      },
    },
  },
  server: {
    port: isVercel ? 3000 : port,
    strictPort: !isVercel,
    host: '0.0.0.0',
    allowedHosts: true,
    hmr: {
      overlay: false,
    },
    fs: {
      strict: true,
    },
  },
  preview: {
    port: isVercel ? 3000 : port,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
