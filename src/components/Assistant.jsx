import { useEffect, useRef, useState } from 'react';
import { STARTERS, answer } from '../data/assistant.js';
import { Link } from '../store.jsx';

const HELLO = { text: 'Hello, I’m the Viva assistant. I can answer common questions automatically. What would you like to know?', chips: STARTERS };

/** Chat window in the corner of every page except the registration form. */
export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState([HELLO]);
  const [q, setQ] = useState('');
  const box = useRef(null), input = useRef(null), btn = useRef(null);
  useEffect(() => { if (open) input.current?.focus({ preventScroll: true }); }, [open]);
  useEffect(() => { const l = box.current?.lastElementChild; if (l && log.length > 1) box.current.scrollTop = l.previousElementSibling.offsetTop - box.current.offsetTop - 8; }, [log]);
  const close = () => { setOpen(false); btn.current?.focus(); };
  const ask = (t) => { t = t.trim().slice(0, 200); if (!t) return; setLog((l) => [...l, { me: true, text: t }, answer(t)]); setQ(''); };
  const small = () => { if (window.matchMedia('(max-width:600px)').matches) setOpen(false); };
  return (
    <>
      {open && <section className="chat" role="dialog" aria-label="Viva assistant" onKeyDown={(e) => e.key === 'Escape' && close()}>
        <header><b>Viva assistant</b><button type="button" className="close" aria-label="Close chat" onClick={close}>×</button></header>
        <div className="chat-log" ref={box} role="log" aria-live="polite">{log.map((m, i) => m.me ? <p key={i} className="me">{m.text}</p> : (
          <div key={i} className="bot"><p>{m.text}</p>
            {m.acts?.map(({ a, text }) => <Link key={a.id} to={'/events/' + a.id} className={'chat-a c-' + a.programme} onClick={small}><b>{a.title}</b><small>{text}</small></Link>)}
            {m.links && <div className="chat-l">{m.links.map(([l, to]) => (to.startsWith('tel:') ? <a key={l} href={to}>{l}</a> : <Link key={l} to={to} onClick={small}>{l}</Link>))}</div>}
            {m.chips && <div className="chat-c">{m.chips.map((c) => <button key={c} type="button" onClick={() => ask(c)}>{c}</button>)}</div>}</div>))}</div>
        <form onSubmit={(e) => { e.preventDefault(); ask(q); }}><input ref={input} aria-label="Your question" placeholder="Type your question" maxLength="200" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} /><button className="btn go small">Send</button></form>
      </section>}
      <button ref={btn} type="button" className="chat-btn" aria-expanded={open} aria-label={open ? 'Close chat' : 'Chat with the Viva assistant'} onClick={() => (open ? close() : setOpen(true))}>
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4ZM8.500 9.200h7M8.500 12.200h4.500" /></svg><span>Chat</span></button>
    </>
  );
}
