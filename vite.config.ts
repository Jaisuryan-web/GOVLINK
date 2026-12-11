import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

// Preview with the same policy Netlify reads from the build output.
const headers = Object.fromEntries(
  readFileSync(new URL('./public/_headers', import.meta.url), 'utf8')
    .split('\n').filter((line) => line.startsWith('  ')).map((line) => {
      const colon = line.indexOf(':');
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
    }),
);
export default defineConfig({
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5173, strictPort: true, proxy: { "/.netlify/functions/transcribe": "http://127.0.0.1:8787", "/.netlify/functions/assistant": "http://127.0.0.1:8787" } },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true, headers },
});
