import BotGame from './BotGame';

export const metadata = {
  title: 'Play chess vs Stockfish bots, 300 to 2700 Elo',
  description: 'Pick one of five Stockfish bots from beginner to master and get a meme on every blunder, fork and checkmate. Free, no sign-up.',
  alternates: { canonical: '/play/bot' },
};

export default function BotPage() {
  return <BotGame />;
}
