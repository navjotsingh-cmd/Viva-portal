import { useMemo } from 'react';
import { DateBlock } from '../components/Art.jsx';
import { Banner } from '../components/Motion.jsx';
import { ACTIVITIES, GRADES, PROGRAMMES, allowsDuo, bandText, eligibilityTypes, fitsAge, fitsGrade } from '../data/viva.js';
import { MDM } from '../data/config.js';
import { Link, go } from '../store.jsx';

const CITIES = [...new Set(ACTIVITIES.flatMap((a) => a.venues.map((v) => v.city.split(',')[0])))].filter((c) => c !== 'To be announced').sort();
export const entryText = (a) => {
  const s = MDM[a.sport];
  if (s.individual) return allowsDuo(a) ? 'Solo, or parent and child' : 'Solo';
  if (a.sport === 'mdm-look-alike') return 'Grandparent and grandchild';
  return s.min === s.max ? (s.min === 2 ? 'Pair' : `Team of ${s.min}`) : `Team of ${s.min} to ${s.max}`;
};
const ENTRY = [['', 'Any'], ['solo', 'Solo'], ['team', 'Team or pair'], ['duo', 'Parent and child']];
const FIT = [['', 'All'], ['grade', 'By grade'], ['age', 'By age']];

export default function Events({ params }) {
  const q = Object.fromEntries(params);
  const set = (patch) => {
    const n = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k)));
    go('/events' + (n.size ? '?' + n : ''), { replace: true, keep: true });
  };
  const list = useMemo(() => ACTIVITIES.filter((a) => {
    const s = MDM[a.sport], text = (a.title + ' ' + s.label + ' ' + a.venues.map((v) => v.city + ' ' + v.name).join(' ')).toLowerCase();
    return (!q.programme || a.programme === q.programme) && (!q.city || a.venues.some((v) => v.city.startsWith(q.city + ',')))
      && (!q.q || q.q.toLowerCase().split(/\s+/).every((w) => text.includes(w)))
      && (!q.entry || (q.entry === 'solo' ? s.individual : q.entry === 'team' ? !s.individual : allowsDuo(a)))
      && (!q.fit || eligibilityTypes(a).includes(q.fit) || (q.fit === 'age' && eligibilityTypes(a).includes('all')))
      && (q.fit !== 'grade' || !q.grade || fitsGrade(a, q.grade)) && (q.fit !== 'age' || !q.age || fitsAge(a, Number(q.age)));
  }), [params.toString()]);
  const groups = PROGRAMMES.filter((p) => !q.programme || p.id === q.programme).map((p) => [p, list.filter((a) => a.programme === p.id).sort((a, b) => a.start.localeCompare(b.start))]).filter(([p, l]) => l.length || q.programme === 'vivathon');
  const any = Object.keys(q).length > 0;

  return (
    <>
    <Banner title="Events" art="hero-medal" tone="night"><p>{ACTIVITIES.length} sports, stage and skill competitions. Open to students of every school.</p></Banner>
    <div className="wrap page">
      <div className="filters">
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
          <label>City<select value={q.city || ''} onChange={(e) => set({ city: e.target.value })}><option value="">All cities</option>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        </div>
        <p className="count" role="status">{list.length} {list.length === 1 ? 'activity' : 'activities'}{any && <button type="button" className="text" onClick={() => go('/events', { replace: true, keep: true })}>Clear filters</button>}</p>
      </div>
      {groups.map(([p, l]) => (
        <section key={p.id} className="prog">
          <header><img src={p.id === 'junior-champs' ? '/photos/pitch.webp' : `/viva/poster-${p.id}.webp`} alt="" width="900" height="900" loading="lazy" /><h2>{p.name}</h2><p>{p.line}</p></header>
          <ul className="lineup">
            {l.map((a) => { const cities = [...new Set(a.venues.map((v) => v.city.split(',')[0]))].filter((c) => c !== 'To be announced'); return (
              <li key={a.id}><Link to={'/events/' + a.id}>
                <DateBlock iso={a.start} />
                <span><b>{a.title}</b><small>{bandText(a)}, {entryText(a).replace(/^./, (c) => c.toLowerCase())}</small></span>
                <span className="place">{cities.length > 2 ? `${cities.length} cities` : cities.join(', ') || 'To be announced'}</span>
              </Link></li>); })}
            {!l.length && <li className="none">No Vivathon activities are open yet.</li>}
          </ul>
        </section>
      ))}
      {!groups.length && <div className="empty"><h2>No activities match</h2><p>Try another grade, age or city.</p><button type="button" className="btn line" onClick={() => go('/events', { replace: true, keep: true })}>Clear filters</button></div>}
    </div>
    </>
  );
}
