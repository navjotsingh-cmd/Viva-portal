import { PROGRAMME, activityById } from '../data/viva.js';
import { ActivityIcon } from '../components/Art.jsx';
import { Banner } from '../components/Motion.jsx';
import { Link, useStore } from '../store.jsx';
import { fmt, inr } from '../utils/helpers.js';

export function Pass({ r, live }) {
  const a = activityById(r.eventId), p = PROGRAMME[a.programme];
  return (
    <article className={'pass' + (live ? ' live' : '')}>
      <div className="stub"><ActivityIcon sport={a.sport} size={56} /><b>{r.id || 'Your pass'}</b><small>{live ? 'Not registered yet' : 'Confirmed'}</small></div>
      <div className="pass-main">
        <small>{p.name}</small><h3>{a.title}</h3>
        <dl>
          <div><dt>When</dt><dd>{r.when || '–'}</dd></div><div><dt>Where</dt><dd>{r.venueName || '–'}</dd></div>
          <div><dt>Category</dt><dd>{r.categories?.join('; ') || '–'}</dd></div><div><dt>School</dt><dd>{r.schoolName || '–'}</dd></div>
          {r.fee != null && <div><dt>Fee</dt><dd>{inr(r.fee)}{r.offer?.off ? ` with ${r.offer.name}, ${r.offer.off}% off` : ''}</dd></div>}
          {!live && <div><dt>Registered on</dt><dd>{fmt(r.bookedOn)}</dd></div>}
        </dl>
        {r.people?.length > 0 && <details open={r.people.length <= 4}><summary>{r.people.length} taking part</summary><ul>{r.people.map((x, i) => <li key={i}><b>{x.name}</b>{x.detail && <small>{x.detail}</small>}</li>)}</ul></details>}
      </div>
    </article>
  );
}

export default function Bookings() {
  const { user, regs, openAuth } = useStore();
  if (!user) return <div className="wrap page empty"><h1>My Bookings</h1><p>Log in to see the activities you have registered for.</p><button type="button" className="btn go" onClick={() => openAuth()}>Login</button></div>;
  const mine = regs.filter((r) => r.owner === user.phone);
  return (
    <>
    <Banner title="My Bookings" img="/photos/swimming.webp"><p>Your event passes, ready to show at the venue.</p></Banner>
    <div className="wrap page">
      {mine.length ? <div className="passes">{mine.map((r) => <Pass key={r.id} r={r} />)}</div>
        : <div className="empty"><h2>No bookings yet</h2><p>Your passes appear here as soon as you register.</p><Link to="/events" className="btn go">View activities</Link></div>}
    </div>
    </>
  );
}
