import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Andhra Pradesh Development Intelligence (APDI) Showcase';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #04111d 0%, #0a1e30 58%, #062b2c 100%)',
          color: '#ffffff',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#5eead4', letterSpacing: '0.12em' }}>
            ANDHRA PRADESH DEVELOPMENT INTELLIGENCE
          </div>
          <div
            style={{
              padding: '8px 18px',
              borderRadius: 999,
              background: 'rgba(13, 148, 136, 0.24)',
              border: '1px solid rgba(94, 234, 212, 0.45)',
              color: '#99f6e4',
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            28 Districts · 175 → 263 Delimitation · AI Squad
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.08 }}>
            History, Present &amp; Swarna Andhra @ 2047
          </div>
          <div style={{ fontSize: 28, color: '#cbd5e1', maxWidth: 960, lineHeight: 1.35 }}>
            Real Satellite GIS, 50% Delimitation Predictor (263 MLA / 38 MP), Wikimedia Photo Atlas, Weather &amp;
            Reservoirs, APTDC Tourism &amp; Multi-Agent AI.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 20 }}>
          {['28 Districts GeoJSON', 'Live Open-Meteo & Dams', 'Wikimedia Real Photos', '263 MLA / 38 MP Model'].map(
            (chip) => (
              <div
                key={chip}
                style={{
                  padding: '12px 20px',
                  borderRadius: 14,
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.16)',
                  fontSize: 19,
                  fontWeight: 700,
                  color: '#e2f5f3',
                }}
              >
                {chip}
              </div>
            )
          )}
        </div>
      </div>
    ),
    { ...size }
  );
}
