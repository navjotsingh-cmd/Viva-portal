import { useEffect, useRef, useState } from 'react';
import { EVENT_SETS, MDM, RELAYS } from '../data/config.js';
import { MODES, allowsDuo, bandText, offerFor, offerWindows, pictureOf } from '../data/viva.js';
import { Link } from '../store.jsx';
import { inr } from '../utils/helpers.js';

/** Full registration fee before any offer: "₹4,500 to ₹5,500 a team". Pass one category for its own fee, or none for the whole activity. */
export function feeText(a, v) {
  const s = MDM[a.sport];
  const [fees, unit] = s.swim === 'relay' ? [RELAYS.map((r) => r.fee), 'relay team']
    : s.eventSet ? [EVENT_SETS[s.eventSet].flatMap((g) => g.items.map((e) => e.fee)), 'race']
    : [(v ? [v] : a.variants).map((x) => x.fee), s.individual ? 'person' : s.min === 2 && s.max === 2 ? 'pair' : 'team'];
  const lo = Math.min(...fees), hi = Math.max(...fees);
  return `${lo === hi ? inr(lo) : `${inr(lo)} to ${inr(hi)}`} a ${unit}`;
}

export const entryText = (a) => {
  const s = MDM[a.sport];
  if (s.individual) return allowsDuo(a) ? 'Solo, or parent and child' : 'Solo';
  if (a.sport === 'mdm-look-alike') return 'Grandparent and grandchild';
  return s.min === s.max ? (s.min === 2 ? 'Pair' : `Team of ${s.min}`) : `Team of ${s.min} to ${s.max}`;
};
export const placeText = (a) => {
  const l = [...new Set(a.venues.map((v) => v.city.split(',')[0]))].filter((c) => c !== 'To be announced');
  return l.length > 2 ? `${l.length} cities` : l.join(', ') || 'Venue to be announced';
};
export const dayText = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** The three birds along the bottom edge of a card, today's one filled in. They belong to the event whose date the card shows. */
function CardBirds({ venue }) {
  const now = offerFor(venue);
  if (!now) return <span className="cbirds shut">Registration closed</span>;
  return <span className="cbirds">{offerWindows(venue).map((o) => {
    const [d, m] = dayText(o.lastDay).split(' '), on = o.id === now.id;
    return <span key={o.id} className={on ? 'on' : ''}><b>{o.name}{on && <i className="vh"> (now)</i>}</b><small>{o.off ? `${o.off}% off` : 'Full fee'}</small><small>until {d} {m}</small></span>;
  })}</span>;
}

/** One activity in its programme's colour: picture with its date, then where, what, how it is entered, who can enter and the fee. */
export function Card({ a, as: H = 'h3' }) {
  /* The earliest event still open for registration, or the first event once all have closed. */
  const byDate = [...a.venues].sort((x, y) => x.start.localeCompare(y.start)), venue = byDate.find((v) => offerFor(v)) || byDate[0];
  return (
    <Link to={'/events/' + a.id} className={'card c-' + a.programme}>
      <span className="pic"><img src={pictureOf(a)} alt="" width="720" height="480" loading="lazy" decoding="async" /><time dateTime={venue.start}>{dayText(venue.start)}</time></span>
      <span className="card-in">
        <small>{MODES[a.mode]}{a.mode === 'offline' && ` · ${placeText(a)}`}</small>
        <H>{a.title}</H>
        <span className="chiplet">{entryText(a)}</span><span className="card-end"><small>Who can enter</small><b>{bandText(a)}</b><small className="fee-l">Registration fee</small><b className="price">{feeText(a)}</b></span>
      </span>
      <CardBirds venue={venue} />
    </Link>
  );
}

export const Arrow = ({ back }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={back ? 'M20 12H4M11 5l-7 7 7 7' : 'M4 12h16M13 5l7 7-7 7'} /></svg>;

/** A heading with a side-scrolling row of cards and two arrow buttons. `auto` moves it on by itself until someone uses it. */
export function Rail({ title, to, children, auto, className }) {
  const row = useRef(null);
  const [run, setRun] = useState(() => !!auto && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const move = (d) => { setRun(false); row.current.scrollBy({ left: d * row.current.clientWidth * 0.75, behavior: 'smooth' }); };
  useEffect(() => {
    if (!run) return;
    const el = row.current;
    const t = setInterval(() => {
      if (el.matches(':hover') || el.contains(document.activeElement) || document.hidden) return;
      const step = el.children[1].offsetLeft - el.children[0].offsetLeft;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) el.scrollTo({ left: 0, behavior: 'smooth' }); else el.scrollBy({ left: step, behavior: 'smooth' });
    }, 2600);
    return () => clearInterval(t);
  }, [run]);
  return (
    <div className="wrap rail">
      <div className="head"><h2>{to ? <Link to={to}>{title}<Arrow /></Link> : title}</h2>
        <div className="arrows">{auto && <button type="button" aria-label={`${title}: ${run ? 'stop' : 'start'} moving`} onClick={() => setRun(!run)}><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d={run ? 'M6 4h4v16H6ZM14 4h4v16h-4Z' : 'M7 4v16l13-8Z'} /></svg></button>}
          <button type="button" aria-label={`${title}: scroll back`} onClick={() => move(-1)}><Arrow back /></button><button type="button" aria-label={`${title}: scroll forward`} onClick={() => move(1)}><Arrow /></button></div></div>
      <ul ref={row} className={className} onTouchStart={() => setRun(false)}>{children}</ul>
    </div>
  );
}
