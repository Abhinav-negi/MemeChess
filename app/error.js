'use client';

/** Catches crashes inside a page so the header still works and the player can retry. */
export default function ErrorPage({ reset }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24">
      <h1 className="text-4xl font-extrabold tracking-[-0.03em] text-text">Something broke</h1>
      <p className="mt-4 text-muted">The game hit an error. Try again, or start a new game if it keeps happening.</p>
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className="btn h-12 px-7 text-base">Try again</button>
        <a href="/play/bot" className="btn-ghost h-12 px-7 text-base">New game</a>
      </div>
    </div>
  );
}
