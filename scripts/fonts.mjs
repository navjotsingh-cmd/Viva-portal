// Graphik is the typeface of vibgyorviva.com. It is a licensed font, so the files stay out of this
// public repository: each build copies them from Viva's own website into public/fonts (gitignored).
import { mkdir, stat, writeFile } from 'node:fs/promises';
const FROM = 'https://www.vibgyorviva.com/_next/static/media/';
const FILES = { 400: 'Graphik-Regular.e9398eb2', 500: 'Graphik-Medium.94696cc1', 600: 'Graphik-Semibold.5c8fffff', 700: 'Graphik-Bold.660df157', 900: 'Graphik-Super.45f196b7', '900i': 'Graphik-SuperItalic.b8a207e5' };
const TRIES = 5;
let missing = 0;

await mkdir('public/fonts', { recursive: true });
for (const [w, f] of Object.entries(FILES)) {
  const to = `public/fonts/graphik-${w}.woff2`;
  if (await stat(to).catch(() => null)) continue;
  for (let n = 1; n <= TRIES; n++) {
    try {
      const r = await fetch(`${FROM}${f}.woff2`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) });
      const b = Buffer.from(await r.arrayBuffer());
      if (!r.ok || b.toString('latin1', 0, 4) !== 'wOF2') throw new Error('HTTP ' + r.status);
      await writeFile(to, b);
      break;
    } catch (e) {
      console.warn(`Graphik ${w}, try ${n}: ${e.message}`);
      if (n === TRIES) missing++;
      else await new Promise((ok) => setTimeout(ok, n * 1000));
    }
  }
}
// On Vercel a failed build keeps the last good version live. Locally, carry on with a system font.
if (missing && process.env.VERCEL) { console.error(`${missing} font files could not be copied.`); process.exit(1); }
