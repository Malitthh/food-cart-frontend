import type { MetadataRoute } from 'next';
import { BRAND } from '@/lib/brand';

const png = (name: string, size: number) => ({
  src: `/brand/${name}-${size}.png`,
  sizes: `${size}x${size}`,
  type: 'image/png',
});

/** What a phone needs to put the shop on its home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND,
    short_name: BRAND,
    description:
      'Fresh food and menus from farms around Brisbane. Choose a time, and pay in cash at your door.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#0b6fae',
    icons: [png('icon', 192), png('icon', 512), { ...png('icon-maskable', 512), purpose: 'maskable' }],
  };
}
