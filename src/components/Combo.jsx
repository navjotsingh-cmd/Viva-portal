import { useId, useRef, useState } from 'react';

/** Search & select box. options: [{ id, label, sub?, group?, find? }]. `last` is an extra choice that is always offered at the end. */
export default function Combo({ id, value, options, onPick, placeholder, last, none, invalid }) {
  const picked = options.find((o) => o.id === value) || (last && value === last.id ? last : null);
  const [text, setText] = useState(null); // null: show the selected option
  const [open, setOpen] = useState(false), [hl, setHl] = useState(-1);
  const list = useRef(null), lid = useId();
  const q = (text || '').trim().toLowerCase();
  const found = options.filter((o) => !q || `${o.label} ${o.sub || ''} ${o.find || ''}`.toLowerCase().includes(q));
  const all = last ? [...found, last] : found;
  const show = () => { setOpen(true); setHl(-1); };
  const choose = (o) => { setText(null); setOpen(false); onPick(o.id); };
  const key = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return show();
      if (!all.length) return;
      const n = (hl + (e.key === 'ArrowDown' ? 1 : hl < 0 ? 0 : -1) + all.length) % all.length;
      setHl(n); list.current?.querySelector(`[data-n="${n}"]`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') { if (open) { e.preventDefault(); if (all[hl]) choose(all[hl]); } } else if (e.key === 'Escape') setOpen(false);
  };
  return (
    <div className={'combo' + (open ? ' open' : '') + (invalid ? ' bad' : '')}>
      <input id={id} role="combobox" aria-expanded={open} aria-controls={lid} aria-autocomplete="list" aria-invalid={!!invalid} aria-activedescendant={open && hl >= 0 ? `${lid}-${hl}` : undefined} autoComplete="off" placeholder={placeholder}
        value={text ?? picked?.label ?? ''} onFocus={(e) => { show(); e.target.select(); }} onClick={() => !open && show()} onChange={(e) => { setText(e.target.value); show(); }} onKeyDown={key} onBlur={() => { setOpen(false); setText(null); }} />
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      {open && <ul id={lid} role="listbox" ref={list} onMouseDown={(e) => e.preventDefault()}>
        {!found.length && <li className="none" role="presentation">{none}</li>}
        {all.map((o, n) => [
          o.group && o.group !== all[n - 1]?.group && <li key={'g' + n} className="grp" role="presentation">{o.group}</li>,
          <li key={o.id} id={`${lid}-${n}`} data-n={n} role="option" aria-selected={o.id === value} className={(n === hl ? 'hl' : '') + (o === last ? ' last' : '')} onClick={() => choose(o)}><b>{o.label}</b>{o.sub && <small>{o.sub}</small>}</li>])}
      </ul>}
    </div>
  );
}
