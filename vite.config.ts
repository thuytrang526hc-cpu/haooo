import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

function inlineSingleHtmlPlugin(): Plugin {
  return {
    name: 'inline-single-html-bundle',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlKey = Object.keys(bundle).find((k) => k.endsWith('.html'));
      if (!htmlKey) return;
      const htmlAsset = bundle[htmlKey];
      if (htmlAsset.type !== 'asset' || typeof htmlAsset.source !== 'string') return;

      let html = htmlAsset.source;

      // Inline all CSS assets into <style>...</style>
      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (fileName.endsWith('.css') && chunk.type === 'asset') {
          const cssContent =
            typeof chunk.source === 'string'
              ? chunk.source
              : Buffer.from(chunk.source).toString('utf8');
          const linkRegex = new RegExp(
            `<link[^>]*href=["']/?${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`,
            'gi'
          );
          html = html.replace(linkRegex, () => `<style>${cssContent}</style>`);
          delete bundle[fileName];
        }
      }

      // Inline entry JS chunk before </body> as a classic script so file:// works seamlessly
      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (fileName.endsWith('.js') && chunk.type === 'chunk') {
          const scriptRegex = new RegExp(
            `<script[^>]*src=["']/?${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>\\s*</script>`,
            'gi'
          );
          html = html.replace(scriptRegex, '');
          const safeCode = chunk.code.replace(/<\/script>/gi, '<\\/script>');
          html = html.replace('</body>', () => `<script>${safeCode}</script></body>`);
          delete bundle[fileName];
        }
      }

      htmlAsset.source = html;
    },
    closeBundle(error?: Error) {
      if (error) return;
      const distDir = path.resolve(__dirname, 'dist');
      const distHtml = path.join(distDir, 'index.html');
      if (!fs.existsSync(distHtml)) return;

      // Keep a copy at /standalone/index.html for easy download & direct workspace access
      const standaloneDir = path.resolve(__dirname, 'standalone');
      fs.mkdirSync(standaloneDir, {recursive: true});
      fs.copyFileSync(distHtml, path.join(standaloneDir, 'index.html'));

      // Also expose inside dist/ for production static serving download button
      fs.copyFileSync(distHtml, path.join(distDir, 'biet-doi-nhi-nang-luong.html'));
    },
  };
}

function serveStandaloneInDev(): Plugin {
  return {
    name: 'serve-standalone-html',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/biet-doi-nhi-nang-luong.html', (_req, res, next) => {
        const standalonePath = path.resolve(__dirname, 'standalone/index.html');
        if (fs.existsSync(standalonePath)) {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader('Content-Disposition', 'attachment; filename="index.html"');
          fs.createReadStream(standalonePath).pipe(res);
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      serveStandaloneInDev(),
      inlineSingleHtmlPlugin(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      assetsInlineLimit: 100_000_000,
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          format: 'iife' as const,
          inlineDynamicImports: true,
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
