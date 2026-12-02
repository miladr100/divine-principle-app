import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Princípio Divino',
    short_name: 'Princípio',
    description: 'Leitura do Princípio Divino na web',
    start_url: '/',
    display: 'standalone',
    background_color: '#031f2b',
    theme_color: '#021820',
    icons: [
      { src: '/book-icon.png', sizes: '192x192', type: 'image/png', purpose: 'any' }
    ]
  };
}
