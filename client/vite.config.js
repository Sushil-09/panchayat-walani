import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function escapeHtmlAttr(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiTarget = (
    env.VITE_API_PROXY_TARGET ||
    env.VITE_API_BASE_URL ||
    'http://localhost:5000'
  ).replace(/\/+$/, '');

  const siteNameMr = env.VITE_SITE_NAME_MR?.trim() || 'ग्रामपंचायत';
  const siteNameEn = env.VITE_SITE_NAME_EN?.trim() || 'Gram Panchayat';
  const siteTitle =
    siteNameMr === siteNameEn ? siteNameMr : `${siteNameMr} | ${siteNameEn}`;
  const siteDescription =
    env.VITE_SITE_DESCRIPTION?.trim() ||
    `${siteNameMr} (${siteNameEn}) — अधिकृत संकेतस्थळ: सूचना, निविदा, भरती, योजना, नागरिक सेवा आणि संपर्क माहिती.`;
  const siteUrl = (env.VITE_SITE_URL || '').trim().replace(/\/+$/, '');

  const htmlMetaPlugin = {
    name: 'inject-site-meta',
    transformIndexHtml(html) {
      const ogUrlTag = siteUrl
        ? `\n    <meta property="og:url" content="${escapeHtmlAttr(siteUrl)}" />`
        : '';
      return html
        .replace(/__SITE_TITLE__/g, escapeHtmlAttr(siteTitle))
        .replace(/__SITE_DESCRIPTION__/g, escapeHtmlAttr(siteDescription))
        .replace(/__OG_URL_TAG__/g, ogUrlTag);
    },
  };

  return {
    plugins: [react(), htmlMetaPlugin],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          },
        },
      },
    },
  };
});
