import { useState } from 'react';
import { Photo } from '../components/Art.jsx';
import { Arrow, Card, Rail, dayText } from '../components/Card.jsx';
import Hero from '../components/Hero.jsx';
import { Contours, Countdown, CountUp } from '../components/Motion.jsx';
import { MEDALS, PARTNERS, STATS } from '../data/site.js';
import { ACTIVITIES, PROGRAMMES, nextEvent } from '../data/viva.js';
import { Link } from '../store.jsx';

const at = (a) => new Date(a.start + 'T00:00:00').getTime();
const isSport = (a) => a.programme === 'sports' || a.programme === 'junior-champs';
const venuesOf = (word) => ACTIVITIES.filter((a) => a.title.toLowerCase().includes(word)).reduce((n, a) => n + a.venues.length, 0);
const SPORTS = [['Football', 'football'], ['Cricket', 'cricket'], ['Swimming', 'swimming'], ['Basketball', 'basketball'], ['Badminton', 'badminton'], ['Judo', 'martial'], ['Table Tennis', 'tabletennis'], ['Chess', 'chess']];
const POS = { football: '86% 50%', cricket: '84% 50%', chess: '40% 50%', tabletennis: '60% 50%' };
const MORE = ['Throwball', 'Handball', 'Kho', 'Gymnastics', 'Skating', 'Karate', 'Taekwondo', 'Fencing', 'Pickle'].filter((w) => venuesOf(w.toLowerCase()));
const LABEL = { Kho: 'Kho Kho', Pickle: 'Pickleball' };
const find = (w) => '/events?q=' + encodeURIComponent(w);
const PROG = Object.fromEntries(PROGRAMMES.map((p) => [p.id, { ...p, n: ACTIVITIES.filter((a) => a.programme === p.id).length }]));
const Tile = ({ id, img, front, pos, className = '' }) => (
  <Link to={'/events?programme=' + id} className={'tile ' + className}><span className="tile-bg"><img src={img} alt="" loading="lazy" style={{ objectPosition: pos }} /></span>{front && <img className="pop" src={front} alt="" loading="lazy" />}<span className="tile-t"><b>{PROG[id].name}</b><small>{PROG[id].n ? `${PROG[id].n} activities` : 'Not open yet'}</small></span></Link>
);

export default function Home() {
  const coming = ACTIVITIES.filter((a) => at(a) > Date.now()).sort((a, b) => a.start.localeCompare(b.start));
  const [up, setUp] = useState(nextEvent);
  const next = up?.a;
  const spot = [next, ...['stars', 'family', 'junior-stars', 'workshops', 'sports'].map((p) => coming.find((a) => a.programme === p && a !== next))].filter(Boolean);
  const rest = coming.filter((a) => !spot.includes(a));
  return (
    <>
      <Hero />

      <section className="spot"><Rail title="In the spotlight">
        {spot.map((a) => <li key={a.id}>{a === next ? <Card a={a} dark place={up.v.name.includes(up.v.city.split(',')[0]) ? up.v.name : `${up.v.name}, ${up.v.city.split(',')[0]}`}><Countdown to={up.at} onEnd={() => setUp(nextEvent())} /><small>{dayText(up.v.start)}{up.v.time && `, ${up.v.time}`}</small></Card> : <Card a={a} dark />}</li>)}
      </Rail></section>

      <section className="sec"><Rail title="Upcoming sports" to="/events?programme=sports">{rest.filter(isSport).slice(0, 8).map((a) => <li key={a.id}><Card a={a} /></li>)}</Rail></section>
      <section className="sec"><Rail title="Upcoming stage and workshops" to="/events">{rest.filter((a) => !isSport(a)).slice(0, 8).map((a) => <li key={a.id}><Card a={a} /></li>)}</Rail></section>

      <section className="navy collect"><Contours /><div className="wrap">
        <div className="collect-t"><h2>Seven programmes</h2><p>Sport, stage, skill and family events for every grade, open to students of every school.</p><Link to="/events" className="btn go">View all activities</Link></div>
        <div className="tiles-g">
          <Tile id="sports" img="/photos/football.webp" pos="20% 50%" front="/viva/cut-athletes.webp" className="half" />
          <Tile id="stars" img="/photos/stage.webp" front="/viva/cut-dancer.webp" className="half" />
          <Tile id="workshops" img="/viva/hero-workshops.webp" pos="50% 26%" className="full" />
          <Tile id="family" img="/viva/act-family.webp" pos="50% 30%" /><Tile id="junior-stars" img="/viva/act-style.webp" pos="60% 10%" /><Tile id="junior-champs" img="/photos/pitch.webp" /><Tile id="vivathon" img="/photos/marathon.webp" />
        </div>
      </div></section>

      <section className="wrap sec">
        <div className="head"><h2>Discover by sport</h2></div>
        <ul className="sports">{SPORTS.map(([name, photo]) => { const n = venuesOf(name.toLowerCase()); return (
          <li key={name} className="rv"><Link to={find(name)}><span><Photo name={photo} style={{ objectPosition: POS[photo] }} width="960" height="640" /></span><b>{name}</b><small>{n} {n === 1 ? 'venue' : 'venues'}</small></Link></li>); })}</ul>
        <ul className="more" aria-label="More sports">{MORE.map((w) => <li key={w}><Link to={find(w)}>{LABEL[w] || w}</Link></li>)}</ul>
      </section>

      <section className="navy tally"><div className="wrap">
        <div><h2>Medal tally</h2><p>School rankings for 2026–27.</p><Link to="/leaderboard" className="btn go">Open the LeaderBoard</Link></div>
        <ol className="podium">{MEDALS.slice(0, 3).map(([n, g, s, b], i) => <li key={n} className={'p' + (i + 1)}><span>{n}</span><small>{g} gold, {s} silver, {b} bronze</small><b>{i + 1}</b></li>)}</ol>
      </div></section>

      <section className="proud"><div className="wrap">
        <div className="head"><h2><Link to="/about-us">Viva so far<Arrow /></Link></h2></div>
        <div className="proud-in">
          <img src="/viva/winners.webp" alt="Winners of The Stars Ensemble with their cheques and trophies on stage" width="828" height="552" loading="lazy" />
          <dl className="stats">{STATS.map(([n, l]) => <div key={l}><dt>{l}</dt><dd><CountUp value={n} /></dd></div>)}</dl>
        </div>
      </div></section>

      <section className="wrap sec partners"><h2><span>Our partners</span></h2><ul>{PARTNERS.map(([n, f]) => <li key={n}><span><img src={`/viva/partner-${f}.webp`} alt="" loading="lazy" /></span><b>{n}</b></li>)}</ul></section>
    </>
  );
}
