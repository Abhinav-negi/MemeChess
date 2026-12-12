import { FRIEND_MODE, SITE_URL } from '@/lib/site';

export default function sitemap() {
  return ['', '/play/bot', ...(FRIEND_MODE ? ['/play/friend'] : [])].map((path) => ({ url: `${SITE_URL}${path}` }));
}
