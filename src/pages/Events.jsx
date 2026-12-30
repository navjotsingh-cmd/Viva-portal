import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIcon } from '../components/Art.jsx';
import { Card } from '../components/Card.jsx';
import { Banner } from '../components/Motion.jsx';
import { ACTIVITIES, CATEGORIES, GRADES, MODES, PROGRAMME, PROGRAMMES, categoryOf, allowsDuo, eligibilityTypes, fitsAge, fitsGrade } from '../data/viva.js';
import { MDM } from '../data/config.js';
import { go } from '../store.jsx';

const CITIES = [...new Set(ACTIVITIES.flatMap((a) => a.venues.map((v) => v.city.split(',')[0])))].filter((c) => c !== 'To be announced').sort();
const ENTRY = [['', 'Any'], ['solo', 'Solo'], ['team', 'Team or pair'], ['duo', 'Parent and child']];
const FIT = [['', 'All'], ['grade', 'By grade'], ['age', 'By age']];

/** Category chips in one row that scrolls sideways, with arrows where there is more to see. */
function QuickFilters({ cats, picked, onToggle }) {
  const row = useRef(null), [more, setMore] = useState([false, false]);
  const look = () => { const r = row.current; if (r) setMore([r.scrollLeft > 4, r.scrollLeft + r.clientWidth < r.scrollWidth - 4]); };
  useEffect(() => { look(); const o = new ResizeObserver(look); o.observe(row.current); return () => o.disconnect(); }, [cats.length]);
  const move = (d) => row.current.scrollBy({ left: d * row.current.clientWidth * 0.75, behavior: 'smooth' });
  return (
    <div className={'quick' + (more[0] ? ' l' : '') + (more[1] ? ' r' : '')}>
      {more[0] && <button type="button" className="qmove" aria-label="Previous categories" onClick={() => move(-1)}>‹</button>}
      <div className="qrow" ref={row} onScroll={look} role="group" aria-label="Categories">{cats.map((c) => <button key={c.id} type="button" aria-pressed={picked.includes(c.id)} onClick={() => onToggle(c.id)}><ActivityIcon sport={c.icon} size={22} />{c.name}</button>)}</div>
      {more[1] && <button type="button" className="qmove" aria-label="More categories" onClick={() => move(1)}>›</button>}
    </div>
  );
}

export default function Events({ params }) {
  const [open, setOpen] = useState(false);
  const q = Object.fromEntries(params);
  const set = (patch) => {
    const n = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k)));
    go('/events' + (n.size ? '?' + n : ''), { replace: true, keep: true });
  };
  const picked = (q.cat || '').split(',').filter((id) => CATEGORIES.some((c) => c.id === id));
  const list = useMemo(() => ACTIVITIES.filter((a) => {
    const s = MDM[a.sport], text = (a.title + ' ' + s.label + ' ' + a.venues.map((v) => v.city + ' ' + v.name).join(' ')).toLowerCase();
    return (!q.programme || a.programme === q.programme) && (!picked.length || picked.includes(categoryOf(a))) && (!q.city || a.venues.some((v) => v.city.startsWith(q.city + ',')))
      && (!q.q || q.q.toLowerCase().split(/\s+/).every((w) => text.includes(w)))
      && (!q.mode || a.mode === q.mode)
      && (!q.entry || (q.entry === 'solo' ? s.individual : q.entry === 'team' ? !s.individual : allowsDuo(a)))
      && (!q.fit || eligibilityTypes(a).includes(q.fit) || (q.fit === 'age' && eligibilityTypes(a).includes('all')))
      && (q.fit !== 'grade' || !q.grade || fitsGrade(a, q.grade)) && (q.fit !== 'age' || !q.age || fitsAge(a, Number(q.age)));
  }), [params.toString()]);
  const groups = PROGRAMMES.filter((p) => !q.programme || p.id === q.programme).map((p) => [p, list.filter((a) => a.programme === p.id).sort((a, b) => a.start.localeCompare(b.start))]).filter(([p, l]) => l.length || (q.programme === 'vivathon' && !q.mode && !picked.length));
  const any = Object.keys(q).length > 0;
  // Only categories the chosen programme has; a chosen category always stays visible.
  const cats = CATEGORIES.filter((c) => picked.includes(c.id) || ACTIVITIES.some((a) => categoryOf(a) === c.id && (!q.programme || a.programme === q.programme)));
  const toggle = (id) => set({ cat: (picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]).join(',') });
  const tags = [q.programme && PROGRAMME[q.programme] && [PROGRAMME[q.programme].name, { programme: '' }], q.q && [`“${q.q}”`, { q: '' }], q.fit && [q.grade || (q.age ? `Age ${q.age}` : FIT.find(([v]) => v === q.fit)?.[1]), { fit: '', grade: '', age: '' }],
    q.entry && [ENTRY.find(([v]) => v === q.entry)?.[1], { entry: '' }], q.mode && [MODES[q.mode], { mode: '' }], q.city && [q.city, { city: '' }]].filter((t) => t && t[0]);

  return (
    <>
    <Banner title="Events" img="/viva/hero-medal.webp" pos="50% 22%"><p>{ACTIVITIES.length} sports, stage and skill competitions. Open to students of every school.</p></Banner>
    <div className="wrap page">
      <div className="filters">
        <div className="qbar">
          <button type="button" className="qbtn" aria-expanded={open} aria-controls="more-filters" onClick={() => setOpen(!open)}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M3 7h3M12 7h9M3 17h9M18 17h3" /><circle cx="9" cy="7" r="3" /><circle cx="15" cy="17" r="3" /></svg>Filters{tags.length > 0 && <b>{tags.length}<span className="vh"> applied</span></b>}</button>
          <QuickFilters cats={cats} picked={picked} onToggle={toggle} />
        </div>
        {open && <div id="more-filters" className="fpanel">
        <div className="progs" role="group" aria-label="Programme">
          <button type="button" aria-pressed={!q.programme} onClick={() => set({ programme: '' })}>All</button>
          {PROGRAMMES.map((p) => <button key={p.id} type="button" aria-pressed={q.programme === p.id} onClick={() => set({ programme: q.programme === p.id ? '' : p.id })}>{p.name}</button>)}
        </div>
        <div className="frow">
          <label>Search<input type="search" placeholder="Football, chess, Pune" value={q.q || ''} onChange={(e) => set({ q: e.target.value })} /></label>
          <label>Eligibility<select value={q.fit || ''} onChange={(e) => set({ fit: e.target.value, grade: '', age: '' })}>{FIT.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          {q.fit === 'grade' && <label>Grade<select value={q.grade || ''} onChange={(e) => set({ grade: e.target.value })}><option value="">Any grade</option>{GRADES.map((g) => <option key={g}>{g}</option>)}</select></label>}
          {q.fit === 'age' && <label>Age in years<input type="number" min="2" max="99" value={q.age || ''} onChange={(e) => set({ age: e.target.value })} /></label>}
          <label>Entry<select value={q.entry || ''} onChange={(e) => set({ entry: e.target.value })}>{ENTRY.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label>Event type<select value={q.mode || ''} onChange={(e) => set({ mode: e.target.value })}><option value="">Offline and online</option>{Object.entries(MODES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label>City<select value={q.city || ''} onChange={(e) => set({ city: e.target.value })}><option value="">All cities</option>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        </div>
        </div>}
        <p className="count" role="status">{list.length} {list.length === 1 ? 'activity' : 'activities'}{[...picked.map((id) => [CATEGORIES.find((c) => c.id === id).name, { cat: picked.filter((x) => x !== id).join(',') }]), ...tags].map(([l, p]) => <button key={l} type="button" className="ftag" aria-label={`Remove filter ${l}`} onClick={() => set(p)}>{l} <span aria-hidden="true">×</span></button>)}{any && <button type="button" className="text" onClick={() => go('/events', { replace: true, keep: true })}>Clear filters</button>}</p>
      </div>
      {groups.map(([p, l]) => (
        <section key={p.id} className="prog">
          <header><h2>{p.name}</h2><p>{p.line}</p></header>
          <ul className="cards">
            {l.map((a) => <li key={a.id}><Card a={a} /></li>)}
            {!l.length && <li className="none">No Vivathon activities are open yet.</li>}
          </ul>
        </section>
      ))}
      {!groups.length && <div className="empty">{q.mode === 'online' && !ACTIVITIES.some((a) => a.mode === 'online') ? <><h2>No online events right now</h2><p>Every activity open at present takes place at a venue.</p></> : <><h2>No activities match</h2><p>Try another category, grade, age or city.</p></>}<button type="button" className="btn line" onClick={() => go('/events', { replace: true, keep: true })}>Clear filters</button></div>}
    </div>
    </>
  );
}
