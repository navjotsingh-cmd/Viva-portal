import { useState } from 'react';
import { VOICES } from '../data/site.js';
import { Dialog } from './Auth.jsx';
import { Rail } from './Card.jsx';

/** Video testimonials from Viva's own YouTube channel. A video loads only when it is played. */
export default function Voices() {
  const [on, setOn] = useState(null);
  return (
    <section className="voices"><Rail title="Hear it from them">
      {VOICES.map((v) => <li key={v.id} className={'w-' + v.who.toLowerCase()}><button type="button" onClick={() => setOn(v)} aria-label={`Play video: ${v.name}, ${v.about}`}>
        <span className="pic"><img src={`/viva/voice-${v.id}.jpg`} alt="" width="480" height="360" loading="lazy" /><i aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M7 4v16l13-8Z" /></svg></i></span>
        <span className="voice-t"><small>{v.who}</small><b>{v.name}</b><span>{v.about}</span></span></button></li>)}
    </Rail>
      {on && <Dialog wide title={on.name} onClose={() => setOn(null)}><iframe className="player" src={`https://www.youtube-nocookie.com/embed/${on.id}?autoplay=1&rel=0`} title={`${on.name}, ${on.about}`} allow="autoplay; encrypted-media; fullscreen" allowFullScreen /></Dialog>}
    </section>
  );
}
