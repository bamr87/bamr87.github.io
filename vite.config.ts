// The portfolio: a React + Mantine page built static for GitHub Pages, the
// same stack as the Harness Console (bamr87/bamr87 tools/console/web).
//
//   npm run dev      serves it on :5173, content and fleet data compiled on the fly
//   npm run build    writes dist/: the app, then a static page per address,
//                    redirects, feeds and the sitemap (scripts/site/)
//   npm run preview  serves dist/ on :4002, the port the fleet registry names
//
// Bundles go to dist/build/, because dist/assets/ is the site's own image
// folder (copied from ./assets, where content has always pointed).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
// @ts-expect-error a plain .mjs module, shared with the Node scripts
import { sitePlugin } from './scripts/site/vite-plugin.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), sitePlugin({ root })],
  build: { outDir: 'dist', assetsDir: 'build', emptyOutDir: true, sourcemap: false, chunkSizeWarningLimit: 900 },
  server: { port: 5173 },
});
