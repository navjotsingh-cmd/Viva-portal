import { DateBlock, Photo } from '../components/Art.jsx';
import { MEDALS, PARTNERS, STATS } from '../data/site.js';
import { ACTIVITIES, PROGRAMMES, bandText, programmePhoto } from '../data/viva.js';
import { Link } from '../store.jsx';

const SPORTS = ACTIVITIES.filter((a) => a.programme === 'sports' || a.programme === 'junior-champs').sort((a, b) => a.start.localeCompare(b.start));
const city = (a) => { const l = [...new Set(a.venues.map((v) => v.city.split(',')[0]))]; return l.length > 2 ? `${l.length} cities` : l.join(', '); };
const venuesOf = (word) => ACTIVITIES.filter((a) => a.title.toLowerCase().includes(word)).reduce((n, a) => n + a.venues.length, 0);
const TILES = [['Football', 'football'], ['Cricket', 'cricket'], ['Swimming', 'swimming'], ['Basketball', 'basketball'], ['Badminton', 'badminton']];
const MORE = ['Table Tennis', 'Throwball', 'Handball', 'Kho', 'Gymnastics', 'Skating', 'Judo', 'Karate', 'Taekwondo', 'Chess', 'Fencing', 'Pickle'].filter((w) => venuesOf(w.toLowerCase()));
const LABEL = { Kho: 'Kho Kho', Pickle: 'Pickleball' };
const find = (w) => '/events?q=' + encodeURIComponent(w);
const others = PROGRAMMES.filter((p) => p.id !== 'sports');
const count = (p) => ACTIVITIES.filter((a) => a.programme === p.id).length;

export default function Home() {
  return (
    <>
      <section className="hero">
        <img src="/photos/hero-1300.webp" srcSet="/photos/hero-800.webp 800w, /photos/hero-1300.webp 1300w" sizes="100vw" width="1300" height="691" alt="Swimmers racing in lanes at a swim meet, with spectators along the pool" fetchpriority="high" />
        <div className="wrap">
          <h1>Inter-school sports and talent championships</h1>
          <p className="lead">Choose an activity, pick a venue and get your pass. Open to students of every school.</p>
          <div className="row"><Link to="/events" className="btn go big">View activities</Link><Link to="/schedule" className="btn clear big">See the schedule</Link></div>
        </div>
      </section>

      <section className="wrap fixtures" aria-label="Next sports events">
        <ol>{SPORTS.slice(0, 4).map((a) => (
          <li key={a.id}><Link to={'/events/' + a.id}><DateBlock iso={a.start} /><span><b>{a.title.replace(/^(Girls )?Inter-School /, '$1').replace(/ (Championship|Tournament)\b/, '')}</b><small>{bandText(a)}</small><small>{city(a)}</small></span></Link></li>))}</ol>
      </section>

      <section className="wrap sec">
        <h2>Find your sport</h2>
        <ul className="tiles-photo">{TILES.map(([name, photo]) => { const n = venuesOf(name.toLowerCase()); return (
          <li key={name}><Link to={find(name)}><Photo name={photo} width="960" height="640" /><b>{name}</b><small>{n} {n === 1 ? 'venue' : 'venues'}</small></Link></li>); })}</ul>
        <ul className="more" aria-label="More sports">{MORE.map((w) => <li key={w}><Link to={find(w)}>{LABEL[w] || w}</Link></li>)}</ul>
      </section>

      <section className="court tally"><div className="wrap">
        <div><h2>Medal tally</h2><p>School rankings for 2026–27.</p><Link to="/leaderboard" className="btn clear">Open the LeaderBoard</Link></div>
        <table><thead><tr><th>Rank</th><th>School</th><th>Gold</th><th>Silver</th><th>Bronze</th></tr></thead>
          <tbody>{MEDALS.slice(0, 5).map(([n, g, s, b], i) => <tr key={n}><td>{i + 1}</td><td>{n}</td><td>{g}</td><td>{s}</td><td>{b}</td></tr>)}</tbody></table>
      </div></section>

      <section className="wrap sec">
        <h2>More ways to compete</h2>
        <ul className="programmes">{others.map((p) => (
          <li key={p.id}><Link to={'/events?programme=' + p.id}><Photo name={programmePhoto[p.id]} width="960" height="640" /><span><b>{p.name}</b><small>{p.line}</small></span><em>{count(p) ? `${count(p)} activities` : 'Not open yet'}</em></Link></li>))}</ul>
      </section>

      <section className="wrap sec about">
        <h2>Viva so far</h2>
        <dl className="stats">{STATS.map(([n, l]) => <div key={l}><dt>{l}</dt><dd>{n}</dd></div>)}</dl>
        <div className="partners"><h3>Our partners</h3><ul>{PARTNERS.map((p) => <li key={p}>{p}</li>)}</ul></div>
      </section>
    </>
  );
}
