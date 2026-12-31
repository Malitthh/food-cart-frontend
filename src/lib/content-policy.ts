export const MAP_HOST = 'https://tiles.openfreemap.org';

/**
 * What a page may load. Scripts run only with the word that this one answer was given, so a script
 * that somebody smuggles into a text does nothing. Styles may be inline: React and the map write
 * positions into `style`, and a word cannot be put on those.
 */
export function contentPolicy(nonce: string, isDev: boolean): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    `connect-src 'self' ${MAP_HOST}${isDev ? ' ws:' : ''}`,
    "worker-src 'self' blob:",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "object-src 'none'",
  ].join('; ');
}
