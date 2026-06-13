export default function manifest() {
  return {
    name: 'Verdora Plant',
    short_name: 'Verdora',
    description: 'Curating Greenery for the Modern Sanctuary',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#000000',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}