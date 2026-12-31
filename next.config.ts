import type { NextConfig } from 'next';
import { pictureNames } from './scripts/picture-names.mjs';

const TWO_YEARS_S = 2 * 365 * 24 * 60 * 60;

/** For every answer, also for pictures. The policy for scripts is another one for each page: see src/proxy.ts. */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];
/** Browsers ignore it on http, so `npm start` on your own computer keeps working. */
const onlyHttps = { key: 'Strict-Transport-Security', value: `max-age=${TWO_YEARS_S}` };
const isProduction = process.env.NODE_ENV === 'production';

const config: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  env: pictureNames,
  experimental: { agentUpgrade: false, authInterrupts: true },
  headers: async () => [
    { source: '/(.*)', headers: isProduction ? [...securityHeaders, onlyHttps] : securityHeaders },
  ],
};

export default config;
