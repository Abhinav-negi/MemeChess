import CreateGame from './CreateGame';

export const metadata = {
  title: 'Play chess with a friend online by link',
  description: 'Create a game, send the link, play live. No accounts. Both of you see every meme.',
  alternates: { canonical: '/play/friend' },
};

export default function FriendPage() {
  return <CreateGame />;
}
