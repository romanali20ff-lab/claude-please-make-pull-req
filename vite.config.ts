import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig(({ command }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  root: '.',
  server: {
    port: 5173,
  },
  base: '/',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  esbuild: {
    // Strip console.* / debugger statements from the production bundle only
    // (dev server keeps them). This doesn't hide the app's code — see the
    // note in README about why that's not something a client-side app can
    // do — but it does stop debug logging from leaking internal details
    // into a visitor's console.
    drop: command === 'build' ? ['console', 'debugger'] : [],
  },
}))
