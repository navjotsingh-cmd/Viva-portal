import { Medallion, Wheel } from '../components/Art.jsx';
import { PARTNERS, STATS } from '../data/site.js';
import { ACTIVITIES, PROGRAMME, PROGRAMMES, bandText } from '../data/viva.js';
import { Link } from '../store.jsx';
import { fmtShort } from '../utils/helpers.js';

const counts = Object.fromEntries(PROGRAMMES.map((p) => [p.id, ACTIVITIES.filter((a) => a.programme === p.id).length]));
/* The next date of each programme, so the list shows the breadth of the festival. */
const next = PROGRAMMES.map((p) => ACTIVITIES.filter((a) => a.programme === p.id).sort((a, b) => a.start.localeCompare(b.start))[0]).filter(Boolean).sort((a, b) => a.start.localeCompare(b.start));

export default function Home() {
  return (
    <>
      <section className="hero wrap">
        <div>
          <h1 className="giant">Viva</h1>
          <p className="caps">Seven colours. One stage.</p>
          <p className="lead">India’s inter-school festival of sports, arts and performance, open to every school.</p>
          <Link to="/events" className="btn gold big">View activities</Link>
        </div>
        <Wheel counts={counts} />
      </section>

      <div className="ribbon" aria-hidden="true"><div>{[0, 1].map((k) => <span key={k}>{PROGRAMMES.map((p) => <i key={p.id} style={{ '--c': p.color }}>{p.name}</i>)}</span>)}</div></div>

      <section className="wrap sec">
        <h2>Next on stage</h2>
        <ol className="bill">
          {next.map((a) => { const p = PROGRAMME[a.programme]; return (
            <li key={a.id}><Link to={'/events/' + a.id} style={{ '--c': p.color }}>
              <time dateTime={a.start}>{fmtShort(a.start)}</time><Medallion a={a} color={p.color} size={58} />
              <span><b>{a.title}</b><small>{bandText(a)}</small></span><em>{p.name}</em>
            </Link></li>); })}
        </ol>
        <p><Link to="/schedule" className="text">See the full schedule</Link></p>
      </section>

      <section className="wrap sec split">
        <div><h2>More than a festival</h2>
          <p>Viva brings students, teachers and families together to compete, perform and cheer. Students from any school can enter, and parents and grandparents have a programme of their own.</p>
          <Link to="/about-us" className="btn line">About Viva</Link></div>
        <dl className="stats">{STATS.map(([n, l]) => <div key={l}><dt>{l}</dt><dd>{n}</dd></div>)}</dl>
      </section>

      <section className="wrap sec partners"><h2>Our partners</h2><ul>{PARTNERS.map((p) => <li key={p}>{p}</li>)}</ul></section>
    </>
  );
}
