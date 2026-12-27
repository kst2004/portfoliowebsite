import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { LOGO_ASPECT, LOGO_DATA_URI } from './logo-mark';
import { CONTOURS_DATA_URI } from './_og/contours';

// Rendered once at build time, so the fonts are read from disk.

const MARK_HEIGHT = 84;
export const alt = 'Saiteja Kolan — Design, 3D & Motion';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OGImage() {
  const [regular, semibold] = await Promise.all([
    readFile(join(process.cwd(), 'src/app/_og/Inter-400.ttf')),
    readFile(join(process.cwd(), 'src/app/_og/Inter-600.ttf')),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          background: '#050505',
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          overflow: 'hidden',
          fontFamily: 'Inter',
        }}
      >
        {/* Contour map, the same motif as the site's background */}
        <img src={CONTOURS_DATA_URI} width={1200} height={630} alt="" style={{ position: 'absolute', top: 0, left: 0 }} />

        {/* Fade the map out behind the text */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '1200px',
            height: '630px',
            display: 'flex',
            backgroundImage:
              'linear-gradient(90deg, #050505 0%, rgba(5,5,5,0.9) 38%, rgba(5,5,5,0.3) 66%, rgba(5,5,5,0) 100%)',
          }}
        />

        <img
          src={LOGO_DATA_URI}
          width={Math.round(MARK_HEIGHT * LOGO_ASPECT)}
          height={MARK_HEIGHT}
          alt=""
          style={{ position: 'absolute', top: '72px', left: '80px' }}
        />

        <div
          style={{
            position: 'absolute',
            left: '80px',
            bottom: '78px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '22px' }}>
            <div style={{ display: 'flex', width: '36px', height: '2px', flexShrink: 0, backgroundColor: 'rgba(255,255,255,0.7)', marginRight: '14px' }} />
            <span style={{ color: 'rgba(255,255,255,0.72)', fontSize: '15px', letterSpacing: '0.3em' }}>HYDERABAD, INDIA</span>
          </div>
          <span style={{ color: '#FFFFFF', fontSize: '88px', fontWeight: 600, lineHeight: 1, letterSpacing: '-0.035em' }}>
            Saiteja Kolan
          </span>
          <span style={{ color: 'rgba(255,255,255,0.78)', fontSize: '30px', marginTop: '18px', letterSpacing: '-0.01em' }}>
            Design, 3D &amp; Motion
          </span>
          <span style={{ color: 'rgba(255,255,255,0.42)', fontSize: '14px', letterSpacing: '0.24em', marginTop: '30px' }}>
            PRODUCT · DIGITAL DESIGN · 3D VISUALIZATION · MOTION
          </span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Inter', data: regular, weight: 400, style: 'normal' },
        { name: 'Inter', data: semibold, weight: 600, style: 'normal' },
      ],
    },
  );
}
