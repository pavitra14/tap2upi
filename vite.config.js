import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// In dev, send short links like /asha@okaxis/250 to the pay page, as nginx does in production.
const shortLinks = {
  name: 'tap2upi-short-links',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const [path, query = ''] = req.url.split('?');
      if (/^\/[^/]+@[^/]+(\/[\d.]+)?\/?$/.test(decodeURIComponent(path))) req.url = `/pay/index.html${query ? `?${query}` : ''}`;
      next();
    });
  },
};

export default defineConfig({
  plugins: [shortLinks],
  build: {
    target: 'es2020',
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        pay: resolve(import.meta.dirname, 'pay/index.html'),
      },
    },
  },
});
