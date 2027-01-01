import { ImageResponse } from 'next/og'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'كتبك — متجر الكتب الإلكترونية العربي'

// نجيب خط عربي حقيقي وقت التوليد، ولو فشل نرجع لخط النظام
async function loadArabicFont(): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch('https://fonts.googleapis.com/css2?family=Cairo:wght@700&display=swap', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    }).then(r => r.text())
    const url = css.match(/src:\s*url\((https:\/\/[^)]+)\)/)?.[1]
    if (!url) return null
    return await fetch(url).then(r => r.arrayBuffer())
  } catch {
    return null
  }
}

export default async function Image() {
  const font = await loadArabicFont()

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #F5F5F7 0%, #E8EEF9 100%)',
          fontFamily: font ? 'Cairo' : 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 148,
            height: 148,
            borderRadius: 34,
            background: '#1F6FE0',
            color: '#FFFFFF',
            fontSize: 84,
            fontWeight: 700,
            marginBottom: 40,
          }}
        >
          ك
        </div>
        <div style={{ fontSize: 82, fontWeight: 700, color: '#1C1C1E', letterSpacing: -1 }}>كتبك</div>
        <div style={{ fontSize: 34, color: '#5B6472', marginTop: 18 }}>اقرأ كتب PDF أونلاين وابنِ مكتبتك</div>
        <div style={{ fontSize: 24, color: '#8A919E', marginTop: 34, letterSpacing: 2 }}>KOTOBK.VERCEL.APP</div>
      </div>
    ),
    {
      ...size,
      fonts: font ? [{ name: 'Cairo', data: font, style: 'normal', weight: 700 }] : undefined,
    }
  )
}
