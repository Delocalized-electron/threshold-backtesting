import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { createServer, defineConfig } from 'vite';
import type { Plugin, ViteDevServer } from 'vite';

const root = import.meta.dirname;
const pages = ['index', '404'];

/* Fills each HTML file with its finished page, both in development and in the build */
function prerender(): Plugin {
  let server: ViteDevServer | undefined;
  let isOwnServer = false;
  return {
    name: 'prerender',
    configureServer(devServer) {
      server = devServer;
    },
    async buildStart() {
      if (server) return;
      isOwnServer = true;
      server = await createServer({
        root,
        configFile: false,
        mode: 'production',
        appType: 'custom',
        server: { middlewareMode: true, hmr: false, ws: false },
        optimizeDeps: { noDiscovery: true },
        plugins: [react()],
      });
    },
    async closeBundle() {
      if (isOwnServer) await server?.close();
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        const name = html.match(/data-page="([^"]+)"/)?.[1];
        const { render } = await server!.ssrLoadModule('/src/render.tsx');
        const page: string = render(name);
        return html.replace('<!--page-->', () => page);
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), prerender()],
  build: {
    target: 'es2022',
    rollupOptions: { input: pages.map((page) => resolve(root, `${page}.html`)) },
  },
});
