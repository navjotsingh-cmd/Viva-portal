import { DateBlock, Photo } from '../components/Art.jsx';
import Hero from '../components/Hero.jsx';
import { Countdown, CountUp } from '../components/Motion.jsx';
import { MEDALS, PARTNERS, STATS } from '../data/site.js';
import { ACTIVITIES, PROGRAMMES, bandText } from '../data/viva.js';
import { Link } from '../store.jsx';

const SPORTS = ACTIVITIES.filter((a) => a.programme === 'sports' || a.programme === 'junior-champs').sort((a, b) => a.start.localeCompare(b.start));
const city = (a) => { const l = [...new Set(a.venues.map((v) => v.city.split(',')[0]))]; return l.length > 2 ? `${l.length} cities` : l.join(', '); };
const short = (a) => a.title.replace(/^(Girls )?Inter-School /, '$1').replace(/ (Championship|Tournament)\b/, '');
const venuesOf = (word) => ACTIVITIES.filter((a) => a.title.toLowerCase().includes(word)).reduce((n, a) => n + a.venues.length, 0);
const PANELS = [['Football', 'football'], ['Cricket', 'cricket'], ['Swimming', 'swimming'], ['Basketball', 'basketball'], ['Badminton', 'badminton'], ['Judo', 'martial'], ['Table Tennis', 'tabletennis'], ['Chess', 'chess']];
const POS = { football: '78% 50%', cricket: '74% 50%', chess: '40% 50%' };
const MORE = ['Throwball', 'Handball', 'Kho', 'Gymnastics', 'Skating', 'Karate', 'Taekwondo', 'Fencing', 'Pickle'].filter((w) => venuesOf(w.toLowerCase()));
const LABEL = { Kho: 'Kho Kho', Pickle: 'Pickleball' };
const find = (w) => '/events?q=' + encodeURIComponent(w);
const count = (p) => ACTIVITIES.filter((a) => a.programme === p.id).length;
const at = (a) => new Date(a.start + 'T00:00:00').getTime();

export default function Home() {
  const coming = SPORTS.filter((a) => at(a) > Date.now());
  const next = coming[0];
  const board = coming.slice(0, 12).map((a) => `${short(a)}, ${new Date(at(a)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`);
  return (
    <>
      <Hero />
      <div className="led" aria-hidden="true"><div>{[0, 1].map((k) => <ul key={k}>{board.map((t) => <li key={t}>{t}</li>)}</ul>)}</div></div>

      {next && <section className="nextup"><div className="wrap">
        <div className="kick"><h2>Next event</h2><Link to={'/events/' + next.id}>{short(next)}</Link><p>{bandText(next)}, {city(next)}</p><Countdown to={at(next)} /><Link to={'/events/' + next.id} className="btn go big">View event</Link></div>
        <ol className="fix">{coming.slice(1, 6).map((a) => (
          <li key={a.id} className="rv"><Link to={'/events/' + a.id}><DateBlock iso={a.start} /><b>{short(a)}</b><small>{bandText(a)}</small><small>{city(a)}</small></Link></li>))}</ol>
      </div></section>}

      <section className="sec">
        <div className="wrap head"><h2>Find your sport</h2><Link to="/events?programme=sports" className="btn line">View all sports</Link></div>
        <ul className="panels">{PANELS.map(([name, photo]) => { const n = venuesOf(name.toLowerCase()); return (
          <li key={name}><Link to={find(name)}><Photo name={photo} style={{ objectPosition: POS[photo] }} width="960" height="640" /><span><b>{name}</b><small>{n} {n === 1 ? 'venue' : 'venues'}</small></span></Link></li>); })}</ul>
        <ul className="wrap more" aria-label="More sports">{MORE.map((w) => <li key={w}><Link to={find(w)}>{LABEL[w] || w}</Link></li>)}</ul>
      </section>

      <section className="tally"><div className="wrap">
        <div><h2>Medal tally</h2><p>School rankings for 2026–27.</p><Link to="/leaderboard" className="btn go">Open the LeaderBoard</Link></div>
        <ol className="podium">{MEDALS.slice(0, 3).map(([n, g, s, b], i) => <li key={n} className={'p' + (i + 1)}><span>{n}</span><small>{g} gold, {s} silver, {b} bronze</small><b>{i + 1}</b></li>)}</ol>
      </div></section>

      <section className="wrap sec">
        <h2>Seven programmes</h2>
        <ul className="posters">{PROGRAMMES.map((p) => (
          <li key={p.id} className="rv"><Link to={'/events?programme=' + p.id}><img src={p.id === 'junior-champs' ? '/photos/pitch.webp' : `/viva/poster-${p.id}.webp`} alt="" width="900" height="900" loading="lazy" /><span><b>{p.name}</b><small>{count(p) ? `${count(p)} activities` : 'Not open yet'}</small></span></Link></li>))}</ul>
      </section>

      <section className="proud">
        <img src="/viva/winners.webp" alt="Winners of The Stars Ensemble with their cheques and trophies on stage" width="828" height="552" loading="lazy" />
        <div><h2>Viva so far</h2><dl className="stats">{STATS.map(([n, l]) => <div key={l}><dt>{l}</dt><dd><CountUp value={n} /></dd></div>)}</dl></div>
      </section>

      <section className="wrap sec partners"><h2>Our partners</h2><ul>{PARTNERS.map(([n, f]) => <li key={n}><img src={`/viva/partner-${f}.webp`} alt={n} loading="lazy" /></li>)}</ul></section>
    </>
  );
}
