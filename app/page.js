import Image from 'next/image';
import Link from 'next/link';
import HeroDemo from '@/components/home/HeroDemo';
import { BOTS } from '@/lib/bots';
import { FRIEND_MODE, SITE_URL } from '@/lib/site';

// Annotation glyphs are the page's only colour: teal for good moves, red for bad, ink for the rest.
const MEME_SHEET = [
  { glyph: '??', tone: 'text-danger', name: 'Blunder', where: 'on the square you just ruined' },
  { glyph: '!!', tone: 'text-accent', name: 'Best move', where: 'on the square you just nailed' },
  { glyph: '+', tone: 'text-text', name: 'Check', where: 'on the attacker and on the king' },
  { glyph: '#', tone: 'text-text', name: 'Checkmate', where: 'on both kings: one wins, one cries' },
  { glyph: '⑂', tone: 'text-accent', name: 'Royal fork', where: 'on the piece hitting king and queen' },
  { glyph: 'e.p.', tone: 'text-text', name: 'En passant', where: 'holy hell' },
  { glyph: '=N', tone: 'text-warn', name: 'Under-promotion', where: 'on the knight nobody asked for' },
  { glyph: '½', tone: 'text-muted', name: 'Stalemate', where: 'on every piece still on the board' },
];

export const metadata = { alternates: { canonical: '/' } };

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'VideoGame',
  name: 'Meme Chess',
  url: SITE_URL,
  description: 'Chess against Stockfish bots or a friend, where every blunder, fork and checkmate plays a meme on the board.',
  genre: ['Chess', 'Board game'],
  gamePlatform: 'Web browser',
  applicationCategory: 'GameApplication',
  operatingSystem: 'Any',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  license: 'https://opensource.org/licenses/MIT',
};

export default function Home() {
  return (
    <div className="mx-auto max-w-[1120px] px-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />

      <section className="grid items-center gap-12 py-12 md:grid-cols-[1fr_minmax(0,480px)] md:gap-16 md:py-24">
        <div>
          <h1 className="text-[64px] font-extrabold leading-[0.95] tracking-[-0.04em] text-text md:text-[88px]">
            Blunder<span className="text-danger">??</span>
            <br />
            Get memed.
          </h1>
          <p className="mt-8 max-w-[30rem] text-lg leading-8 text-muted">
            Free chess against Stockfish. Every time the evaluation swings, a meme plays on the square you just moved
            to. No account, nothing to install.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/play/bot" className="btn h-12 px-7 text-base">Play a bot</Link>
            {FRIEND_MODE && <Link href="/play/friend" className="btn-ghost h-12 px-7 text-base">Invite a friend</Link>}
          </div>
        </div>
        <HeroDemo />
      </section>

      <section className="grid gap-16 border-t border-border py-16 md:grid-cols-2 md:py-24">
        <div aria-labelledby="bots">
          <h2 id="bots" className="text-3xl font-extrabold tracking-[-0.03em] text-text">Five bots, weakest first</h2>
          <p className="mt-2 text-base leading-7 text-muted">All of them Stockfish. All of them get memed too.</p>
          <ol className="mt-8 border-t border-border">
            {BOTS.map((bot, i) => (
              <li key={bot.id}>
                <Link
                  href="/play/bot"
                  className="grid grid-cols-[24px_40px_1fr_auto] items-center gap-4 border-b border-border py-3 transition-colors hover:bg-surface"
                >
                  <span className="text-center text-sm tabular-nums text-muted">{i + 1}</span>
                  <Image src={bot.img} alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold leading-6 text-text">{bot.name}</span>
                    <span className="block truncate text-sm leading-6 text-muted">{bot.description}</span>
                  </span>
                  <span className="pr-2 text-right tabular-nums text-text">{bot.elo}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>

        <div aria-labelledby="sheet">
          <h2 id="sheet" className="text-3xl font-extrabold tracking-[-0.03em] text-text">What gets a meme</h2>
          <p className="mt-2 text-base leading-7 text-muted">And which square it lands on.</p>
          <dl className="mt-8 border-t border-border">
            {MEME_SHEET.map((row) => (
              <div key={row.name} className="grid grid-cols-[56px_1fr] items-baseline gap-4 border-b border-border py-3">
                <dt className={`font-mono text-xl font-semibold ${row.tone}`}>{row.glyph}</dt>
                <dd>
                  <span className="block font-semibold leading-6 text-text">{row.name}</span>
                  <span className="block text-sm leading-6 text-muted">{row.where}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <footer className="flex flex-col gap-2 border-t border-border py-8 text-sm leading-6 text-muted md:flex-row md:justify-between">
        <span>
          Meme Chess is free and open source (MIT). Analysis by{' '}
          <a href="https://stockfishchess.org" className="underline underline-offset-4 hover:text-text">Stockfish</a> (GPLv3).
        </span>
        <a href="https://github.com/Abhinav-negi/MemeChess" className="underline-offset-4 hover:text-text hover:underline">
          Source on GitHub
        </a>
      </footer>
    </div>
  );
}
