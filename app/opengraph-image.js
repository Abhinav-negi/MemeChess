import { ImageResponse } from 'next/og';

export const alt = 'Meme Chess: Blunder?? Get memed.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// 4x4 corner of a board in the site's slate squares, so the share card reads as chess at a glance.
const SQUARES = Array.from({ length: 16 }, (_, i) => ((i + Math.floor(i / 4)) % 2 ? '#7c8da3' : '#e6eaf0'));

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: '#f6f7f9', padding: 80, alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: '#636975' }}>Meme Chess</div>
          <div style={{ display: 'flex', fontSize: 132, fontWeight: 800, color: '#14161b', letterSpacing: -5, lineHeight: 1 }}>
            Blunder<span style={{ color: '#d92d3a' }}>??</span>
          </div>
          <div style={{ fontSize: 132, fontWeight: 800, color: '#14161b', letterSpacing: -5, lineHeight: 1 }}>Get memed.</div>
          <div style={{ fontSize: 34, color: '#636975', marginTop: 32 }}>Free chess vs Stockfish. No sign-up.</div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', width: 320, height: 320 }}>
          {SQUARES.map((c, i) => (
            <div key={i} style={{ width: 80, height: 80, background: c }} />
          ))}
        </div>
      </div>
    ),
    size
  );
}
