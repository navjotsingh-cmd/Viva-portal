import { useState } from 'react';
import { PROGRAMMES, iconOf, sportIcon } from '../data/viva.js';
import { go } from '../store.jsx';

const P = {
  trophy: 'M7 4h10v5a5 5 0 0 1-10 0ZM7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 14v4M8 20h8',
  star: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7Z',
  mic: 'M9 4.5a3 3 0 0 1 6 0V11a3 3 0 0 1-6 0ZM6 10.5a6 6 0 0 0 12 0M12 16.5V21M9 21h6',
  bulb: 'M9 17.5h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.4.3.5.7.5 1.1h6c0-.4.1-.8.5-1.1A6 6 0 0 0 12 3Z',
  family: 'M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3.5 20v-5a4.5 4.5 0 0 1 8.5-2M16 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12.5 20v-1.5a3.5 3.5 0 0 1 7 0V20',
  run: 'M14.5 5.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM5 11l4-3.5 4.5 1L11 14l4 3v5M11 14l-2 4H4.5M13.5 8.5 16 11h3.5',
  ball: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7.5l4 3-1.5 4.6h-5L8 10.500ZM12 3v4.500M20.500 9.500 16 10.500M17 19.500l-2.500-4.400M7 19.500l2.500-4.400M3.500 9.500 8 10.500',
  dance: 'M13 5.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM5 5l4 4h6l4-3.500M12 9v5l-4 7M12 14l5 3-1 4',
  mask: 'M4 5c5 2 11 2 16 0v7c0 5-4 8-8 8s-8-3-8-8ZM7.500 10c1-1 2.500-1 3 0M13.500 10c.5-1 2-1 3 0M9 15c2 1.500 4 1.500 6 0',
  chef: 'M7 14a4 4 0 1 1 1.500-7.700 4 4 0 0 1 7 0A4 4 0 1 1 17 14v6H7ZM7 17h10',
  brush: 'M20 3 10 13M8 13.500c-3 0-3 3-5 5 3 1.500 8 1 8-2.500a2.800 2.800 0 0 0-3-2.500Z',
  camera: 'M4 7h4l1.500-2.500h5L16 7h4v12H4ZM12 16a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7Z',
  rocket: 'M12 3c4 3 5 7 4 12H8C7 10 8 6 12 3ZM8 12l-3 4 3-1M16 12l3 4-3-1M10.500 18l1.500 3 1.500-3M12 10.500h.01',
  book: 'M12 6c-2-1.500-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500C17 4 14 4.500 12 6ZM12 6v13',
};
export const Icon = ({ name, size = 24 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[name]} /></svg>;
export function ActivityIcon({ sport, size = 24 }) {
  const n = iconOf(sport);
  return n ? <Icon name={n} size={size} /> : <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: sportIcon(sport) }} />;
}

const PETAL = 'M0-58C42-84 46-150 0-190C-46-150-42-84 0-58Z';
const VEIN = 'M0-70V-172M0-96C12-104 20-116 22-130M0-96C-12-104-20-116-22-130M0-122C9-129 14-138 15-148M0-122C-9-129-14-138-15-148';

/** The VIVA wheel: seven petals, seven programmes. Choosing a petal opens that programme. */
export function Wheel({ counts }) {
  const [on, setOn] = useState(null);
  const p = on === null ? null : PROGRAMMES[on];
  return (
    <div className="wheel" onMouseLeave={() => setOn(null)}>
      <svg viewBox="-215 -215 430 430" role="group" aria-label="VIVA programmes">
        <defs>
          {PROGRAMMES.map((x) => <radialGradient key={x.id} id={'g-' + x.id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="195"><stop offset=".28" stopColor={x.color} stopOpacity=".28" /><stop offset=".75" stopColor={x.color} stopOpacity=".92" /><stop offset="1" stopColor="#fff" stopOpacity=".9" /></radialGradient>)}
          <radialGradient id="sun"><stop offset="0" stopColor="#FFF2C6" /><stop offset=".6" stopColor="#F6C35B" /><stop offset="1" stopColor="#C4831F" /></radialGradient>
        </defs>
        <circle r="207" className="ring" /><circle r="199" className="ring thin" />
        <g className="rays">{Array.from({ length: 28 }, (_, i) => <path key={i} d={i % 2 ? 'M0-54L3-66L-3-66Z' : 'M-4-52L0-76L4-52Z'} transform={`rotate(${(i * 360) / 28})`} />)}</g>
        {PROGRAMMES.map((x, i) => (
          <g key={x.id} transform={`rotate(${(i * 360) / 7})`}>
            <a href={'/events?programme=' + x.id} className={'petal' + (on === i ? ' on' : '')} aria-label={`${x.name}, ${counts[x.id] || 'no'} activities`}
              onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(null)} onClick={(e) => { e.preventDefault(); go('/events?programme=' + x.id); }}>
              <path d={PETAL} fill={`url(#g-${x.id})`} stroke="#F6C35B" strokeWidth="1.6" />
              <path d={VEIN} className="vein" />
            </a>
          </g>
        ))}
        <circle r="50" fill="url(#sun)" /><circle r="44" fill="none" stroke="#7A4A10" strokeWidth="1" strokeDasharray="1 5" strokeLinecap="round" />
        <text y="10" textAnchor="middle" className="sun-text">Viva</text>
      </svg>
      <p className="wheel-cap" aria-live="polite">{p ? <><b style={{ color: p.color }}>{p.name}</b> {counts[p.id] ? `${counts[p.id]} activities` : 'No activities open yet'}</> : 'Choose a petal to open a programme'}</p>
    </div>
  );
}

/** Drifting petals behind every page. */
export const Petals = () => <div className="petals" aria-hidden="true">{PROGRAMMES.map((p, i) => <i key={p.id} style={{ '--c': p.color, '--x': `${6 + i * 14}%`, '--d': `${-i * 5}s`, '--t': `${26 + (i % 3) * 7}s` }} />)}</div>;
export const Logo = () => <span className="logo"><img src="/favicon.svg" alt="" width="42" height="42" /><span><b>Viva</b><small>VIBGYOR</small></span></span>;
export const Medallion = ({ a, color, size = 88 }) => <span className="medal" style={{ '--c': color, width: size, height: size }}><ActivityIcon sport={a.sport} size={size * 0.48} /></span>;
