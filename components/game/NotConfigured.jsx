export default function NotConfigured() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="card p-6">
        <h1 className="text-lg font-semibold text-text">Playing a friend isn’t available yet</h1>
        <p className="mt-2 text-sm text-muted">
          You can still play any of the five bots.{' '}
          <a href="/play/bot" className="font-semibold text-text underline underline-offset-4">Play a bot</a>
        </p>
      </div>
    </div>
  );
}
