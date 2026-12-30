import { useEffect, useRef, useState } from 'react';
import { EVENT_SETS, SWIM_EVENT, T_SHIRT_SIZES, catLabel } from '../data/config.js';
import { Dialog } from '../components/Auth.jsx';
import { bornAfter, bornBefore, dobISO, inr, isoToDMY, maskDob, rowFilled, rowVals, withEnr, ymd } from '../utils/helpers.js';
import { rowFee } from '../utils/registration.js';
import { downloadTemplate, readCsv } from './csv.js';

/** A set of choices shown as tappable tiles. */
export function Tiles({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="f tiles"><legend>{legend}</legend>
      <div>{options.map(([v, l, sub]) => <label key={v} className={value === v ? 'on' : ''}><input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} /><b>{l}</b>{sub && <small>{sub}</small>}</label>)}</div>
    </fieldset>
  );
}

/** What a participant is entered for, in a few words. */
export const specialText = (row, relay) => (relay ? row.stroke : [row.events?.map((e) => SWIM_EVENT[e].short).join(', '), row.weight && row.weight + ' kg', row.cat, row.fide && 'FIDE ' + row.fide, row.evcat].filter(Boolean).join(', '));

/** Date of birth: type DD/MM/YYYY or use the calendar. */
export function Dob({ id, label, value, onChange, min, max, bad }) {
  const pick = useRef(null);
  const open = () => { try { pick.current.showPicker(); } catch { pick.current.focus(); } };
  return (
    <span className="dob"><input id={id} className={bad ? 'bad' : undefined} placeholder="DD/MM/YYYY" inputMode="numeric" maxLength={10} aria-label={label} aria-invalid={!!bad} value={value} onChange={(e) => onChange(e.nativeEvent.inputType?.startsWith('delete') ? e.target.value : maskDob(e.target.value))} />
      <button type="button" aria-label={'Open calendar: ' + label} onClick={open}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="3.500" y="5" width="17" height="15" rx="2" /><path d="M3.500 10h17M8 3v4M16 3v4" /></svg></button>
      <input ref={pick} type="date" tabIndex={-1} aria-hidden="true" min={min || undefined} max={max} value={dobISO(value)} onChange={(e) => e.target.value && onChange(isoToDMY(e.target.value))} /></span>
  );
}

/** Events for one player: a button with the choices made, opening a list of tick boxes. */
function Events({ id, label, set, value, onChange, bad }) {
  const [pos, setPos] = useState(null);
  const box = useRef(null), btn = useRef(null);
  const place = () => { const r = btn.current.getBoundingClientRect(), up = window.innerHeight - r.bottom < 380 && r.top > 380; return { left: Math.max(8, Math.min(r.left, document.documentElement.clientWidth - 258)), ...(up ? { bottom: window.innerHeight - r.top + 4 } : { top: r.bottom + 4 }) }; };
  useEffect(() => {
    if (!pos) return;
    const follow = (e) => { if (!(e.target instanceof Element && box.current?.contains(e.target))) setPos(place()); };
    const away = (e) => { if (!box.current?.contains(e.target)) setPos(null); };
    const esc = (e) => { if (e.key === 'Escape') { setPos(null); btn.current?.focus(); } };
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', esc); window.addEventListener('scroll', follow, true); window.addEventListener('resize', follow);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); window.removeEventListener('scroll', follow, true); window.removeEventListener('resize', follow); };
  }, [!pos]);
  const toggle = () => setPos(pos ? null : place());
  const all = EVENT_SETS[set].flatMap((g) => g.items.map((i) => i.id));
  return (
    <span className="multi" ref={box}>
      <button type="button" id={id} ref={btn} className={bad ? 'bad' : undefined} aria-expanded={!!pos} aria-label={`${label}${value.length ? `, ${value.length} selected` : ''}`} onClick={toggle}>{value.length ? SWIM_EVENT[value[0]].short + (value.length > 1 ? ` +${value.length - 1}` : '') : 'Select events'}</button>
      {pos && <span className="multi-list" role="group" aria-label={label} style={pos}>{EVENT_SETS[set].map((g) => <span key={g.stroke}><b>{g.stroke}</b>{g.items.map((it) => <label key={it.id}><input type="checkbox" checked={value.includes(it.id)} onChange={() => onChange(all.filter((x) => (x === it.id ? !value.includes(x) : value.includes(x))))} /> {it.dist}<small>{inr(it.fee)}</small></label>)}</span>)}</span>}
    </span>
  );
}

/** The player table: Sr. No., G.R. / ENR / Roll No., name, date of birth, gender, the activity's own columns, add-on. On phones each row is a card. */
export function Players({ a, v, rows, bad, pre, word = 'Player', need, vibgyor, relay, onRow, onRemove }) {
  const now = ymd(new Date()), lo = bornAfter(a, v), hi = bornBefore(a, v), max = hi && hi < now ? hi : now;
  const fixed = v.g === 'm' ? 'Male' : v.g === 'f' ? 'Female' : '', priced = v.cats || v.fide || v.eventSet;
  const req = <i>*</i>;
  const head = ['Sr. No.', <>G.R. / ENR / Roll No.{req}</>, <>Full Name{req}</>, <>Date of Birth{req}</>, <>Gender{req}</>, ...(v.wsel ? [<>Weight (kg){req}</>] : []), ...(v.cats ? [<>Category{req}</>] : []), ...(v.fide ? [<>FIDE Ranking{req}</>] : []), ...(v.eventSet ? [<>Events{req}</>] : []), ...(relay ? [<>Event category{req}</>] : v.evcats ? [<>Event category{req}</>] : []), ...(priced && !relay ? ['Fee'] : []), <>Add-on<small>T-shirt size (optional)</small></>];
  return (
    <div className="ptable"><table><thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}{onRemove && <th><span className="vh">Remove</span></th>}</tr></thead>
      <tbody>{rows.map((row, i) => {
        const who = `${word} ${i + 1}`, id = (k) => `${pre}-${i}-${k}`, b = (k) => !!bad[`${i}:${k}`];
        const p = (k, label, extra) => ({ id: id(k), 'aria-label': `${who} ${label}`, 'aria-invalid': b(k), className: b(k) ? 'bad' : undefined, value: row[k] || '', onChange: (e) => onRow(i, { [k]: extra ? extra(e.target.value) : e.target.value }, [k]) });
        const pick = (k, label, list, name = (x) => x) => <select {...p(k, label)}><option value="">Select</option>{list.map((x) => <option key={x} value={x}>{name(x)}</option>)}</select>;
        const wrong = row.hh && fixed && row.hh.gender !== fixed;
        return (
          <tr key={i} className={i < need ? 'need' : undefined}>
            <td className="sr"><span>{word} </span>{i + 1}</td>
            <td data-l="G.R. / ENR / Roll No.*"><input {...p('gr', 'G.R., ENR or roll number')} placeholder={vibgyor ? 'ENR No.' : 'G.R. / ENR / Roll No.'} autoComplete="off" onChange={(e) => { const n = withEnr(row, e.target.value, vibgyor); onRow(i, n, n.hh ? ['gr', 'name', 'dob', 'gender'] : ['gr']); }} />{row.hh && <small className={wrong ? 'err' : 'ok'}>{wrong ? `School record says ${row.hh.gender}` : 'Found in the school record'}</small>}</td>
            <td data-l="Full Name*"><input {...p('name', 'full name')} placeholder="Full name" autoComplete="off" /></td>
            <td data-l="Date of Birth*"><Dob id={id('dob')} label={`${who} date of birth`} value={row.dob} bad={b('dob')} min={lo} max={max} onChange={(dob) => onRow(i, { dob }, ['dob'])} /></td>
            <td data-l="Gender*">{fixed ? <input value={fixed} readOnly aria-label={`${who} gender, set by the variant`} /> : pick('gender', 'gender', relay ? ['Male', 'Female'] : ['Male', 'Female', 'Other'])}</td>
            {v.wsel && <td data-l="Weight (kg)*">{pick('weight', 'weight', v.wsel, (x) => x + ' kg')}</td>}
            {v.cats && <td data-l="Category*">{pick('cat', 'category', v.cats, catLabel)}</td>}
            {v.fide && <td data-l="FIDE Ranking*"><input {...p('fide', 'FIDE ranking', (x) => x.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="e.g. 1450" /></td>}
            {v.eventSet && <td data-l="Events*"><Events id={id('event')} label={`${who} events`} set={v.eventSet} value={row.events} bad={b('event')} onChange={(events) => onRow(i, { events, evTypes: EVENT_SETS[v.eventSet].filter((g) => g.items.some((x) => events.includes(x.id))).map((g) => g.stroke) }, ['event'])} /></td>}
            {relay ? <td data-l="Event category*"><input id={id('stroke')} value={row.stroke} readOnly aria-label={`${who} event category, set by the relay`} /></td> : v.evcats && <td data-l="Event category*">{pick('evcat', 'event category', v.evcats)}</td>}
            {priced && !relay && <td data-l="Fee" className="num">{v.eventSet ? (row.events.length ? inr(rowFee(row)) : '–') : rowFilled(rowVals(v, row)) ? inr(v.fee) : '–'}</td>}
            <td data-l="T-shirt size (optional)"><select {...p('tshirt', 'T-shirt size, optional')}><option value="">Size</option>{T_SHIRT_SIZES.map((x) => <option key={x}>{x}</option>)}</select></td>
            {onRemove && <td className="rm">{i > 0 && <button type="button" aria-label={`Remove ${who.toLowerCase()}`} onClick={() => onRemove(i)}>×</button>}</td>}
          </tr>);
      })}</tbody></table></div>
  );
}

/** Bulk upload: download the template, fill it in, upload it. */
export function Bulk({ a, v, max, name, onRows, onClose }) {
  const [err, setErr] = useState('');
  const take = async (file) => { if (!file) return; const r = await readCsv(file, a, v); if (r.error) return setErr(r.error); onRows(r.rows, r.msg); onClose(); };
  return (
    <Dialog title="Bulk upload players" onClose={onClose}>
      <p>{name}, {max ? `up to ${max} players` : 'any number of players'}. Uploading replaces the rows already entered.</p>
      <ol className="steps"><li><b>Download the template</b><p>Fill in one row per player. Write dates of birth as DD/MM/YYYY.</p><button type="button" className="btn line small" onClick={() => downloadTemplate(a, v)}>Download template</button></li>
        <li><b>Upload your file</b><p>Already have the file? Upload it directly.</p><label className="btn go small up">Choose CSV file<input type="file" accept=".csv,text/csv" onChange={(e) => { const f = e.target.files[0]; e.target.value = ''; take(f); }} /></label></li></ol>
      {err && <p className="err" role="alert">{err}</p>}
    </Dialog>
  );
}
