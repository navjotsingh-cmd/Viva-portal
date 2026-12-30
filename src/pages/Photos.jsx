import { useEffect, useRef, useState } from 'react';
import { Banner } from '../components/Motion.jsx';
import { ALBUMS, original, photo } from '../data/gallery.js';
import { Link } from '../store.jsx';

/** A photo at the given width; if the small copy cannot be made, the original is used. */
const Pic = ({ name, w, ...p }) => <img src={photo(name, w)} decoding="async" onError={(e) => { const o = original(name); if (e.currentTarget.src !== o) e.currentTarget.src = o; }} {...p} />;

export default function Photos({ id }) {
  const album = ALBUMS.find((x) => x.id === id);
  const [at, setAt] = useState(-1);
  if (!album) return (
    <><Banner title="Photo Gallery" img="/viva/winners.webp" pos="50% 55%"><p>Photos from the 2026 season. Select an activity to see its photos.</p></Banner>
      <div className="wrap page"><ul className="albums">{ALBUMS.map((x) => <li key={x.id}><Link to={'/photos/' + x.id}><Pic name={x.photos[0]} w={640} alt="" loading="lazy" /><span><b>{x.name}</b><small>{x.photos.length} photos</small></span></Link></li>)}</ul></div></>
  );
  return (
    <div className="wrap page"><Link to="/photos" className="crumb">Photo Gallery</Link>
      <h1>{album.name}</h1>
      <nav className="chips switch" aria-label="Albums">{ALBUMS.map((x) => <Link key={x.id} to={'/photos/' + x.id} className={'chip' + (x === album ? ' on' : '')} aria-current={x === album ? 'page' : undefined}>{x.name}</Link>)}</nav>
      <ul className="shots">{album.photos.map((n, i) => <li key={n}><button type="button" aria-label={`Open ${album.name} photo ${i + 1}`} onClick={() => setAt(i)}><Pic name={n} w={640} alt={`${album.name} at Viva 2026, photo ${i + 1}`} loading="lazy" /></button></li>)}</ul>
      {at >= 0 && <Viewer album={album} at={at} setAt={setAt} />}
    </div>
  );
}

function Viewer({ album, at, setAt }) {
  const box = useRef(null), from = useRef(null), n = album.photos.length;
  const [ready, setReady] = useState(-1);
  const move = (d) => setAt((at + d + n) % n), close = () => setAt(-1);
  useEffect(() => { const d = box.current; d.showModal(); document.documentElement.style.overflow = 'hidden'; return () => { d.close(); document.documentElement.style.overflow = ''; }; }, []);
  useEffect(() => { if (ready === at) new Image().src = photo(album.photos[(at + 1) % n], 1600); }, [ready, at]);
  return (
    <dialog ref={box} className="viewer" aria-label={`${album.name} photos`} onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => e.target === box.current && close()}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); }}
      onTouchStart={(e) => { from.current = e.touches.length === 1 ? e.touches[0].clientX : null; }} onTouchEnd={(e) => { if (from.current == null) return; const d = e.changedTouches[0].clientX - from.current; from.current = null; if (Math.abs(d) > 45) move(d < 0 ? 1 : -1); }}>
      {ready !== at && <span className="v-wait">Loading photo</span>}
      <Pic key={at} onLoad={() => setReady(at)} name={album.photos[at]} w={1600} alt={`${album.name} at Viva 2026, photo ${at + 1}`} />
      <p role="status">{album.name}, {at + 1} of {n}</p>
      <button type="button" className="v-close" aria-label="Close" onClick={close}>×</button>
      <button type="button" className="v-prev" aria-label="Previous photo" onClick={() => move(-1)}>‹</button>
      <button type="button" className="v-next" aria-label="Next photo" onClick={() => move(1)}>›</button>
    </dialog>
  );
}
