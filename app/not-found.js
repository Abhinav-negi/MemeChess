import Link from 'next/link';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24">
      <p className="font-mono text-2xl font-semibold text-danger">??</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-[-0.03em] text-text">This square is empty</h1>
      <p className="mt-4 text-muted">The page you were looking for doesn’t exist, or the game link has expired.</p>
      <Link href="/play/bot" className="btn mt-8 h-12 px-7 text-base">Play a bot</Link>
    </div>
  );
}
