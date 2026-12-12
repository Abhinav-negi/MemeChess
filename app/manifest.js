export default function manifest() {
  return {
    name: 'Meme Chess',
    short_name: 'Meme Chess',
    description: 'Chess against Stockfish where every blunder gets a meme.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f6f7f9',
    theme_color: '#f6f7f9',
    icons: [
      { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
      { src: '/apple-icon', type: 'image/png', sizes: '180x180' },
    ],
  };
}
