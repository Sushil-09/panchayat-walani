import { routes, type VercelConfig } from '@vercel/config/v1';

const rawApiOrigin = process.env.API_ORIGIN?.trim();

if (!rawApiOrigin) {
  throw new Error(
    'Missing required environment variable API_ORIGIN. Set it to your API origin (e.g. https://your-api.onrender.com) in Vercel project settings before deploying.'
  );
}

const apiOrigin = rawApiOrigin.replace(/\/+$/, '');

if (!/^https?:\/\//i.test(apiOrigin)) {
  throw new Error(
    `Invalid API_ORIGIN "${rawApiOrigin}". It must start with https:// or http://.`
  );
}

export const config: VercelConfig = {
  rewrites: [
    routes.rewrite('/api/:path*', `${apiOrigin}/api/:path*`),
    routes.rewrite('/(.*)', '/index.html'),
  ],
  headers: [
    {
      source: '/(.*)',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    },
  ],
};
