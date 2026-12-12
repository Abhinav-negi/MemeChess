import { SITE_URL } from '@/lib/site';

export default function sitemap() {
  return ['', '/play/bot', '/play/friend'].map((path) => ({ url: `${SITE_URL}${path}` }));
}
