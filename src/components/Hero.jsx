import { useEffect, useRef, useState } from 'react';
import { Link } from '../store.jsx';

const SLIDES = [
  { id: 'sports', tab: 'Viva Sports', title: ['Your next', 'sporting', 'adventure', 'starts here'], text: 'Inter-school tournaments in football, cricket, swimming, judo and more.', cta: ['View sports', '/events?programme=sports'], alt: 'Young athletes in karate, handball, basketball and football kit' },
  { id: 'medal', tab: 'LeaderBoard', title: ['Play for', 'your school.', 'Win the medal.'], text: 'Every medal counts towards your school’s place on the LeaderBoard.', cta: ['See the medal tally', '/leaderboard'], alt: 'A girl kissing her gold medal, surrounded by young cricket, badminton, skating and karate players' },
  { id: 'stars', tab: 'Stars Ensemble', title: ['Step up.', 'Stand out.'], text: 'Dance, drama, music and fashion competitions for every grade.', cta: ['View Stars Ensemble', '/events?programme=stars'], alt: 'Four student dancers in classical and contemporary costume' },
  { id: 'workshops', tab: 'Workshops', title: ['New skills.', 'New challenges.'], text: 'Quizzes, pitches, art, photography and ideas against the clock.', cta: ['View workshops', '/events?programme=workshops'], alt: 'Children painting and building a cardboard robot' },
  { id: 'family', tab: 'Family Fiesta', title: ['Bring the', 'whole family'], text: 'Competitions for parents, grandparents and children.', cta: ['View family events', '/events?programme=family'], alt: 'Three generations of a family walking through an evening fair' },
];

/** Hero banners. The running tab bar is the timer: when its animation ends, the next banner wipes in. */
export default function Hero() {
  const [[on, was], set] = useState([0, -1]);
  const [stop, setStop] = useState(false);
  const [seen, setSeen] = useState(true);
  const box = useRef(null), touch = useRef(null);
  const show = (i) => set(([cur]) => { const n = (i + SLIDES.length) % SLIDES.length; return n === cur ? [cur, -1] : [n, cur]; });
  useEffect(() => { const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 }); io.observe(box.current); return () => io.disconnect(); }, []);
  const end = (e) => { const t = touch.current; touch.current = null; if (!t) return; const c = e.changedTouches[0], dx = c.clientX - t.x; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(c.clientY - t.y) * 1.5) show(on + (dx < 0 ? 1 : -1)); };
  return (
    <section ref={box} className={'stage' + (stop || !seen ? ' hold' : '')} aria-roledescription="carousel" aria-label="Viva highlights"
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }} onTouchEnd={end}>
      <h1 className="vh">VIBGYOR Viva: inter-school sports and talent championships</h1>
      <div className="slides">
        {SLIDES.map((s, i) => (
          <div key={s.id} className={`slide s-${s.id}${i === on ? ' on' : i === was ? ' was' : ''}${was === -1 && i === on ? ' first' : ''}`} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${SLIDES.length}`} {...(i === on ? {} : { inert: '' })}>
            <img className="art" src={`/viva/hero-${s.id}.webp`} alt={s.alt} loading={i ? 'lazy' : 'eager'} />
            <div className="wrap copy">
              <h2>{s.title.map((l, k) => <span key={l} className="ln"><span style={{ '--k': k }}>{l}</span></span>)}</h2>
              <p>{s.text}</p>
              <div className="row"><Link to={s.cta[1]} className="btn go big">{s.cta[0]}</Link><Link to="/schedule" className="btn clear big">See the schedule</Link></div>
            </div>
          </div>))}
      </div>
      <div className="wrap tabs">
        {SLIDES.map((s, i) => <button key={s.id} type="button" aria-current={i === on} aria-label={'Show ' + s.tab} onClick={() => show(i)}><i>{i === on && <em key={on} onAnimationEnd={() => show(on + 1)} />}</i><span>{s.tab}</span></button>)}
        <button type="button" className="hold-btn" aria-label={stop ? 'Play banners' : 'Pause banners'} onClick={() => setStop(!stop)}><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d={stop ? 'M7 4v16l13-8Z' : 'M6 4h4v16H6ZM14 4h4v16h-4Z'} /></svg></button>
      </div>
    </section>
  );
}
