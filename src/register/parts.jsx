import { useState } from 'react';
import { EVENT_SETS, MDM, STROKES, T_SHIRT_SIZES, catLabel, SWIM_EVENT } from '../data/config.js';
import { Field } from '../components/Auth.jsx';
import { bornAfter, bornBefore, digitsOnly, dobISO, fmt, inr, isoToDMY, withEnr, ymd } from '../utils/helpers.js';

/** A set of choices shown as tappable tiles (radio or checkbox). */
export function Tiles({ legend, name, options, value, onChange, multi, error, optional, big }) {
  const has = (v) => (multi ? value.includes(v) : value === v);
  return (
    <fieldset className={'f tiles' + (error ? ' bad' : '') + (big ? ' big' : '')}>
      <legend>{legend}{optional && <em> (optional)</em>}</legend>
      <div>{options.map(([v, l, sub]) => (
        <label key={v} className={has(v) ? 'on' : ''}>
          <input type={multi ? 'checkbox' : 'radio'} name={name} checked={has(v)} onChange={() => onChange(multi ? (has(v) ? value.filter((x) => x !== v) : [...value, v]) : v)} onClick={() => optional && !multi && has(v) && onChange('')} />
          <b>{l}</b>{sub && <small>{sub}</small>}
        </label>))}</div>
      {error && <small className="err" role="alert">{error}</small>}
    </fieldset>
  );
}

/** What makes this activity's form its own: races, weight range, apparatus, FIDE ranking, role or act, stroke. */
export function Special({ a, v, row, set, errs = {}, id, relay }) {
  if (relay) return <Tiles legend="Stroke" name={id + 'st'} value={row.stroke} error={errs.stroke} options={(relay.id === 'free' ? ['Freestyle'] : STROKES).map((s) => [s, s])} onChange={(stroke) => set({ stroke })} />;
  return (
    <>
      {v.eventSet && EVENT_SETS[v.eventSet].map((g, n) => (
        <Tiles key={g.stroke} legend={g.stroke} name={id + g.stroke} multi value={row.events} error={n === 0 ? errs.event : ''} options={g.items.map((it) => [it.id, it.dist, inr(it.fee)])}
          onChange={(events) => set({ events: EVENT_SETS[v.eventSet].flatMap((x) => x.items.map((i) => i.id)).filter((x) => events.includes(x)), evTypes: [] }, 'event')} />))}
      {v.wsel && <Tiles legend="Weight range in kg" name={id + 'w'} value={row.weight} error={errs.weight} options={v.wsel.map((w) => [w, w])} onChange={(weight) => set({ weight })} />}
      {v.cats && <Tiles legend="Category" name={id + 'c'} value={row.cat} error={errs.cat} options={v.cats.map((c) => [c, catLabel(c).split(' – ')[1], c])} onChange={(cat) => set({ cat })} />}
      {v.fide && <Field label="FIDE ranking" id={id + 'fide'} error={errs.fide} hint="3 or 4 digits, for example 1450"><input id={id + 'fide'} inputMode="numeric" value={row.fide} onChange={(e) => set({ fide: digitsOnly(e.target.value, 4) })} /></Field>}
      {v.evcats && <Tiles legend={MDM[a.sport].individual ? 'Category' : 'Role in the team'} name={id + 'ev'} value={row.evcat} error={errs.evcat} options={v.evcats.map((c) => [c, c])} onChange={(evcat) => set({ evcat })} />}
    </>
  );
}
export const specialText = (row, relay) => (relay ? row.stroke : [row.events?.map((e) => SWIM_EVENT[e].short).join(', '), row.weight && row.weight + ' kg', row.cat, row.fide && 'FIDE ' + row.fide, row.evcat].filter(Boolean).join(', '));

/** The details every activity asks of a participant, with the activity's own fields in between. */
export function Person({ a, g, i, row, set, errs = {}, vibgyor, plain, title }) {
  const { v, relay } = g, id = `p-${g.id}-${i}-`;
  const now = ymd(new Date()), lo = bornAfter(a, v), hi = bornBefore(a, v);
  const fixed = v.g === 'm' ? 'Male' : v.g === 'f' ? 'Female' : null;
  const hint = lo && hi ? `Born between ${fmt(lo)} and ${fmt(hi)}` : lo ? `Born on or after ${fmt(lo)}` : hi ? `Born on or before ${fmt(hi)}` : '';
  return (
    <div className="person">
      {title && <h3>{title}</h3>}
      <div className="two">
        <Field label={vibgyor ? 'ENR number' : 'G.R., ENR or roll number'} id={id + 'gr'} error={errs.gr} hint={row.hh ? 'Found in the school record' : vibgyor ? 'Fills in the name, date of birth and gender' : ''}><input id={id + 'gr'} value={row.gr} autoComplete="off" onChange={(e) => { const n = withEnr(row, e.target.value, vibgyor); set(n, ...(n.hh ? ['name', 'dob', 'gender'] : []), 'gr'); }} /></Field>
        <Field label="Full name" id={id + 'name'} error={errs.name}><input id={id + 'name'} value={row.name} autoComplete="off" onChange={(e) => set({ name: e.target.value })} /></Field>
        <Field label="Date of birth" id={id + 'dob'} error={errs.dob} hint={hint}><input id={id + 'dob'} type="date" max={now} value={dobISO(row.dob)} onChange={(e) => set({ dob: e.target.value ? isoToDMY(e.target.value) : '' })} /></Field>
        {fixed ? <div className="f"><label>Gender</label><p className="fixed">{fixed}</p></div>
          : <Tiles legend="Gender" name={id + 'g'} value={row.gender} error={errs.gender} options={[['Male', 'Male'], ['Female', 'Female']]} onChange={(gender) => set({ gender })} />}
      </div>
      {!plain && <Special a={a} v={v} row={row} set={set} errs={errs} id={id} relay={relay} />}
      <Tiles legend="T-shirt size" name={id + 't'} optional value={row.tshirt} options={T_SHIRT_SIZES.map((s) => [s, s])} onChange={(tshirt) => set({ tshirt })} />
    </div>
  );
}

/** Roster board: numbered places to fill, one editor below. */
export function Roster({ a, g, word, min, canAdd, errs, setRow, addRow, removeRow, check, vibgyor, sel, setSel }) {
  const i = Math.min(sel, g.rows.length - 1), row = g.rows[i];
  const [said, setSaid] = useState('');
  const save = () => {
    if (!check(g, i)) { setSaid(''); return; }
    setSaid(`${row.name} saved.`);
    const next = g.rows.findIndex((r, n) => n > i && !r.name.trim());
    if (next >= 0) setSel(next);
  };
  return (
    <>
      <ol className="board">{g.rows.map((r, n) => (
        <li key={n}><button type="button" className={(n === i ? 'sel ' : '') + (r.name.trim() ? 'full ' : '') + (n < min ? 'need ' : '') + (Object.keys(errs).some((k) => k.startsWith(n + ':')) ? 'bad' : '')} aria-pressed={n === i} onClick={() => setSel(n)}>
          <i>{n + 1}</i><b>{r.name.trim() || `Add ${word}`}</b><small>{specialText(r, g.relay) || (n < min ? 'Required' : 'Optional')}</small></button></li>))}
        {canAdd && <li><button type="button" className="plus" onClick={addRow}>Add another {word}</button></li>}
      </ol>
      <div className="editor">
        <Person key={g.id + i} a={a} g={g} i={i} row={row} vibgyor={vibgyor} title={`${word[0].toUpperCase() + word.slice(1)} ${i + 1}`} set={(p, ...c) => { setSaid(''); setRow(g, i, p, ...c); }} errs={Object.fromEntries(Object.entries(errs).filter(([k]) => k.startsWith(i + ':')).map(([k, m]) => [k.split(':')[1], m]))} />
        <div className="row"><button type="button" className="btn ink" onClick={save}>Save {word}</button>{canAdd && g.rows.length > 1 && <button type="button" className="text" onClick={() => removeRow(g, i)}>Remove</button>}<span role="status">{said}</span></div>
      </div>
    </>
  );
}
