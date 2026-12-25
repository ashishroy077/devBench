import { cpSync, existsSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function productionCspPlugin(): Plugin {
  return {
    name: 'devbench-production-csp',
    transformIndexHtml(html, ctx) {
      if (ctx.server) return html;
      const csp = [
        "default-src 'self'",
        "script-src 'self' 'wasm-unsafe-eval' https://static.cloudflareinsights.com https://fundingchoicesmessages.google.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://partner.googleadservices.com https://*.adtrafficquality.google",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https://hits.sh https://*.googlesyndication.com https://*.doubleclick.net https://*.adtrafficquality.google https://*.gstatic.com",
        "font-src 'self' data:",
        "worker-src 'self' blob:",
        "frame-src 'self' https://fundingchoicesmessages.google.com https://www.youtube-nocookie.com https://www.youtube.com https://*.doubleclick.net https://*.googlesyndication.com https://*.adtrafficquality.google https://www.google.com",
        "connect-src 'self' https://cloudflareinsights.com https://static.cloudflareinsights.com https://fundingchoicesmessages.google.com https://*.googlesyndication.com https://*.doubleclick.net https://*.adtrafficquality.google",
        "object-src 'none'",
        "base-uri 'self'",
      ].join('; ') + ';';
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`
      );
    },
  };
}


// pdf.js (PDF Resizer shrink mode, lazy-loaded) fetches standard fonts,
// CMaps and WASM decoders at runtime. Copy them from the installed
// pdfjs-dist into dist so versions always match; they are only fetched
// when a user actually runs shrink mode.
function pdfjsAssetsPlugin(): Plugin {
  return {
    name: 'devbench-pdfjs-assets',
    apply: 'build',
    closeBundle() {
      const src = path.resolve('node_modules/pdfjs-dist');
      const dest = path.resolve('dist/pdfjs');
      for (const dir of ['standard_fonts', 'cmaps', 'wasm']) {
        const from = path.join(src, dir);
        if (existsSync(from)) cpSync(from, path.join(dest, dir), { recursive: true });
      }
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [react(), productionCspPlugin(), pdfjsAssetsPlugin()],
  worker: {
    format: 'es',
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          codemirror: [
            '@codemirror/view',
            '@codemirror/state',
            '@codemirror/commands',
            '@codemirror/language',
            '@codemirror/search',
            '@lezer/highlight',
          ],
        },
      },
    },
  },
});
