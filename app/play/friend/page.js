import CreateGame from './CreateGame';
import { FRIEND_MODE } from '@/lib/site';

export const metadata = {
  title: 'Play chess with a friend online by link',
  description: 'Create a game, send the link, play live. No accounts. Both of you see every meme.',
  alternates: { canonical: '/play/friend' },
  robots: { index: FRIEND_MODE },
};

export default function FriendPage() {
  return <CreateGame />;
}
