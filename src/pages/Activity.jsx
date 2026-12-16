import { useState } from 'react';
import { Photo } from '../components/Art.jsx';
import { MDM, RELAYS } from '../data/config.js';
import { FLOWS, PROGRAMME, allowsDuo, bandText, offerFor, offerText, offerWindows, photoOf, seatsFor } from '../data/viva.js';
import { Link, go, useStore } from '../store.jsx';
import { canUserRegister, fmt, inr, rolesText } from '../utils/helpers.js';
import { ROLES } from '../auth/roles.js';
import { entryText } from './Events.jsx';

export const dates = (v) => (v.start === v.end ? fmt(v.start) : `${fmt(v.start)} to ${fmt(v.end)}`);
export const venueName = (v) => (v.name === 'TBD' ? 'Venue to be announced' : v.name);
export const catName = (a, v) => {
  const g = { m: 'Boys', f: 'Girls', x: '' }[v.g], age = v.label.split(' › ')[1];
  return [g, a.sport === 'mdm-look-alike' ? 'All ages' : age].filter(Boolean).join(', ');
};
export const feeText = (a, v) => {
  const s = MDM[a.sport];
  if (s.swim === 'relay') return `${inr(RELAYS[0].fee)} to ${inr(RELAYS[1].fee)} a relay team`;
  if (v.eventSet) return 'Fee depends on the races you pick';
  return `${inr(v.fee)} a ${s.individual ? 'person' : 'team'}`;
};
const roleList = (a) => rolesText(a).replaceAll(' / ', ', ');

export default function Activity({ a }) {
  const { user, regs, openAuth } = useStore();
  const p = PROGRAMME[a.programme], flow = FLOWS[a.kind];
  const [city, setCity] = useState('');
  const cities = [...new Set(a.venues.map((v) => v.city.split(',')[0]))];
  const venues = a.venues.filter((v) => !city || v.city.startsWith(city));
  const allowed = !user || canUserRegister(a, user);
  const start = (q = '') => { const to = `/register/${a.id}${q}`; if (user) go(to); else openAuth((u) => canUserRegister(a, u) && go(to)); };
  return (
    <article className="page act">
      <header className="act-head court"><div className="wrap">
        <div>
          <Link to={'/events?programme=' + p.id} className="crumb">{p.name}</Link>
          <h1>{a.title}</h1>
          <dl className="facts"><div><dt>Who can enter</dt><dd>{bandText(a)}</dd></div><div><dt>Entry</dt><dd>{entryText(a)}</dd></div><div><dt>Registered by</dt><dd>{roleList(a)}</dd></div></dl>
          {allowed ? <button type="button" className="btn go big" onClick={() => start()}>Register</button>
            : <p className="note">You are signed in as {ROLES[user.role].label}. Registration for this activity is open to {roleList(a)} accounts. <button type="button" className="text" onClick={() => openAuth()}>Switch account</button></p>}
        </div>
        <Photo name={photoOf(a)} width="960" height="640" loading="eager" />
      </div></header>
      <div className="wrap act-body">
        <div className="prose">
          <p className="lead">{a.about}</p>
          <h2>How registration works</h2><p>{flow.how}</p>
          {allowsDuo(a) && <p>A Parent can register a child alone, or take part together with one child. A Student registers themselves.</p>}
          <p>Open to VIBGYOR students and to students of every other school.</p>
          {a.format && <><h2>Format</h2><p>{a.format}</p></>}
          {a.rules.length > 0 && <><h2>Rules</h2><ul>{a.rules.map((r) => <li key={r}>{r}</li>)}</ul></>}
        </div>
        <section className="venues" aria-labelledby="ven">
          <h2 id="ven">Dates and venues</h2>
          {cities.length > 1 && <label className="inline">City <select value={city} onChange={(e) => setCity(e.target.value)}><option value="">All cities</option>{cities.map((c) => <option key={c}>{c}</option>)}</select></label>}
          {venues.map((v) => { const o = offerFor(v); return (
            <details key={v.id} open={venues.length === 1}>
              <summary><span><b>{venueName(v)}</b><small>{v.city}</small></span><span className="when">{dates(v)}{v.time && <small>{v.time}</small>}</span></summary>
              <Birds venue={v} />
              <ul className="cats">{a.variants.filter((x) => v.variantIds.includes(x.id)).map((x) => { const s = seatsFor(a, v, x, regs); return (
                <li key={x.id}><span><b>{catName(a, x)}</b><small>{feeText(a, x)}</small></span><Seats s={s} />
                  {allowed && o && <button type="button" className="btn line small" disabled={s.soldOut} aria-label={`Register for ${catName(a, x)} at ${venueName(v)}`} onClick={() => start(`?venue=${v.id}&cat=${x.id}`)}>Register</button>}</li>); })}</ul>
            </details>); })}
        </section>
      </div>
    </article>
  );
}

export const Seats = ({ s }) => <span className={'seats' + (s.soldOut ? ' out' : s.live ? ' low' : '')}>{s.text}</span>;

/** Early, standard and extended bird windows for a venue, with today's one marked. */
export function Birds({ venue }) {
  const now = offerFor(venue);
  return <ol className="birds" aria-label="Offers">{offerWindows(venue).map((o) => <li key={o.id} aria-current={now?.id === o.id || undefined}><b>{o.name}</b><small>{offerText(o)}</small></li>)}</ol>;
}
