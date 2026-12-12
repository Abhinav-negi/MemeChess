/**
 * Stockfish (WebAssembly, Web Worker) wrapper speaking UCI.
 * One instance per job: analysis and the bot each get their own worker.
 */
const READY_TIMEOUT_MS = 15000;
const MAX_SEARCH_MS = 6000;

export default class Engine {
  constructor() {
    this.worker = new Worker('/engine/stockfish.wasm.js');
    this.isReady = false;
    this.listeners = [];

    this.worker.addEventListener('message', (event) => {
      const parsed = parseMessage(event.data);
      if (parsed.raw === 'readyok') {
        this.isReady = true;
        clearTimeout(this.readyTimer);
      }
      this.listeners.forEach((cb) => cb(parsed));
    });

    this.worker.addEventListener('error', () => this.fail());
    // Old browsers or a blocked WASM download never answer; treat silence as failure.
    this.readyTimer = setTimeout(() => !this.isReady && this.fail(), READY_TIMEOUT_MS);

    this.send('uci');
    this.send('isready');
  }

  fail() {
    if (this.failed) return;
    this.failed = true;
    this.onFail?.();
  }

  onMessage(cb) {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  send(command) {
    this.worker.postMessage(command);
  }

  setOption(name, value) {
    this.send(`setoption name ${name} value ${value}`);
  }

  analyse(fen, timeMs) {
    this.send(`position fen ${fen}`);
    this.send(`go movetime ${timeMs}`);
  }

  // Depth sets strength; movetime caps it so deep bots stay quick on slow phones.
  searchDepth(fen, depth, maxMs = MAX_SEARCH_MS) {
    this.send(`position fen ${fen}`);
    this.send(`go depth ${depth} movetime ${maxMs}`);
  }

  stop() {
    this.send('stop');
  }

  terminate() {
    clearTimeout(this.readyTimer);
    this.isReady = false;
    this.send('quit');
    this.worker.terminate();
  }
}

export function parseMessage(rawMessage) {
  const raw = String(rawMessage);
  const int = (re) => {
    const m = raw.match(re);
    return m ? parseInt(m[1], 10) : null;
  };
  return {
    raw,
    bestMove: raw.match(/^bestmove\s+(\S+)/)?.[1] ?? null,
    cp: int(/\bscore cp\s+(-?\d+)/),
    mate: int(/\bscore mate\s+(-?\d+)/),
  };
}
