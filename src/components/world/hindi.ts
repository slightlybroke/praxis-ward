import { useEffect, useState } from 'react';

// Hindi (Devanagari) names for the department signage. Rendered through a
// 2D canvas so the browser shapes conjuncts and matras correctly.

const HI: Record<string, string> = {
  'internal-medicine': 'सामान्य चिकित्सा',
  cardiology: 'हृदय रोग',
  pulmonology: 'श्वसन रोग',
  gastroenterology: 'पाचन रोग',
  endocrinology: 'अंतःस्रावी रोग',
  dermatology: 'त्वचा रोग',
  neurology: 'तंत्रिका रोग',
  pediatrics: 'बाल रोग',
  'general-surgery': 'सामान्य शल्य चिकित्सा',
};

export function hindiLabel(id: string): string | null {
  return HI[id] ?? null;
}

let fontsReady: Promise<void> | null = null;

/** Loads the sign fonts (Inter + Noto Sans Devanagari) for canvas drawing. */
export function loadSignFonts(): Promise<void> {
  if (fontsReady) return fontsReady;
  const faces: Array<[string, string, string]> = [
    ['Inter', '/assets/fonts/inter-600.woff2', '600'],
    ['Inter', '/assets/fonts/inter-800.woff2', '800'],
    ['Noto Sans Devanagari', '/assets/fonts/noto-devanagari-600.woff2', '600'],
  ];
  fontsReady = Promise.all(
    faces.map(async ([family, url, weight]) => {
      try {
        const f = new FontFace(family, `url(${url})`, { weight });
        await f.load();
        document.fonts.add(f);
      } catch {
        /* fall back to system fonts */
      }
    }),
  ).then(() => undefined);
  return fontsReady;
}

/** True once the sign fonts are loaded (re-renders canvases that use them). */
export function useSignFontsReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    void loadSignFonts().then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}
