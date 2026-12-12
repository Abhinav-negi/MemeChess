'use client';

import { useEffect, useRef, useState } from 'react';

const SETTLE_CAP_MS = 5000; // never wait longer than this for the last meme
const RESIGN_CAP_MS = 30000; // the resign clip plays in full (15 s), so wait for it
const TALLY = [
  { key: 'best', label: 'Best', tone: 'text-accent' },
  { key: 'inaccuracy', label: 'Inaccuracies', tone: 'text-warn' },
  { key: 'mistake', label: 'Mistakes', tone: 'text-warn' },
  { key: 'blunder', label: 'Blunders', tone: 'text-danger' },
];

// Counts move qualities per side: odd plies are White's, even plies Black's.
export function tallyQualities(qualities) {
  const counts = { w: {}, b: {} };
  for (const [ply, q] of Object.entries(qualities)) {
    const side = Number(ply) % 2 === 1 ? 'w' : 'b';
    counts[side][q] = (counts[side][q] ?? 0) + 1;
  }
  return counts;
}

/**
 * Result sheet. Opens once the final meme has played (the checkmate meme is the payoff),
 * reopens for each new result, and can be dismissed to look at the board.
 */
export default function GameOverModal({ result, myColor, actions, settled, qualities, pgn, shareText }) {
  const [dismissedFor, setDismissedFor] = useState(null);
  const [timedOutFor, setTimedOutFor] = useState(null);
  const [copied, setCopied] = useState(false);
  const cardRef = useRef(null);
  const key = result && `${result.winner}-${result.reason}`;
  const open = Boolean(result) && dismissedFor !== key && (settled || timedOutFor === key);
  const cap = result?.reason === 'resignation' ? RESIGN_CAP_MS : SETTLE_CAP_MS;

  useEffect(() => {
    if (!key || settled) return;
    const t = setTimeout(() => setTimedOutFor(key), cap);
    return () => clearTimeout(t);
  }, [key, settled, cap]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    cardRef.current?.querySelector('a, button')?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') setDismissedFor(key);
      if (e.key !== 'Tab') return;
      // Keep Tab inside the sheet.
      const items = [...cardRef.current.querySelectorAll('a, button')];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [open, key]);

  if (!open) return null;

  const title =
    result.winner === null
      ? 'Draw'
      : myColor
        ? result.winner === myColor
          ? 'You won'
          : 'You lost'
        : `${result.winner === 'w' ? 'White' : 'Black'} won`;
  const counts = tallyQualities(qualities ?? {});
  const sides = myColor === 'b' ? ['b', 'w'] : ['w', 'b'];
  const sideName = (s) => (myColor ? (s === myColor ? 'You' : 'Them') : s === 'w' ? 'White' : 'Black');

  async function copyPgn() {
    try {
      await navigator.clipboard.writeText(pgn);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  async function share() {
    try {
      await navigator.share({ text: shareText, url: window.location.origin });
    } catch {}
  }

  return (
    <div className="modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-text/40 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="result-title">
      <div ref={cardRef} className="modal-card w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-2xl">
        <h2 id="result-title" className="text-4xl font-extrabold tracking-[-0.03em] text-text">{title}</h2>
        <p className="mt-1 text-sm text-muted">by {result.reason}</p>

        {Object.keys(qualities ?? {}).length > 0 && (
          <table className="mt-6 w-full text-sm">
            <thead>
              <tr className="text-muted">
                <th className="pb-2 text-left font-normal" />
                {sides.map((s) => (
                  <th key={s} className="pb-2 text-right font-semibold text-text">{sideName(s)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TALLY.map((row) => (
                <tr key={row.key} className="border-t border-border">
                  <td className={`py-1.5 ${row.tone}`}>{row.label}</td>
                  {sides.map((s) => (
                    <td key={s} className="py-1.5 text-right tabular-nums text-text">{counts[s][row.key] ?? 0}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="mt-6 flex flex-col gap-2">
          {actions}
          <div className="flex gap-2">
            {pgn && (
              <button onClick={copyPgn} className="btn-ghost flex-1" aria-live="polite">
                {copied ? 'Copied' : 'Copy PGN'}
              </button>
            )}
            {shareText && typeof navigator !== 'undefined' && navigator.share && (
              <button onClick={share} className="btn-ghost flex-1">Share</button>
            )}
            <button onClick={() => setDismissedFor(key)} className="btn-ghost flex-1">
              View board
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
