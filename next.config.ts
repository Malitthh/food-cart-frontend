import type { NextConfig } from 'next';

const MAP_HOST = 'https://tiles.openfreemap.org';
const isDev = process.env.NODE_ENV === 'development';

/** Next.js writes small scripts into every page, so those are allowed. Nothing comes from another host but the map. */
const policy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  `connect-src 'self' ${MAP_HOST}${isDev ? ' ws:' : ''}`,
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
];

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Content-Security-Policy', value: policy.join('; ') },
];

const config: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false, authInterrupts: true },
  headers: async () => [{ source: '/(.*)', headers: securityHeaders }],
};

export default config;
