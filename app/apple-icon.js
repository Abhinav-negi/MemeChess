import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: '#14161b', alignItems: 'center', justifyContent: 'center', color: '#d92d3a', fontSize: 104, fontWeight: 900, letterSpacing: -6 }}>
        ??
      </div>
    ),
    size
  );
}
