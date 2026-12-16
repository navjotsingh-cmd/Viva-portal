import { go, Link } from '../store.jsx';

const FIND = ['Football', 'Cricket', 'Swimming', 'Basketball', 'Badminton', 'Table Tennis', 'Chess', 'Judo', 'Karate', 'Gymnastics', 'Skating', 'Dance', 'Quiz', 'Mumbai', 'Pune', 'Thane', 'Bengaluru'];
export const Glass = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m16.500 16.500 4.500 4.500" /></svg>;

/** Search box used in the hero (big) and in the header. Both open the Events page with the words filled in. */
export default function Search({ big }) {
  const submit = (e) => { e.preventDefault(); const q = new FormData(e.target).get('q').trim(); go('/events' + (q ? '?q=' + encodeURIComponent(q) : '')); e.target.reset(); };
  return (
    <form className={'find' + (big ? ' big' : '')} role="search" onSubmit={submit}>
      <button type="submit" className="glass" aria-label="Search activities"><Glass /></button>
      <input type="search" name="q" list="finds" aria-label="Search by sport, activity or city" placeholder="Sport, activity or city" autoComplete="off" />
      {big && <><Link to="/schedule" className="cal-btn" aria-label="Browse by date" title="Browse by date"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6.500h16V20H4ZM4 10.500h16M8 3.500v4M16 3.500v4" /></svg></Link>
        <datalist id="finds">{FIND.map((x) => <option key={x} value={x} />)}</datalist></>}
    </form>
  );
}
