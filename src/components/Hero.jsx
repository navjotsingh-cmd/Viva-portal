import { useEffect, useRef, useState } from 'react';
import { Link } from '../store.jsx';
import { Arrow } from './Card.jsx';
import Search from './Search.jsx';

const SLIDES = [
  { id: 'sports', tab: 'Viva Sports', title: 'Your next sporting adventure', cta: ['View sports', '/events?programme=sports'], img: '/photos/football.webp', front: '/viva/cut-athletes.webp', alt: 'Young athletes in karate, handball, basketball and football kit in front of a stadium' },
  { id: 'medal', tab: 'LeaderBoard', title: 'Play for your school', cta: ['See the medal tally', '/leaderboard'], img: '/viva/hero-medal.webp', alt: 'A girl kissing her gold medal, surrounded by young cricket, badminton, skating and karate players' },
  { id: 'stars', tab: 'Stars Ensemble', title: 'Step up. Stand out.', cta: ['View Stars Ensemble', '/events?programme=stars'], img: '/viva/hero-stars.webp', alt: 'Four student dancers in classical and contemporary costume' },
  { id: 'workshops', tab: 'Workshops', title: 'New skills, new challenges', cta: ['View workshops', '/events?programme=workshops'], img: '/viva/hero-workshops.webp', alt: 'Children painting and building a cardboard robot' },
  { id: 'family', tab: 'Family Fiesta', title: 'Bring the whole family', cta: ['View family events', '/events?programme=family'], img: '/viva/hero-family.webp', alt: 'Three generations of a family walking through an evening fair' },
];

/** Full-screen banners behind one fixed search box. The running tab bar is the timer: when it ends, the next banner fades in. */
export default function Hero() {
  const [[on, was], set] = useState([0, -1]);
  const [stop, setStop] = useState(false);
  const [seen, setSeen] = useState(true);
  const box = useRef(null), touch = useRef(null);
  const show = (i) => set(([cur]) => { const n = (i + SLIDES.length) % SLIDES.length; return n === cur ? [cur, -1] : [n, cur]; });
  useEffect(() => { const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 }); io.observe(box.current); return () => io.disconnect(); }, []);
  const end = (e) => { const t = touch.current; touch.current = null; if (!t) return; const c = e.changedTouches[0], dx = c.clientX - t.x; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(c.clientY - t.y) * 1.5) show(on + (dx < 0 ? 1 : -1)); };
  const s = SLIDES[on];
  return (
    <section ref={box} className={'stage' + (stop || !seen ? ' hold' : '')} aria-roledescription="carousel" aria-label="Viva highlights"
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }} onTouchEnd={end}>
      <h1 className="vh">VIBGYOR Viva: inter-school sports and talent championships</h1>
      {SLIDES.map((x, i) => (
        <div key={x.id} className={`slide s-${x.id}${i === on ? ' on' : i === was ? ' was' : ''}${was === -1 && i === on ? ' first' : ''}`} aria-hidden={i !== on}>
          <img className="art" src={x.img} alt={x.front ? '' : x.alt} loading={i ? 'lazy' : 'eager'} />
          {x.front && <img className="front" src={x.front} alt={x.alt} />}
        </div>))}
      <div className="wrap hero-in">
        <h2 key={s.id}>{s.title}</h2>
        <Search big />
        <Link to={s.cta[1]} className="more-link">{s.cta[0]}<Arrow /></Link>
      </div>
      <div className="wrap tabs">
        {SLIDES.map((x, i) => <button key={x.id} type="button" aria-current={i === on} aria-label={'Show ' + x.tab} onClick={() => show(i)}><i>{i === on && <em key={on} onAnimationEnd={() => show(on + 1)} />}</i><span>{x.tab}</span></button>)}
        <button type="button" className="hold-btn" aria-label={stop ? 'Play banners' : 'Pause banners'} onClick={() => setStop(!stop)}><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d={stop ? 'M7 4v16l13-8Z' : 'M6 4h4v16H6ZM14 4h4v16h-4Z'} /></svg></button>
      </div>
    </section>
  );
}
