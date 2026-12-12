'use client';

import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import Board from '@/components/board/Board';
import EvalBar from '@/components/board/EvalBar';
import PlayerCard from './PlayerCard';
import MoveList from './MoveList';
import GameOverModal from './GameOverModal';
import { QUALITY_LABELS } from '@/lib/classifyMove';

const PILL = {
  best: 'border-accent/40 bg-accent/10 text-accent',
  good: 'border-accent/30 bg-accent/5 text-accent',
  inaccuracy: 'border-warn/40 bg-warn/10 text-warn',
  mistake: 'border-warn/40 bg-warn/10 text-warn',
  blunder: 'border-danger/40 bg-danger/10 text-danger',
};

/**
 * Board-centric game page shared by bot and friend modes:
 * [eval | board] with player cards above/below, and a side panel with moves and actions.
 */
export default function GameLayout({ chess, orientation, myColor, onMove, showEval = false, top, bottom, panelTop, actions, modalActions, shareText }) {
  const { game, fen, history, lastMove, evaluation, mate, qualities, memes, removeMeme, result, memesSettled } = chess;
  const lastQuality = qualities[history.length];
  const turn = game.turn();
  const playing = !result;

  // Replay: looking at an earlier position. Tied to the live position it was opened from, so any
  // change there (a move, a takeback) drops back to the live board. (Move count alone isn't enough:
  // take back two, play two, and the count matches again.)
  const [view, setView] = useState(null);
  const viewPly = view && view.at === fen && view.ply < history.length ? view.ply : null;
  const viewing = viewPly !== null;
  const goTo = (ply) => setView(ply >= history.length ? null : { ply: Math.max(0, ply), at: fen });
  const viewFen = viewing ? (viewPly === 0 ? history[0].before : history[viewPly - 1].after) : null;
  const viewGame = useMemo(() => (viewFen ? new Chess(viewFen) : null), [viewFen]);
  const shownPly = viewing ? viewPly : history.length;
  const shownHistory = viewing ? history.slice(0, viewPly) : history;

  // ← → step through moves, Home/End jump. Ignored while typing or while a dialog is open.
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, [role="dialog"]') || document.querySelector('[aria-modal="true"]')) return;
      const target = { ArrowLeft: shownPly - 1, ArrowRight: shownPly + 1, Home: 0, End: history.length }[e.key];
      if (target === undefined || !history.length) return;
      e.preventDefault();
      setView(target >= history.length ? null : { ply: Math.max(0, target), at: fen });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shownPly, history.length, fen]);

  return (
    <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-4 px-4 py-4 md:flex-row md:items-start md:justify-center md:gap-6 md:py-8">
      <section className="w-full md:max-w-[min(calc(100vh-180px),720px)] md:flex-1" aria-label="Game board">
        <PlayerCard {...top} history={shownHistory} active={playing && !viewing && turn === top.color} />
        <div className="flex gap-2">
          {showEval && (
            <div className="w-5 shrink-0 sm:w-7">
              <EvalBar evaluation={evaluation} mate={mate} orientation={orientation} />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <Board
              game={viewGame ?? game}
              fen={viewFen ?? fen}
              orientation={orientation}
              myColor={playing && !viewing ? myColor : null}
              onMove={onMove}
              lastMove={viewing ? history[viewPly - 1] ?? null : lastMove}
              memes={memes}
              memesHidden={viewing}
              onMemeEnd={removeMeme}
            />
          </div>
        </div>
        <PlayerCard {...bottom} history={shownHistory} active={playing && !viewing && turn === bottom.color} />
      </section>

      <aside className="flex w-full flex-col gap-3 md:w-[320px] md:shrink-0">
        {panelTop}
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <h2 className="text-sm font-semibold text-text">Moves</h2>
            {viewing ? (
              <button
                onClick={() => goTo(history.length)}
                className="pill-in rounded-full border border-text/20 bg-raised px-2 py-0.5 text-xs font-medium text-text hover:border-text/40"
              >
                Move {viewPly} of {history.length} · Back to live
              </button>
            ) : (
            <span
              // Re-animates when the verdict arrives, not when the move is made.
              key={`${history.length}-${lastQuality ?? ''}`}
              className={`pill-in rounded-full border px-2 py-0.5 text-xs font-medium ${lastQuality ? PILL[lastQuality] : 'border-transparent text-muted'} ${lastQuality === 'blunder' ? 'pill-shake' : ''}`}
            >
              {lastQuality ? QUALITY_LABELS[lastQuality] : playing ? `${turn === 'w' ? 'White' : 'Black'} to move` : 'Finished'}
            </span>
            )}
          </div>
          <MoveList history={history} qualities={qualities} currentPly={shownPly} onSelect={goTo} />
          {history.length > 0 && (
            <nav className="grid grid-cols-4 border-t border-border" aria-label="Replay moves">
              {[
                ['First move', 'M17 18l-6-6 6-6M11 18l-6-6 6-6', 0],
                ['Previous move', 'M15 18l-6-6 6-6', shownPly - 1],
                ['Next move', 'M9 18l6-6-6-6', shownPly + 1],
                ['Latest move', 'M7 18l6-6-6-6M13 18l6-6-6-6', history.length],
              ].map(([label, path, ply]) => (
                <button
                  key={label}
                  onClick={() => goTo(ply)}
                  disabled={ply < 0 || ply > history.length || ply === shownPly}
                  aria-label={label}
                  title={label}
                  className="flex h-9 items-center justify-center text-muted transition-colors hover:bg-raised hover:text-text disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={path} />
                  </svg>
                </button>
              ))}
            </nav>
          )}
        </div>
        <div className="flex flex-wrap gap-2">{actions}</div>
      </aside>

      {/* One stable region so screen readers announce each move and its verdict. */}
      <p className="sr-only" aria-live="polite">
        {lastMove ? `${lastMove.color === 'w' ? 'White' : 'Black'} played ${lastMove.san}${lastQuality ? `, ${QUALITY_LABELS[lastQuality]}` : ''}.` : ''}
      </p>

      <GameOverModal
        result={result}
        myColor={myColor}
        actions={modalActions}
        settled={memesSettled}
        qualities={qualities}
        pgn={game.pgn()}
        shareText={shareText}
      />
    </div>
  );
}
