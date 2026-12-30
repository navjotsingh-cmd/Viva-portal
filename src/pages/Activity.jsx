import { useRef, useState } from 'react';
import Combo from '../components/Combo.jsx';
import { entryText, feeText } from '../components/Card.jsx';
import { MDM, RELAY, RELAYS, VARIANT_SLOTS } from '../data/config.js';
import { MODES, PROGRAMME, allowsDuo, bandText, offerFor, offerText, offerWindows, pictureOf, seatsFor } from '../data/viva.js';
import { exclusionsOf, highlightsOf, inclusionsOf, termsOf } from '../data/details.js';
import { Link, go, useStore } from '../store.jsx';
import { anyoneCanRegister, bornAfter, bornBefore, bornText, canUserRegister, fmt, inr, mapsUrl, rolesText } from '../utils/helpers.js';
import { ROLES } from '../auth/roles.js';

export const dates = (v) => (v.start === v.end ? fmt(v.start) : `${fmt(v.start)} to ${fmt(v.end)}`);
export const venueName = (v) => (v.name === 'TBD' ? 'Venue to be announced' : v.name);
export const catName = (a, v) => {
  const g = { m: 'Boys', f: 'Girls', x: '' }[v.g], age = v.label.split(' › ')[1];
  return [g, a.sport === 'mdm-look-alike' ? 'All ages' : age].filter(Boolean).join(', ');
};
const roleList = (a) => anyoneCanRegister(a) ? 'Any Viva account' : rolesText(a).replaceAll(' / ', ', ');
const isRelay = (a) => MDM[a.sport].swim === 'relay';

/** The venue and variants chosen on this page travel in the address: ?venue=…&v=id,id (relays: &r=id.relay,id.relay). */
export function readChoice(a, params) {
  const venue = a.venues.find((v) => v.id === params.get('venue')) || (a.venues.length === 1 ? a.venues[0] : null);
  const relays = {};
  (params.get('r') || '').split(',').forEach((x) => { const [v, r] = x.split('.'); if (RELAY[r] && venue?.variantIds.includes(v)) relays[v] = [...(relays[v] || []), r]; });
  const asked = isRelay(a) ? Object.keys(relays) : (params.get('v') || '').split(',');
  return { venue, relays, ids: a.variants.map((v) => v.id).filter((id) => asked.includes(id) && venue?.variantIds.includes(id)) };
}
export const choiceQuery = (venue, ids, relays) => `?venue=${venue.id}&v=${ids.join(',')}${Object.keys(relays || {}).length ? '&r=' + ids.flatMap((id) => (relays[id] || []).map((r) => `${id}.${r}`)).join(',') : ''}`;

export default function Activity({ a, params }) {
  const { user, regs, openAuth } = useStore();
  const s = MDM[a.sport], p = PROGRAMME[a.programme], relay = isRelay(a);
  const [first] = useState(() => readChoice(a, params));
  const [venue, setVenue] = useState(first.venue);
  const [ids, setIds] = useState(first.ids);         // ticked variants
  const [relays, setRelays] = useState(first.relays); // relays ticked per variant
  const [miss, setMiss] = useState('');               // 'venue' | 'variants'
  const pickBox = useRef(null);
  const allowed = !user || canUserRegister(a, user);

  /* One card per variant, or per variant and relay. */
  const cards = venue ? a.variants.filter((v) => venue.variantIds.includes(v.id)).flatMap((v) => (relay ? RELAYS.map((r) => ({ v, r })) : [{ v }])) : [];
  const on = ({ v, r }) => (r ? (relays[v.id] || []).includes(r.id) : ids.includes(v.id));
  const out = ({ v }) => seatsFor(a, venue, v, regs).soldOut;
  const apply = (list) => {
    const n = {}; list.forEach(({ v, r }) => { n[v.id] = [...(n[v.id] || []), ...(r ? [r.id] : [])]; });
    setIds(a.variants.map((v) => v.id).filter((id) => n[id])); setRelays(relay ? n : {}); setMiss('');
  };
  const chosen = venue ? cards.filter((c) => on(c) && !out(c)) : [], free = venue ? cards.filter((c) => !out(c)) : [];
  const toggle = (c) => apply(cards.filter((x) => (x === c ? !on(c) : on(x)) && !out(x)));
  const setPlace = (id) => { const v = a.venues.find((x) => x.id === id); setVenue(v); setIds((l) => l.filter((x) => v.variantIds.includes(x))); setRelays((l) => Object.fromEntries(Object.entries(l).filter(([k]) => v.variantIds.includes(k)))); setMiss(''); };

  const fee = ({ v, r }) => (r ? r.fee : v.fee), lots = !!v0(a).eventSet;
  const closes = venue && offerFor(venue), shut = venue && !closes, unit = a.kind === 'pair' ? 'pair' : 'team';
  const register = () => {
    if (shut) return pickBox.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const m = !venue ? 'venue' : !chosen.length ? 'variants' : '';
    setMiss(m);
    if (m) { pickBox.current.scrollIntoView({ behavior: 'smooth', block: 'start' }); if (m === 'venue') document.getElementById('venue')?.focus({ preventScroll: true }); return; }
    const to = `/register/${a.id}` + choiceQuery(venue, a.variants.map((v) => v.id).filter((id) => chosen.some((c) => c.v.id === id)), relays);
    if (user) go(to); else openAuth((u) => canUserRegister(a, u) && go(to));
  };
  const total = !s.individual && chosen.length ? chosen.reduce((n, c) => n + fee(c), 0) : 0;

  return (
    <article className="page act">
      <header className="act-head"><div className="wrap">
        <div>
          <Link to={'/events?programme=' + p.id} className="crumb">{p.name}</Link>
          <h1>{a.title}</h1>
          <dl className="facts"><div><dt>Who can enter</dt><dd>{bandText(a)}</dd></div><div><dt>Event type</dt><dd>{MODES[a.mode]}</dd></div><div><dt>Entry</dt><dd>{entryText(a)}</dd></div><div><dt>Registration fee</dt><dd>{feeText(a)}</dd></div><div><dt>Who can register</dt><dd>{roleList(a)}</dd></div></dl>
          {allowed ? <button type="button" className="btn go big" onClick={register}>Register</button>
            : <p className="note">You are signed in as {ROLES[user.role].label}. Registration for this activity is open to {roleList(a)} accounts. <button type="button" className="text" onClick={() => openAuth()}>Switch account</button></p>}
        </div>
        <img src={pictureOf(a)} alt="" width="960" height="640" />
      </div></header>

      <div className="wrap act-body">
        <section className="choose" ref={pickBox} aria-label="Venue and variants">
          <label className="lbl" htmlFor="venue">Venue<i>*</i></label>
          <Combo id="venue" value={venue?.id} options={a.venues.map((v) => ({ id: v.id, label: venueName(v), find: v.city + ' ' + v.address }))} onPick={setPlace} placeholder="Search & Select Venue" none="No venues match" invalid={miss === 'venue'} />
          {miss === 'venue' && <p className="err" role="alert">Select a venue to continue.</p>}
          {venue && <Birds venue={venue} />}
          <h2 className="lbl">Variants<i>*</i></h2>
          {!venue ? <p className="dashed">Select a venue above to see the variants available there.</p> : <>
            {miss === 'variants' && <p className="err" role="alert">Select at least one variant to continue.</p>}
            {!free.length && <p className="dashed">Every variant at this venue is sold out.{a.venues.length > 1 && ' Select another venue.'}</p>}
            {free.length > 1 && <label className="check"><input type="checkbox" checked={chosen.length === free.length} onChange={(e) => apply(e.target.checked ? free : [])} /> Select all</label>}
            <ul className="vcards">{cards.map((c) => { const { v, r } = c, seat = seatsFor(a, venue, v, regs), born = v.age === 'A2-80' ? '' : bornText(bornAfter(a, v), bornBefore(a, v)); return (
              <li key={v.id + (r?.id || '')}><label className={'vcard' + (on(c) && !seat.soldOut ? ' on' : '') + (seat.soldOut ? ' off' : '')}>
                <span className="vtop"><input type="checkbox" checked={on(c) && !seat.soldOut} disabled={seat.soldOut} onChange={() => toggle(c)} /><span><b>{r?.label || VARIANT_SLOTS[a.sport]?.[v.id] || s.label}</b><em className={'g-' + v.g}>{catName(a, v).replace(', ', ' · ')}</em></span></span>
                {born && <small>Born {born.replace(/^On/, 'on')}</small>}
                <Seats s={seat} />
                <span className="vfoot"><small>{entryText(a)}</small><strong>{r ? inr(r.fee) + ' a team' : feeText(a, v)}</strong></span>
              </label></li>); })}</ul></>}
        </section>

        <aside className="sum" aria-label="Your selection">
          <h2>{a.title}</h2>
          <dl>
            <div><dt>Event date</dt><dd>{venue ? dates(venue) : dates(a)}{venue?.time && <small>{venue.time}</small>}</dd></div>
            {venue ? <>
              <div><dt>Registration closes</dt><dd>{fmt(venue.regBefore)}</dd></div>
              <div><dt>Venue</dt><dd>{venueName(venue)}<small>{venue.address}</small>{venue.name !== 'TBD' && !/announced/i.test(venue.name) && <a href={mapsUrl(venue.address)} target="_blank" rel="noreferrer">Get directions</a>}</dd></div>
            </> : <div><dt>Venue</dt><dd>Held at {a.venues.length} venues</dd></div>}
          </dl>
          {chosen.length > 0 && <ul className="lines">{chosen.map((c) => <li key={c.v.id + (c.r?.id || '')}><span>{catName(a, c.v)}{c.r && `, ${c.r.label}`}</span><b>{c.r ? inr(c.r.fee) + ' a team' : feeText(a, c.v)}</b></li>)}</ul>}
          <p className="sum-fee">{total ? <><b>{inr(total)}</b> for {chosen.length} {unit}{chosen.length === 1 ? '' : 's'}</> : <><b>{inr(chosen.length && !lots ? Math.min(...chosen.map(fee)) : a.minFee)}</b> {s.individual ? `per ${lots ? 'event' : 'player'}` : `per ${unit}`} onwards</>}</p>
          {closes?.off > 0 && <p className="note">{closes.name}: {offerText(closes)}. Taken off when you register.</p>}
          <button type="button" className="btn go big" disabled={!allowed || shut} onClick={register}>Register</button>
          {shut ? <p className="note">Registration at this venue has closed. Select another venue.</p> : !allowed ? <p className="note">Open to {roleList(a)} accounts only.</p> : !(venue && chosen.length) && <p className="note">Select a venue and at least one variant to register.</p>}
        </aside>

        <div className="info">
          <section><h2>About</h2><p>{a.about}</p></section>
          {chosen.length === 0 && !(venue && !free.length) ? <p className="dashed">{venue ? 'Select a variant' : 'Select a venue and a variant'} to see the highlights, inclusions and exclusions, and terms &amp; conditions.</p> : <>
            <section><h2>Highlights</h2><ul className="hl">{highlightsOf(a, entryText(a), bandText(a)).map((x) => <li key={x}>{x}</li>)}</ul></section>
            <section><h2>Inclusions and exclusions</h2><div className="inex">
              <div className="inc"><h3>Included</h3><ul>{inclusionsOf(a).map((x) => <li key={x}>{x}</li>)}</ul></div>
              <div className="exc"><h3>Not included</h3><ul>{exclusionsOf(a).map((x) => <li key={x}>{x}</li>)}</ul></div></div></section>
            <section className="terms"><h2>Terms &amp; conditions</h2>{termsOf(a).map((g, n) => <div key={n}><h3>{g.head}</h3><ul>{g.items.map((x) => <li key={x}>{x}</li>)}</ul></div>)}</section>
          </>}
        </div>
      </div>
    </article>
  );
}
const v0 = (a) => a.variants[0];

export const Seats = ({ s }) => <span className={'seats' + (s.soldOut ? ' out' : s.live ? ' low' : '')}>{s.text}</span>;

/** Early, standard and extended bird windows for a venue, with today's one marked. */
export function Birds({ venue }) {
  const now = offerFor(venue);
  return <ol className="birds" aria-label="Offers">{offerWindows(venue).map((o) => <li key={o.id} aria-current={now?.id === o.id || undefined}><b>{o.name}</b><small>{offerText(o)}</small></li>)}</ol>;
}
