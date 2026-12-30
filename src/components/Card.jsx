import { useRef } from 'react';
import { EVENT_SETS, MDM, RELAYS } from '../data/config.js';
import { allowsDuo, bandText, pictureOf } from '../data/viva.js';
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

/** One activity: picture with its date, then where, what, how it is entered and who can enter. `dark` is the spotlight version. */
export function Card({ a, dark, as: H = 'h3', place, children }) {
  return (
    <Link to={'/events/' + a.id} className={'card' + (dark ? ' dark' : '')}>
      <span className="pic"><img src={pictureOf(a)} alt="" width="720" height="480" loading="lazy" decoding="async" />{!dark && <time dateTime={a.start}>{dayText(a.start)}</time>}</span>
      <span className="card-in">
        {!dark && <small>{placeText(a)}</small>}
        <H>{a.title}</H>
        {dark ? <span className="card-end">{children || <small>{dayText(a.start)}</small>}<small>{place || placeText(a)}</small><b className="price">{feeText(a)}</b></span>
          : <><span className="chiplet">{entryText(a)}</span><span className="card-end"><small>Who can enter</small><b>{bandText(a)}</b><small className="fee-l">Registration fee</small><b className="price">{feeText(a)}</b></span></>}
      </span>
    </Link>
  );
}

export const Arrow = ({ back }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={back ? 'M20 12H4M11 5l-7 7 7 7' : 'M4 12h16M13 5l7 7-7 7'} /></svg>;

/** A heading with a side-scrolling row of cards and two arrow buttons. */
export function Rail({ title, to, children }) {
  const row = useRef(null);
  const move = (d) => row.current.scrollBy({ left: d * row.current.clientWidth * 0.75, behavior: 'smooth' });
  return (
    <div className="wrap rail">
      <div className="head"><h2>{to ? <Link to={to}>{title}<Arrow /></Link> : title}</h2>
        <div className="arrows"><button type="button" aria-label={`${title}: scroll back`} onClick={() => move(-1)}><Arrow back /></button><button type="button" aria-label={`${title}: scroll forward`} onClick={() => move(1)}><Arrow /></button></div></div>
      <ul ref={row}>{children}</ul>
    </div>
  );
}
