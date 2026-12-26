import { defineConfig } from 'vite';
import { tap2upiSite } from './site/plugin.js';

export default defineConfig({
  plugins: [tap2upiSite()],
  build: { target: 'es2020' },
});
