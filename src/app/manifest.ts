import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Ullaasam — Calicut & Kerala Tourism',
    short_name: 'Ullaasam',
    description:
      'Minimal, complete Calicut (Kozhikode) tourism booking platform: pickup anywhere in Kerala, Bike to Luxury Bus fleet, Malabar dining & curated stays.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF8F4',
    theme_color: '#0A3D39',
    icons: [
      {
        src: '/icons/icon-192.svg',
        sizes: '192x192',
        type: 'image/svg+xml',
      },
      {
        src: '/icons/icon-512.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
      },
    ],
  };
}
