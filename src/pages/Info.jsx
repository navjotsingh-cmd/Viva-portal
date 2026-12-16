import { useMemo, useState } from 'react';
import { ActivityIcon } from '../components/Art.jsx';
import { ALBUMS, BENGALURU, CITIES, LIVE, MEDALS, PEOPLE, PHONE, STATS, VIDEOS } from '../data/site.js';
import { ACTIVITIES, PROGRAMME, PROGRAMMES, bandText } from '../data/viva.js';
import { Link } from '../store.jsx';
import { mapsUrl } from '../utils/helpers.js';
import { venueName } from './Activity.jsx';

const month = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
const SESSIONS = ACTIVITIES.flatMap((a) => a.venues.map((v) => ({ a, v }))).sort((x, y) => x.v.start.localeCompare(y.v.start));
const MONTHS = [...new Set(SESSIONS.map((s) => month(s.v.start)))];
const S_CITIES = [...new Set(SESSIONS.map((s) => s.v.city.split(',')[0]))].filter((c) => c !== 'To be announced').sort();

export function Schedule() {
  const [m, setM] = useState(MONTHS[0]);
  const [city, setCity] = useState('');
  const [prog, setProg] = useState('');
  const days = useMemo(() => {
    const out = new Map();
    SESSIONS.filter(({ a, v }) => month(v.start) === m && (!city || v.city.startsWith(city + ',')) && (!prog || a.programme === prog)).forEach((s) => out.set(s.v.start, [...(out.get(s.v.start) || []), s]));
    return [...out];
  }, [m, city, prog]);
  return (
    <div className="wrap page">
      <h1>Schedule</h1>
      <div className="filters"><div className="progs" role="group" aria-label="Month">{MONTHS.map((x) => <button key={x} type="button" aria-pressed={x === m} onClick={() => setM(x)}>{x}</button>)}</div>
        <div className="frow"><label>City<select value={city} onChange={(e) => setCity(e.target.value)}><option value="">All cities</option>{S_CITIES.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>Programme<select value={prog} onChange={(e) => setProg(e.target.value)}><option value="">All programmes</option>{PROGRAMMES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label></div></div>
      {days.map(([d, list]) => { const dt = new Date(d + 'T00:00:00'); return (
        <section key={d} className="day"><h2><span>{dt.getDate()}</span>{dt.toLocaleDateString('en-GB', { weekday: 'long' })}</h2>
          <ul>{list.map(({ a, v }) => <li key={v.id} style={{ '--c': PROGRAMME[a.programme].color }}><Link to={'/events/' + a.id}><span className="t">{v.time || 'Time to be announced'}</span><span><b>{a.title}</b><small>{bandText(a)}</small></span><small>{venueName(v)}</small></Link></li>)}</ul></section>); })}
      {!days.length && <div className="empty"><h2>Nothing scheduled</h2><p>Try another month, city or programme.</p></div>}
    </div>
  );
}

export function LeaderBoard() {
  const [all, setAll] = useState(false);
  const rows = MEDALS.map(([n, g, s, b], i) => ({ n, g, s, b, r: i + 1 }));
  return (
    <div className="wrap page">
      <h1>LeaderBoard</h1><p className="sub">School rankings for 2026–27, as published on vibgyorviva.com on 16 December 2026.</p>
      <ol className="podium">{rows.slice(0, 3).map((x) => <li key={x.n} className={'p' + x.r}><b>{x.r}</b><span>{x.n}</span><small>{x.g} gold, {x.s} silver, {x.b} bronze</small></li>)}</ol>
      <div className="scroll"><table><thead><tr><th>Rank</th><th>School</th><th>Gold</th><th>Silver</th><th>Bronze</th><th>Total</th></tr></thead>
        <tbody>{rows.slice(0, all ? 99 : 15).map((x) => <tr key={x.n}><td>{x.r}</td><td>{x.n}</td><td>{x.g}</td><td>{x.s}</td><td>{x.b}</td><td><b>{x.g + x.s + x.b}</b></td></tr>)}</tbody></table></div>
      {!all && <button type="button" className="btn line" onClick={() => setAll(true)}>Show all {rows.length} schools</button>}
    </div>
  );
}

export const Photos = () => (
  <div className="wrap page"><h1>Photo Gallery</h1><p className="sub">2026 albums open on the current Viva website.</p>
    <ul className="albums">{ALBUMS.map(([n, s], i) => <li key={n} style={{ '--c': PROGRAMMES[i % 7].color }}><a href={LIVE + '/photos'} target="_blank" rel="noreferrer"><ActivityIcon sport={s} size={92} /><b>{n}</b></a></li>)}</ul></div>
);

export function Videos() {
  const [on, setOn] = useState(null);
  return (
    <div className="wrap page"><h1>Video Gallery</h1>
      <ul className="videos">{VIDEOS.map(([t, id], i) => <li key={id} style={{ '--c': PROGRAMMES[i % 7].color }}>
        {on === id ? <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} title={t} allow="autoplay; encrypted-media; fullscreen" allowFullScreen />
          : <button type="button" onClick={() => setOn(id)} aria-label={'Play ' + t}><svg viewBox="0 0 60 60" width="64" aria-hidden="true"><circle cx="30" cy="30" r="28" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M25 20v20l16-10Z" fill="currentColor" /></svg></button>}
        <b>{t}</b></li>)}</ul></div>
  );
}

export const About = () => (
  <div className="wrap page"><h1>About Viva</h1>
    <div className="split top0"><div className="prose"><p className="lead">VIBGYOR Viva brings young talent from schools across the country together to compete, collaborate and celebrate.</p>
      <p>The festival covers performing arts, music, dance, theatre, fine arts, literature, STEM, personality development and sport. Each competition is designed to challenge students and reward original work.</p>
      <p>Alongside the competitions, workshops let students try new interests and build skills outside the classroom. Inter-school championships give young athletes a place to compete and learn fair play.</p>
      <p>Viva is also a family occasion. Parents and grandparents have their own events, and several activities let a parent take part with a child.</p>
      <Link to="/events" className="btn gold">View activities</Link></div>
      <dl className="stats">{STATS.map(([n, l]) => <div key={l}><dt>{l}</dt><dd>{n}</dd></div>)}</dl></div>
    {['Founders', 'Core organising team'].map((g) => <section key={g} className="sec"><h2>{g}</h2><ul className="people">{PEOPLE.filter((p) => p[2] === g).map(([n, r]) => <li key={n}><b>{n}</b><small>{r}</small></li>)}</ul></section>)}</div>
);

export function Contact() {
  const [city, setCity] = useState('Bengaluru');
  const venues = city === 'Bengaluru' ? BENGALURU : [...new Map(ACTIVITIES.flatMap((a) => a.venues).filter((v) => v.city.startsWith(city + ',') && /vibgyor/i.test(v.name)).map((v) => [v.name, [v.name, v.address, [], '']])).values()];
  return (
    <div className="wrap page"><h1>Contact Us</h1><p className="lead">Call <a href={PHONE.href}>{PHONE.text}</a></p>
      <h2>Find a campus</h2>
      <div className="progs" role="group" aria-label="City">{CITIES.map((c) => <button key={c} type="button" aria-pressed={c === city} onClick={() => setCity(c)}>{c}</button>)}</div>
      <ul className="campuses">{venues.map(([n, addr, ph, em]) => <li key={n + addr}><b>{n}</b><span>{addr}</span>{ph.map((x) => <a key={x} href={'tel:+91' + x}>+91 {x.slice(0, 5)} {x.slice(5)}</a>)}{em && <a href={'mailto:' + em}>{em}</a>}<a href={mapsUrl(addr)} target="_blank" rel="noreferrer">Directions</a></li>)}</ul>
      {!venues.length && <p>Call {PHONE.text} for the {city} campus.</p>}
    </div>
  );
}

export const NotFound = ({ what }) => <div className="wrap page empty"><h1>We can’t find that {what}</h1><p>It may have moved or finished.</p><Link to="/events" className="btn gold">View activities</Link></div>;
