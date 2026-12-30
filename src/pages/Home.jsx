import { useState } from 'react';
import { Card, Rail, dayText, feeText } from '../components/Card.jsx';
import Enquiry from '../components/Enquiry.jsx';
import Hero from '../components/Hero.jsx';
import { Countdown, CountUp } from '../components/Motion.jsx';
import Voices from '../components/Voices.jsx';
import { MEDALS, PARTNERS, STATS } from '../data/site.js';
import { ACTIVITIES, PROGRAMMES, nextEvent, pictureOf } from '../data/viva.js';
import { Link } from '../store.jsx';

const at = (a) => new Date(a.start + 'T00:00:00').getTime();
const isSport = (a) => a.programme === 'sports' || a.programme === 'junior-champs';
const venuesOf = (word) => ACTIVITIES.filter((a) => a.title.toLowerCase().includes(word)).reduce((n, a) => n + a.venues.length, 0);
/* [name, word used in the search, photo, focus]. Without a photo, the sport's activity picture is used. */
const SPORTS = [['Football', 'football', 'football', '86% 50%'], ['Cricket', 'cricket', 'cricket', '84% 50%'], ['Swimming', 'swimming', 'swimming'], ['Basketball', 'basketball', 'basketball'], ['Badminton', 'badminton', 'badminton'], ['Skating', 'skating'], ['Table Tennis', 'table tennis', 'tabletennis', '60% 50%'], ['Karate', 'karate'], ['Chess', 'chess', 'chess', '40% 50%'], ['Handball', 'handball'], ['Gymnastics', 'gymnastics', 'gymnastics'], ['Judo', 'judo', 'martial'], ['Pickleball', 'pickle'], ['Taekwondo', 'taekwondo'], ['Throwball', 'throwball'], ['Kho Kho', 'kho'], ['Fencing', 'fencing'], ['TRATION', 'tration']]
  .map(([name, w, photo, pos]) => ({ name, w, pos, n: venuesOf(w), img: photo ? `/photos/${photo}.webp` : pictureOf(ACTIVITIES.find((a) => a.title.toLowerCase().includes(w)) || ACTIVITIES[0]) })).filter((s) => s.n);
const find = (w) => '/events?q=' + encodeURIComponent(w);
const PROG = Object.fromEntries(PROGRAMMES.map((p) => [p.id, { ...p, n: ACTIVITIES.filter((a) => a.programme === p.id).length }]));
const Tile = ({ id, img, front, pos, className = '' }) => (
  <Link to={'/events?programme=' + id} className={`tile c-${id} ${className}`}><span className="tile-bg"><img src={img} alt="" loading="lazy" style={{ objectPosition: pos }} /></span>{front && <img className="pop" src={front} alt="" loading="lazy" />}<span className="tile-t"><b>{PROG[id].name}</b><span>{PROG[id].line}</span><small>{PROG[id].n ? `${PROG[id].n} activities` : 'Not open yet'}</small></span></Link>
);
const FACTS = [
  ['Who takes part', 'Students of every school, VIBGYOR or not. Parents and grandparents have events of their own.'],
  ['What you can enter', `${ACTIVITIES.length} activities in sport, dance, music, drama, art, quizzes and more. Enter solo, as a pair or as a team.`],
  ['How to join', 'Choose an activity, fill in its form and register. Your pass is saved in My Bookings.'],
];

export default function Home() {
  const coming = ACTIVITIES.filter((a) => at(a) > Date.now()).sort((a, b) => a.start.localeCompare(b.start));
  const [up, setUp] = useState(nextEvent);
  const city = up?.v.city.split(',')[0];
  return (
    <>
      <Hero />

      <section className="what"><div className="wrap">
        <div className="what-t">
          <h2>What is Viva VIBGYOR?</h2>
          <p className="lead">Viva is VIBGYOR’s inter-school festival of sport, arts and ideas. It brings young talent from schools across the country together to compete, collaborate and celebrate.</p>
          <dl className="know">{FACTS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
          <div className="row"><Link to="/events" className="btn go">View all activities</Link><Link to="/about-us" className="btn line">About Viva</Link></div>
        </div>
        <div className="mosaic">
          <img src="/viva/winners.webp" alt="Winners of The Stars Ensemble with their cheques and trophies on stage" width="828" height="552" loading="lazy" />
          <img src="/viva/act-karate.webp" alt="" width="720" height="480" loading="lazy" /><img src="/viva/act-dance.webp" alt="" width="720" height="480" loading="lazy" /><img src="/viva/act-paint.webp" alt="" width="720" height="481" loading="lazy" />
        </div>
      </div>
      <dl className="blocks">{STATS.map(([n, l]) => <div key={l}><dt>{l}</dt><dd><CountUp value={n} /></dd></div>)}</dl></section>

      {up && <section className="wrap sec"><div className={'upnext c-' + up.a.programme}>
        <img src={pictureOf(up.a)} alt="" width="720" height="480" loading="lazy" />
        <div className="upnext-t"><h2>Next event</h2><h3>{up.a.title}</h3><p>{dayText(up.v.start)}{up.v.time && `, ${up.v.time}`}<br />{up.v.name.includes(city) ? up.v.name : `${up.v.name}, ${city}`}<br />{feeText(up.a)}</p></div>
        <div className="upnext-c"><Countdown to={up.at} onEnd={() => setUp(nextEvent())} /><Link to={'/events/' + up.a.id} className="btn white">View and register</Link></div>
      </div></section>}

      <section className="wrap sec">
        <div className="head"><h2>Seven programmes</h2></div>
        <div className="tiles-g">
          <Tile id="sports" img="/photos/football.webp" pos="20% 50%" front="/viva/cut-athletes.webp" className="half" />
          <Tile id="stars" img="/photos/stage.webp" front="/viva/cut-dancer.webp" className="half" />
          <Tile id="workshops" img="/viva/hero-workshops.webp" pos="50% 26%" className="full" />
          <Tile id="family" img="/viva/act-family.webp" pos="50% 30%" /><Tile id="junior-stars" img="/viva/act-style.webp" pos="60% 10%" /><Tile id="junior-champs" img="/photos/pitch.webp" /><Tile id="vivathon" img="/photos/marathon.webp" />
        </div>
      </section>

      <section className="sec"><Rail title="Upcoming sports" to="/events?programme=sports">{coming.filter(isSport).slice(0, 8).map((a) => <li key={a.id}><Card a={a} /></li>)}</Rail></section>
      <section className="sec"><Rail title="Upcoming stage and workshops" to="/events">{coming.filter((a) => !isSport(a)).slice(0, 8).map((a) => <li key={a.id}><Card a={a} /></li>)}</Rail></section>

      <section className="sec"><Rail title="Discover by sport" auto className="sports">
        {SPORTS.map((s) => <li key={s.name}><Link to={find(s.w)}><span><img src={s.img} alt="" loading="lazy" style={{ objectPosition: s.pos }} width="960" height="640" /></span><b>{s.name}</b><small>{s.n} {s.n === 1 ? 'venue' : 'venues'}</small></Link></li>)}
      </Rail></section>

      <section className="tally"><div className="wrap">
        <div><h2>Medal tally</h2><p>School rankings for 2026–27.</p><Link to="/leaderboard" className="btn white">Open the LeaderBoard</Link></div>
        <ol className="podium">{MEDALS.slice(0, 3).map(([n, g, s, b], i) => <li key={n} className={'p' + (i + 1)}><span>{n}</span><small>{g} gold, {s} silver, {b} bronze</small><b>{i + 1}</b></li>)}</ol>
      </div></section>

      <Voices />

      <div className="wrap sec"><Enquiry /></div>

      <section className="wrap sec partners"><h2><span>Our partners</span></h2><ul>{PARTNERS.map(([n, f]) => <li key={n}><span><img src={`/viva/partner-${f}.webp`} alt={n} loading="lazy" /></span></li>)}</ul></section>
    </>
  );
}
