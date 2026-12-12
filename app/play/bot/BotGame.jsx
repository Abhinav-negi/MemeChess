'use client';

import { useCallback, useEffect, useState } from 'react';
import GameLayout from '@/components/game/GameLayout';
import BotPicker from '@/components/game/BotPicker';
import ConfirmButton from '@/components/game/ConfirmButton';
import { useMemeChess } from '@/hooks/useMemeChess';
import { useBot } from '@/hooks/useBot';
import { getBot } from '@/lib/bots';
import { playSound } from '@/lib/sound';
import { takebackPlies } from '@/lib/takeback';

const SAVE_KEY = 'memechess:bot-game';

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY));
  } catch {
    return null;
  }
}

// Storage can throw (private mode, quota); a lost save must never break the game.
function store(value) {
  try {
    if (value) localStorage.setItem(SAVE_KEY, JSON.stringify(value));
    else localStorage.removeItem(SAVE_KEY);
  } catch {}
}

export default function BotGame() {
  const [setup, setSetup] = useState(null); // { botId, color, pgn? }
  const [ready, setReady] = useState(false);

  // Resume an unfinished game after mount (localStorage isn't available during SSR).
  useEffect(() => {
    const saved = loadSaved();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client-only restore
    if (saved?.botId) setSetup(saved);
    setReady(true);
  }, []);

  if (!setup) {
    // Rendered on the server too (so the page has content for search), hidden until a saved game is ruled out.
    return (
      <div className={ready ? '' : 'invisible'}>
        <BotPicker onStart={(botId, color) => setSetup({ botId, color, nonce: Date.now() })} />
      </div>
    );
  }
  return (
    <Game
      key={`${setup.botId}-${setup.color}-${setup.nonce ?? 0}`}
      setup={setup}
      onNewGame={() => {
        store(null);
        setSetup(null);
      }}
      onRematch={() => {
        store(null);
        setSetup({ botId: setup.botId, color: setup.color, nonce: Date.now() });
      }}
    />
  );
}

function Game({ setup, onNewGame, onRematch }) {
  const bot = getBot(setup.botId);
  const myColor = setup.color;
  const botColor = myColor === 'w' ? 'b' : 'w';
  const chess = useMemeChess();
  const { fen, game, makeMove, loadPgn, result, resign, undo, memesSettled } = chess;
  const [flipped, setFlipped] = useState(false);
  const [showEval, setShowEval] = useState(false);

  useEffect(() => {
    if (!setup.pgn) playSound('start');
  }, [setup.pgn]);

  useEffect(() => {
    if (!setup.pgn) return;
    try {
      loadPgn(setup.pgn);
    } catch {
      store(null); // corrupt save: start fresh instead of crashing on every visit
    }
  }, [setup.pgn, loadPgn]);

  // Save after every move; clear once the game is over.
  useEffect(() => {
    if (result) store(null);
    else if (game.history().length) store({ botId: bot.id, color: myColor, pgn: game.pgn() });
  }, [fen, result, game, bot.id, myColor]);

  const botThinking = !result && fen.split(' ')[1] === botColor;
  // The bot thinks while memes play but only moves once they've finished.
  const { failed } = useBot({ bot, botColor, fen, active: !result, hold: !memesSettled, onMove: makeMove });
  const inProgress = !result && game.history().length > 0;
  const takeback = result ? 0 : takebackPlies(game, myColor);

  const onMove = useCallback((m) => Boolean(makeMove(m)), [makeMove]);
  const mine = myColor === 'w' ? 'white' : 'black';
  const orientation = flipped ? (mine === 'white' ? 'black' : 'white') : mine;

  const me = { name: 'You', avatar: '🙂', color: myColor };
  const them = { name: bot.name, subtitle: `${bot.elo}`, img: bot.img, color: botColor, thinking: botThinking && !failed };
  const blunders = Object.entries(chess.qualities).filter(([ply, q]) => q === 'blunder' && (Number(ply) % 2 === 1 ? 'w' : 'b') === myColor).length;
  const verdict = result?.winner === myColor ? 'Beat' : result?.winner ? 'Lost to' : 'Drew with';
  const bottomIsMe = orientation === mine;

  return (
    <GameLayout
      chess={chess}
      orientation={orientation}
      myColor={myColor}
      onMove={onMove}
      showEval={showEval}
      shareText={result && `${verdict} ${bot.name} (${bot.elo}) on Meme Chess with ${blunders} blunder${blunders === 1 ? '' : 's'}.`}
      panelTop={
        failed && (
          <div className="card border-danger/40 px-4 py-3 text-sm text-text" role="alert">
            The chess engine didn’t load, so {bot.name} can’t move.{' '}
            <button className="font-semibold underline underline-offset-4" onClick={() => window.location.reload()}>
              Reload the page
            </button>
          </div>
        )
      }
      top={bottomIsMe ? them : me}
      bottom={bottomIsMe ? me : them}
      actions={
        <>
          <button className="btn-ghost flex-1" onClick={() => setShowEval((v) => !v)} aria-pressed={showEval}>
            {showEval ? 'Hide eval' : 'Show eval'}
          </button>
          <button className="btn-ghost flex-1" onClick={() => setFlipped((f) => !f)}>Flip</button>
          <button className="btn-ghost flex-1" onClick={() => undo(takeback)} disabled={!takeback}>Take back</button>
          {!result && (
            <ConfirmButton className="btn-danger flex-1" onConfirm={() => resign(myColor)} label="Resign" confirmLabel="Confirm" />
          )}
          <ConfirmButton className="btn-ghost flex-1" onConfirm={onNewGame} confirm={inProgress} label="New game" confirmLabel="Abandon?" />
        </>
      }
      modalActions={
        <>
          <button className="btn" onClick={onRematch}>Rematch {bot.name}</button>
          <button className="btn-ghost" onClick={onNewGame}>Choose another bot</button>
        </>
      }
    />
  );
}
