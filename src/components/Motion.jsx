import { useEffect, useRef, useState } from 'react';

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** "2,50,000+" counts up the first time it is seen. The full value is always in the page for screen readers. */
export function CountUp({ value }) {
  const ref = useRef(null);
  const end = Number(value.replace(/\D/g, '')), tail = value.replace(/[\d,]/g, '');
  const [n, setN] = useState(end);
  useEffect(() => {
    if (still() || !('IntersectionObserver' in window)) return;
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => { const k = Math.min(1, (t - t0) / 1400); setN(Math.round(end * (1 - (1 - k) ** 4))); if (k < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [end]);
  return <span ref={ref}><span aria-hidden="true">{n.toLocaleString('en-IN')}{tail}</span><span className="vh">{value}</span></span>;
}

/** Time left until a date, shown like a scoreboard clock. */
export function Countdown({ to, onEnd }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const over = now >= to;
  useEffect(() => { if (over) onEnd?.(); }, [over, to]);
  const s = Math.max(0, Math.floor((to - now) / 1000));
  const parts = [[Math.floor(s / 86400), 'Days'], [Math.floor(s / 3600) % 24, 'Hours'], [Math.floor(s / 60) % 60, 'Minutes'], [s % 60, 'Seconds']];
  return <div className="clock" role="timer" aria-live="off" aria-label={`${parts[0][0]} days and ${parts[1][0]} hours to go`}>{parts.map(([n, l]) => <span key={l} aria-hidden="true"><b key={n}>{String(n).padStart(2, '0')}</b><small>{l}</small></span>)}</div>;
}

/** Map-style contour lines for the navy bands. */
const RINGS = Array.from({ length: 11 }, (_, i) => {
  const r = 46 + i * 40, p = Array.from({ length: 72 }, (_, k) => { const t = k / 36 * Math.PI, q = r * (1 + 0.16 * Math.sin(3 * t + i * 0.22) + 0.09 * Math.sin(5 * t - i * 0.3) + 0.05 * Math.sin(8 * t + i)); return `${(430 + q * 1.25 * Math.cos(t)).toFixed(1)} ${(430 + q * 0.8 * Math.sin(t)).toFixed(1)}`; });
  return 'M' + p.join('L') + 'Z';
});
export const Contours = () => <svg className="contours" viewBox="0 0 900 800" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">{RINGS.map((d, i) => <path key={i} d={d} strokeDasharray={i % 4 === 2 ? '3 7' : undefined} />)}</svg>;

/** Full-width heading band for the inner pages, with a picture fading out of the dark. */
export const Banner = ({ title, children, img, pos }) => (
  <header className="banner">
    {img && <img src={img} alt="" style={{ objectPosition: pos }} />}
    <div className="wrap"><h1>{title}</h1>{children}</div>
  </header>
);
