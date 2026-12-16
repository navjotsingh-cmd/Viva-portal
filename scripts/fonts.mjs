// Graphik is the typeface of vibgyorviva.com. It is a licensed font, so the files stay out of this
// public repository: each build copies them from Viva's own website into public/fonts (gitignored).
import { mkdir, stat, writeFile } from 'node:fs/promises';
const FROM = 'https://www.vibgyorviva.com/_next/static/media/';
const FILES = { 400: 'Graphik-Regular.e9398eb2', 500: 'Graphik-Medium.94696cc1', 600: 'Graphik-Semibold.5c8fffff', 700: 'Graphik-Bold.660df157', 900: 'Graphik-Super.45f196b7', '900i': 'Graphik-SuperItalic.b8a207e5' };
await mkdir('public/fonts', { recursive: true });
for (const [w, f] of Object.entries(FILES)) {
  const to = `public/fonts/graphik-${w}.woff2`;
  if (await stat(to).catch(() => null)) continue;
  try {
    const r = await fetch(`${FROM}${f}.woff2`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const b = Buffer.from(await r.arrayBuffer());
    if (!r.ok || b.toString('latin1', 0, 4) !== 'wOF2') throw new Error('HTTP ' + r.status);
    await writeFile(to, b); console.log('font', w, b.length);
  } catch (e) { console.warn(`WARNING: Graphik ${w} not copied (${e.message}). The site falls back to a system font.`); }
}
