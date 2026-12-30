import { Banner } from '../components/Motion.jsx';
import { POSTS } from '../data/blog.js';
import { Link } from '../store.jsx';
import { NotFound } from './Info.jsx';

const day = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const PostCard = ({ p, as: H = 'h2' }) => (
  <li><Link to={'/blog/' + p.id} className={'card post c-' + p.c}><span className="pic"><img src={p.img} alt="" loading="lazy" style={{ objectPosition: p.pos }} /></span><span className="card-in"><small>{day(p.date)}</small><H>{p.title}</H><span>{p.intro}</span></span></Link></li>
);

export default function Blog({ id }) {
  if (!id) return <><Banner title="Blog" img="/viva/act-paint.webp" pos="50% 25%"><p>Guides and stories for students, parents and schools.</p></Banner><div className="wrap page"><ul className="cards">{POSTS.map((p) => <PostCard key={p.id} p={p} />)}</ul></div></>;
  const p = POSTS.find((x) => x.id === id);
  if (!p) return <NotFound what="post" />;
  return (
    <><Banner title={p.title} img={p.img} pos={p.pos}><p>{day(p.date)}</p></Banner>
      <div className="wrap page"><Link to="/blog" className="crumb">All posts</Link>
        <article className="prose article"><p className="lead">{p.intro}</p>
          {p.body.map((b, i) => (typeof b === 'string' ? <p key={i}>{b}</p> : b.h ? <h2 key={i}>{b.h}</h2> : <ul key={i}>{b.l.map((x) => <li key={x}>{x}</li>)}</ul>))}
          <Link to={p.to[1]} className="btn go">{p.to[0]}</Link></article>
        <section className="sec"><h2>More from the blog</h2><ul className="cards">{POSTS.filter((x) => x !== p).map((x) => <PostCard key={x.id} p={x} as="h3" />)}</ul></section></div></>
  );
}
