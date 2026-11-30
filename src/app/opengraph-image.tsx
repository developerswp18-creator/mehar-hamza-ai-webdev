import { ImageResponse } from 'next/og';
import { getSiteData } from '@/lib/data';

export const runtime = 'nodejs';
export const revalidate = 3600;
export const alt = 'Mehar Hamza — Full-Stack Web Developer & AI Engineer (FDE)';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage() {
  const { profile } = await getSiteData();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: 'radial-gradient(circle at 75% 30%, #2a1660 0%, #050505 60%)',
          color: 'white',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: '#22e5ff', fontSize: 24, letterSpacing: 6 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: '#22e5ff', boxShadow: '0 0 24px #22e5ff' }} />
          PORTFOLIO
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1 }}>{profile.name}</div>
          <div style={{ marginTop: 24, fontSize: 40, color: '#d4d4d8' }}>{profile.headline}</div>
          <div
            style={{
              marginTop: 28,
              display: 'flex',
              alignSelf: 'flex-start',
              padding: '12px 24px',
              borderRadius: 999,
              border: '2px solid rgba(34,229,255,0.5)',
              color: '#22e5ff',
              fontSize: 24,
            }}
          >
            {profile.badge}
          </div>
        </div>
        <div style={{ display: 'flex', height: 6, width: '100%', background: 'linear-gradient(90deg, #22e5ff, #8b5cf6, #f472b6)', borderRadius: 3 }} />
      </div>
    ),
    size,
  );
}
