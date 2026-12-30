import { useEffect, useMemo, useRef, useState } from 'react';
import { MDM, RELAYS, SCHOOLS, SWIM_EVENT } from '../data/config.js';
import { checkPlayer, refreshRegistrations, saveRegistration, schoolKeyOf } from '../data/eligibility.js';
import { FLOWS, PROGRAMME, afterOffer, allowsDuo, duoVariant, offerFor, offerText, seatsFor } from '../data/viva.js';
import { ROLES, SINGLE_ENTRY_ROLES } from '../auth/roles.js';
import { Link, go, useStore } from '../store.jsx';
import { Field } from '../components/Auth.jsx';
import { Birds, Seats, catName, dates, venueName } from '../pages/Activity.jsx';
import { feeText } from '../components/Card.jsx';
import { Pass } from '../pages/Bookings.jsx';
import { ageOn, bornBefore, canUserRegister, digitsOnly, dobISO, emptyRow, inr, isVibgyorSchool, rolesText, rowErrors, rowFilled, rowVals, rules, ymd } from '../utils/helpers.js';
import { categoriesOf, emptyVariantState, initReg, regTotal, regView, relayEntriesOf, validateCoach, validateRelayTeam, validateSchool, validateVariant } from '../utils/registration.js';
import { Person, Roster, Special, Tiles, specialText } from './parts.jsx';
import { downloadTemplate, readCsv } from './csv.js';

const WHO_LABEL = { coach: 'Coach', teacher: 'Teacher', parent: 'Parent', student: 'Parent', individual: 'Participant', schoolAdmin: 'School admin' };
const RELATIONS = ['Mother', 'Father', 'Guardian'];

export default function Register({ a, params }) {
  const { user, openAuth } = useStore();
  if (!user) return <div className="wrap page empty"><h1>{a.title}</h1><p>Log in to register.</p><button type="button" className="btn go" onClick={() => openAuth()}>Login</button></div>;
  if (!canUserRegister(a, user)) return <div className="wrap page empty"><h1>{a.title}</h1><p>You are signed in as {ROLES[user.role].label}. Registration for this activity is open to {rolesText(a).replaceAll(' / ', ', ')} accounts.</p><button type="button" className="btn go" onClick={() => openAuth()}>Switch account</button></div>;
  return <Flow key={user.phone} a={a} user={user} params={params} />;
}

function Flow({ a, user, params }) {
  const { regs } = useStore();
  const s = MDM[a.sport], flow = FLOWS[a.kind], relay = s.swim === 'relay', p = PROGRAMME[a.programme];
  const single = !!s.individual && SINGLE_ENTRY_ROLES.includes(user.role);
  const canDuo = user.role === 'parent' && allowsDuo(a);
  const scenes = flow.scenes.filter((x) => x !== 'choose' || single);
  const venueOf = (id) => a.venues.find((v) => v.id === id);
  const me = { name: [user.firstName, user.lastName].filter(Boolean).join(' '), email: user.email, phone: user.phone };

  const [venueId, setVenueId] = useState(() => (venueOf(params.get('venue')) || (a.venues.length === 1 ? a.venues[0] : null))?.id || '');
  const [reg, setReg] = useState(() => {
    const v = venueOf(params.get('venue')) || a.venues[0], cat = params.get('cat');
    const ok = params.get('venue') && v.variantIds.includes(cat) && !seatsFor(a, v, a.variants.find((x) => x.id === cat), regs).soldOut;
    return { ...initReg(a, v, ok ? [cat] : [], null, relay ? {} : null), coach: me };
  });
  const [sameSpoc, setSameSpoc] = useState(true);
  const [audience, setAudience] = useState('');
  const [duo, setDuo] = useState(false);
  const [adult, setAdult] = useState({ relation: '', dob: '', gender: '', tshirt: '' });
  const [at, setAt] = useState(0);
  const [errs, setErrs] = useState({});   // scene fields: { key: message }
  const [rowErrs, setRowErrs] = useState({}); // { groupId: { "row:field": message } }
  const [list, setList] = useState([]);   // messages shown above the buttons
  const [sel, setSel] = useState({});
  const [done, setDone] = useState(null);
  const head = useRef(null), first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } head.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); }, [at, done]);

  const venue = venueOf(venueId), offer = venue ? offerFor(venue) : null, vibgyor = isVibgyorSchool(reg.schoolPick);
  const picked = categoriesOf(reg);
  const groups = relay
    ? relayEntriesOf(reg).map((e) => ({ id: e.key, v: e.v, relay: e.relay, rows: reg.relayTeams[e.key].swimmers, title: `${e.relay.label}, ${catName(a, e.v)}`, entry: e }))
    : picked.map((v) => ({ id: v.id, v, rows: (reg.vs[v.id] || emptyVariantState(a)).rows, title: catName(a, v) }));
  const filled = (g) => g.rows.filter((r) => rowFilled(g.relay ? { ...rowVals(g.v, r) } : rowVals(g.v, r)));
  const seatNeed = Object.fromEntries(picked.map((v) => [v.id, relay ? (reg.events[v.id] || []).length : s.individual ? Math.max(1, filled(groups.find((g) => g.id === v.id)).length) + (duo ? 1 : 0) : 1]));
  const fullFee = regTotal(reg) + (duo && picked[0] && filled(groups[0]).length ? picked[0].fee : 0);
  const fee = afterOffer(fullFee, offer);

  const clear = () => { setList([]); setErrs({}); };
  const setRows = (gid, fn) => setReg((r) => (relay
    ? { ...r, relayTeams: { ...r.relayTeams, [gid]: { ...r.relayTeams[gid], swimmers: fn(r.relayTeams[gid].swimmers) } } }
    : { ...r, vs: { ...r.vs, [gid]: { ...(r.vs[gid] || emptyVariantState(a)), rows: fn((r.vs[gid] || emptyVariantState(a)).rows) } } }));
  const setRow = (g, i, patch, ...more) => {
    setRows(g.id, (rows) => rows.map((x, n) => (n === i ? { ...x, ...patch } : x)));
    const keys = [...Object.keys(patch).length > 4 ? [] : Object.keys(patch), ...more];
    setRowErrs((e) => { const n = { ...e[g.id] }; keys.forEach((k) => delete n[`${i}:${k}`]); return { ...e, [g.id]: n }; });
    setList([]);
  };
  const removeRow = (g, i) => { setRows(g.id, (rows) => rows.filter((_, n) => n !== i)); setRowErrs((e) => ({ ...e, [g.id]: {} })); };

  /** Field messages for one participant: the form rules first, then eligibility. */
  const issues = (g, i) => {
    const o = rowVals(g.v, g.rows[i]);
    const e = rowErrors(a, g.v, o);
    if (g.relay && !g.rows[i].stroke) e.push(['stroke', 'choose a stroke']);
    if (!e.length) e.push(...checkPlayer(o, { ev: a, venue: reg.venue, v: g.v, school: schoolKeyOf(reg), vibgyor }));
    return Object.fromEntries(e.map(([k, m]) => [`${i}:${k}`, m[0].toUpperCase() + m.slice(1) + '.']));
  };
  const check = (g, i) => {
    const bad = issues(g, i);
    setRowErrs((e) => ({ ...e, [g.id]: { ...Object.fromEntries(Object.entries(e[g.id] || {}).filter(([k]) => !k.startsWith(i + ':'))), ...bad } }));
    return !Object.keys(bad).length;
  };

  const setWhere = (vid, ids, picks = relay ? reg.events : null) => {
    const v = venueOf(vid), keep = ids.filter((id) => v.variantIds.includes(id));
    setVenueId(vid); clear();
    setReg((r) => initReg(a, v, keep, r, relay ? Object.fromEntries(keep.map((id) => [id, picks[id] || []])) : null));
  };

  /* ---- scene checks: each returns { msgs, errs? } ---- */
  const withSpoc = () => (sameSpoc ? { ...reg, school: { ...reg.school, spoc: reg.coach.name, spocEmail: reg.coach.email, spocPhone: reg.coach.phone } } : reg);
  const tests = {
    where: () => {
      const m = [];
      if (!venueId) m.push('Choose a venue.');
      else if (!picked.length) m.push(single ? 'Choose a category.' : 'Choose at least one category.');
      else if (!offer) m.push('Registration at this venue has closed. Choose another venue.');
      if (duo && picked.some((v) => !duoVariant(v))) m.push('Parent and child entry is for grade categories. Choose one of those.');
      if (relay) picked.forEach((v) => !(reg.events[v.id] || []).length && m.push(`Choose at least one relay for ${catName(a, v)}.`));
      const now = refreshRegistrations();
      if (venue) picked.forEach((v) => { const seat = seatsFor(a, venue, v, now); if (seat.left < seatNeed[v.id]) m.push(`${catName(a, v)} needs ${seatNeed[v.id]} ${seat.unit}${seatNeed[v.id] > 1 ? 's' : ''}. ${seat.text}.`); });
      return { msgs: m };
    },
    who: () => {
      const r = withSpoc(), e = {};
      if (!audience) e.audience = 'Choose one.';
      const sc = validateSchool(r).invalid, co = validateCoach(r).invalid;
      if (audience && sc.school) e.school = 'Choose a school.';
      if (sc.otherSchool) e.otherSchool = 'Enter the school name.';
      if (sc.address) e.address = 'Enter the full address, at least 10 characters.';
      if (co.name) e.name = 'Enter a full name (letters only).';
      if (co.email) e.email = 'Enter a valid email address.';
      if (co.phone) e.phone = 'Enter a 10-digit mobile number starting with 6 to 9.';
      if (!sameSpoc) { if (sc.spoc) e.spoc = 'Enter a full name (letters only).'; if (sc.spocEmail) e.spocEmail = 'Enter a valid email address.'; if (sc.spocPhone) e.spocPhone = 'Enter a 10-digit mobile number starting with 6 to 9.'; }
      return { errs: e, msgs: Object.keys(e).length ? ['Check the highlighted details.'] : [] };
    },
    choose: () => {
      const g = groups[0]; if (!g) return { msgs: ['Choose a category first.'] };
      const keys = ['event', 'weight', 'cat', 'fide', 'evcat'];
      const bad = Object.fromEntries(rowErrors(a, g.v, rowVals(g.v, g.rows[0])).filter(([k]) => keys.includes(k)).map(([k, m]) => [k, m[0].toUpperCase() + m.slice(1) + '.']));
      return { errs: bad, msgs: Object.values(bad) };
    },
    people: () => {
      const m = [], e = {}, all = {};
      const base = { ...withSpoc() }, view = regView(base);
      groups.forEach((g, k) => {
        const res = relay ? validateRelayTeam(a, g.entry, reg.relayTeams[g.id], k, { venue: reg.venue, school: schoolKeyOf(reg), vibgyor }) : validateVariant(view, k, { sharedDecl: true });
        all[g.id] = Object.assign({}, ...g.rows.map((r, i) => (rowFilled(rowVals(g.v, r)) || (relay && i < 4) || (single && i === 0) ? issues(g, i) : {})));
        if (single) { if (!res.ok) m.push(...(Object.keys(all[g.id]).length ? ['Check the highlighted details.'] : res.state.msgs)); }
        else m.push(...res.state.msgs.map((t) => (groups.length > 1 ? g.title + ': ' : '') + t.replace(/^(Row|Swimmer)/, flow.person[0].toUpperCase() + flow.person.slice(1))));
      });
      if (duo) {
        if (!adult.relation) e.relation = 'Choose one.';
        const iso = dobISO(adult.dob);
        if (!iso) e.adob = 'Enter your date of birth.'; else if (ageOn(iso, a.start) < 18) e.adob = 'The parent must be 18 or over.';
        if (!adult.gender) e.agender = 'Choose one.';
        if (Object.keys(e).length && !m.length) m.push('Check the highlighted details.');
      }
      setRowErrs(all);
      return { errs: e, msgs: [...new Set(m)] };
    },
    review: () => ({ msgs: reg.sharedDeclared ? [] : ['Accept the declaration to register.'] }),
  };
  const run = (key) => { const r = tests[key](); setErrs(r.errs || {}); setList(r.msgs); return !r.msgs.length; };
  const focusBad = () => setTimeout(() => document.querySelector('.book .bad input, .book .bad button, .problems')?.focus(), 30);
  const goTo = (i) => { clear(); setAt(i); };
  const next = () => { if (run(scenes[at])) goTo(at + 1); else focusBad(); };

  const categories = relay ? groups.map((g) => g.title) : picked.map((v) => catName(a, v));
  const people = [
    ...(duo && reg.coach.name ? [{ name: reg.coach.name, detail: adult.relation || 'Parent' }] : []),
    ...groups.flatMap((g) => g.rows.filter((r) => r.name.trim()).map((r) => ({ name: r.name.trim(), detail: specialText(r, g.relay) }))),
  ];
  const schoolName = reg.schoolPick === 'other' ? reg.school.otherSchool.trim() : reg.schoolPick ? `${reg.schoolPick.name}, ${reg.schoolPick.place}` : '';
  const draft = { eventId: a.id, when: venue ? dates(venue) + (venue.time ? `, ${venue.time}` : '') : '', venueName: venue ? venueName(venue) : '', categories, schoolName, people };

  const submit = () => {
    for (const key of [...scenes.filter((x) => x !== 'review'), 'review']) {
      if (!run(key)) { if (key !== 'review') setAt(scenes.indexOf(key)); focusBad(); return; }
    }
    const taken = new Set(refreshRegistrations().map((r) => r.id));
    let ref; do { ref = 'VIVA' + String(Math.floor(Math.random() * 1e6)).padStart(6, '0'); } while (taken.has(ref));
    const r = withSpoc();
    const out = (g) => filled(g).map((row) => {
      const o = rowVals(g.v, row);
      return {
        fullName: o.name, dob: dobISO(o.dob), gender: g.v.g === 'x' ? o.gender : g.v.g === 'm' ? 'Male' : 'Female', grNo: o.gr.toUpperCase(), addOn: { tshirtSize: o.tshirt || null },
        ...(o.weight ? { weightCategory: o.weight + ' kg' } : {}), ...(o.cat ? { category: o.cat } : {}), ...(o.evcat ? { eventCategory: o.evcat } : {}), ...(o.fide ? { fideRanking: Number(o.fide) } : {}),
        ...(o.event ? { events: o.event.split(',').map((id) => ({ id, name: SWIM_EVENT[id].label, fee: SWIM_EVENT[id].fee })) } : {}), ...(g.relay ? { stroke: row.stroke } : {}),
      };
    });
    const payload = {
      eventId: a.id, venueId: venue.id, school: { name: schoolName, address: r.school.address.trim(), spocName: r.school.spoc.trim(), spocPhone: '+91' + r.school.spocPhone, spocEmail: r.school.spocEmail.trim() },
      ...(relay ? { relayTeams: groups.map((g) => ({ variant: g.v.id, relay: g.relay.id, swimmers: out(g) })) } : { variants: groups.map((g) => ({ variant: g.v.id, players: out(g) })) }),
      total: fee, payment: { ref }, submittedAt: ymd(new Date()),
    };
    const booking = {
      ...draft, owner: user.phone, role: user.role, status: 'confirmed', audience, entry: duo ? 'parent-child' : single ? 'solo' : 'group', seats: seatNeed, fee, fullFee, offer: { id: offer.id, name: offer.name, off: offer.off },
      contact: r.coach, schoolDetails: payload.school, ...(duo ? { adult: { name: r.coach.name, relation: adult.relation, dob: dobISO(adult.dob), gender: adult.gender, tshirt: adult.tshirt || null } } : {}),
    };
    saveRegistration(payload, schoolKeyOf(r), booking);
    setDone({ ...booking, id: ref, bookedOn: payload.submittedAt });
  };

  if (done) return (
    <div className="wrap page done">
      <h1 ref={head} tabIndex={-1}>You’re registered</h1><p className="lead">Your pass is saved in My Bookings.</p>
      <Pass r={done} /><div className="row"><button type="button" className="btn go" onClick={() => go('/my-bookings')}>Go to My Bookings</button><Link to="/events" className="btn line">View more activities</Link></div>
    </div>);

  const scene = scenes[at];
  const TITLE = { where: flow.where, who: canDuo ? 'Who is taking part?' : single ? 'Tell us about you and your school' : 'Your school', choose: flow.choose, people: flow.people, review: 'Check and register' };
  const SHORT = { where: 'Venue', who: 'School', choose: { lanes: 'Races', combat: 'Weight', apparatus: 'Apparatus', chess: 'Ranking' }[a.kind] || 'Category', people: { squad: 'Squad', troupe: 'Troupe', pair: 'Partners', relay: 'Swim order' }[a.kind] || 'Details', review: 'Register' };
  return (
    <div className="wrap reg">
      <aside><Link to={'/events/' + a.id} className="crumb">Back to {a.title}</Link><Pass r={draft} live /></aside>
      <section className="book">
        <ol className="lamps" aria-label="Registration progress">{scenes.map((x, i) => <li key={x} className={i < at ? 'lit' : i === at ? 'now' : ''} aria-current={i === at ? 'step' : undefined}><button type="button" disabled={i >= at} onClick={() => goTo(i)}>{SHORT[x]}</button></li>)}</ol>
        <h1 ref={head} tabIndex={-1}>{TITLE[scene]}</h1>

        {scene === 'where' && <Where {...{ a, venueId, reg, regs, single, duo, relay, setWhere }} />}
        {scene === 'who' && <Who {...{ reg, setReg, errs, setErrs, audience, setAudience, canDuo, duo, setDuo, sameSpoc, setSameSpoc, user, grown: (picked.length ? picked : a.variants).every((v) => adults(a, v)) }} />}
        {scene === 'choose' && groups[0] && <Special a={a} v={groups[0].v} row={groups[0].rows[0]} id="ch" errs={errs} set={(patch) => { setRow(groups[0], 0, patch); setErrs({}); }} />}
        {scene === 'people' && <>
          {duo && <div className="person"><h3>You</h3><p>{reg.coach.name}</p>
            <div className="two"><Tiles legend="You are the child’s" name="rel" value={adult.relation} error={errs.relation} options={RELATIONS.map((x) => [x, x])} onChange={(relation) => setAdult({ ...adult, relation })} />
              <Tiles legend="Gender" name="ag" value={adult.gender} error={errs.agender} options={[['Male', 'Male'], ['Female', 'Female']]} onChange={(gender) => setAdult({ ...adult, gender })} />
              <Field label="Date of birth" id="adob" error={errs.adob}><input id="adob" type="date" max={ymd(new Date())} value={dobISO(adult.dob)} onChange={(e) => setAdult({ ...adult, dob: e.target.value ? e.target.value.split('-').reverse().join('/') : '' })} /></Field>
              <Tiles legend="T-shirt size" name="at" optional value={adult.tshirt} options={['S', 'M', 'L', 'XL', 'XXL'].map((x) => [x, x])} onChange={(tshirt) => setAdult({ ...adult, tshirt })} /></div></div>}
          {groups.map((g) => single
            ? <Person key={g.id} a={a} g={g} i={0} row={g.rows[0]} plain={scenes.includes('choose')} title={adults(a, g.v) ? 'Who is taking part' : user.role === 'parent' ? 'Your child' : ''} vibgyor={vibgyor} set={(patch, ...c) => setRow(g, 0, patch, ...c)} errs={Object.fromEntries(Object.entries(rowErrs[g.id] || {}).map(([k, m]) => [k.split(':')[1], m]))} />
            : <section key={g.id} className="group">
              <h2>{g.title}</h2>
              <p>{s.individual ? `Add everyone entering this category.` : s.min === s.max ? `${s.min} ${flow.person}s are required.` : `${s.min} ${flow.person}${s.min > 1 ? 's are' : ' is'} required, up to ${s.max}.`}</p>
              {!relay && <Bulk a={a} v={g.v} onRows={(rows) => { setRows(g.id, () => rows); setRowErrs((e) => ({ ...e, [g.id]: {} })); setList([]); }} />}
              <Roster a={a} g={g} word={flow.person} min={s.min} canAdd={!!s.individual} vibgyor={vibgyor} errs={rowErrs[g.id] || {}} check={check} setRow={setRow} removeRow={removeRow}
                addRow={() => { setRows(g.id, (rows) => [...rows, emptyRow()]); setSel((x) => ({ ...x, [g.id]: g.rows.length })); }} sel={sel[g.id] || 0} setSel={(n) => setSel((x) => ({ ...x, [g.id]: n }))} />
            </section>)}
        </>}
        {scene === 'review' && <div className="review">
          <dl>{[['Venue', [draft.venueName, draft.when], 'where'], ['Category', categories, 'where'], ['School', [schoolName, reg.school.address], 'who'], [WHO_LABEL[user.role], [reg.coach.name, '+91 ' + reg.coach.phone, reg.coach.email], 'who'], ['Taking part', people.map((x) => x.name + (x.detail ? `, ${x.detail}` : '')), 'people']].map(([t, l, k]) =>
            <div key={t}><dt>{t}</dt><dd>{l.map((x, i) => <span key={i}>{x}</span>)}</dd><button type="button" className="text" aria-label={'Change ' + t.toLowerCase()} onClick={() => goTo(scenes.indexOf(k))}>Change</button></div>)}</dl>
          {venue && <Birds venue={venue} />}
          <p className="fee"><span>Registration fee</span>{offer?.off > 0 && <s>{inr(fullFee)}</s>}<b>{inr(fee)}</b></p>
          <p className="note">{offer ? `${offer.name}: ${offerText(offer).replace(/^./, (c) => c.toLowerCase())}. ` : ''}No payment is taken now.</p>
          <label className="check"><input type="checkbox" checked={reg.sharedDeclared} onChange={(e) => { setReg({ ...reg, sharedDeclared: e.target.checked }); setList([]); }} /> I confirm these details are correct and that everyone taking part meets the eligibility rules.</label>
        </div>}

        {list.length > 0 && <ul className="problems" role="alert" tabIndex={-1}>{list.map((m) => <li key={m}>{m}</li>)}</ul>}
        <div className="row end">{at > 0 && <button type="button" className="btn inkline" onClick={() => goTo(at - 1)}>Back</button>}
          {scene === 'review' ? <button type="button" className="btn ink big" onClick={submit}>Register</button> : <button type="button" className="btn ink big" onClick={next}>Continue</button>}</div>
      </section>
    </div>
  );
}

/** True when a category is only for people of 18 and over. */
const adults = (a, v) => { const last = bornBefore(a, v); return !!last && ageOn(last, a.start) >= 18; };

function Where({ a, venueId, reg, regs, single, duo, relay, setWhere }) {
  const [city, setCity] = useState('');
  const cities = useMemo(() => [...new Set(a.venues.map((v) => v.city.split(',')[0]))], [a]);
  const venue = a.venues.find((v) => v.id === venueId);
  const cats = venue ? a.variants.filter((v) => venue.variantIds.includes(v.id) && (!duo || duoVariant(v))) : [];
  const toggle = (id) => setWhere(venueId, single ? [id] : reg.selected.includes(id) ? reg.selected.filter((x) => x !== id) : [...reg.selected, id]);
  return (
    <>
      {cities.length > 1 && <div className="progs ink" role="group" aria-label="City">{['', ...cities].map((c) => <button key={c} type="button" aria-pressed={city === c} onClick={() => setCity(c)}>{c || 'All cities'}</button>)}</div>}
      <fieldset className="stops"><legend>Venue</legend>{a.venues.filter((v) => !city || v.city.startsWith(city)).map((v) => (
        <label key={v.id} className={v.id === venueId ? 'on' : ''}><input type="radio" name="venue" checked={v.id === venueId} onChange={() => setWhere(v.id, reg.selected)} />
          <span className="cal"><b>{Number(v.start.slice(8))}</b>{new Date(v.start + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short' })}</span><span><b>{venueName(v)}</b><small>{v.city}{v.time ? `, ${v.time}` : ''}</small></span></label>))}</fieldset>
      {venue && <>
        <Birds venue={venue} />
        <fieldset className="bands"><legend>{single ? 'Category' : 'Categories, choose one or more'}</legend>
          {cats.map((v) => { const st = seatsFor(a, venue, v, regs), on = reg.selected.includes(v.id), out = st.left < (duo ? 2 : 1); return (
            <div key={v.id} className={(on ? 'on' : '') + (out ? ' off' : '')}><label><input type={single ? 'radio' : 'checkbox'} name="cat" checked={on} disabled={out} onChange={() => toggle(v.id)} /><b>{catName(a, v)}</b><small>{feeText(a, v)}</small><Seats s={st} /></label>
              {relay && on && <Tiles legend="Relays" name={'r' + v.id} multi value={reg.events[v.id] || []} options={RELAYS.map((r) => [r.id, r.label, inr(r.fee)])} onChange={(l) => setWhere(venueId, reg.selected, { ...reg.events, [v.id]: l })} />}</div>); })}
          {!cats.length && <p>This venue has no grade categories for a parent and child. Choose another venue.</p>}
        </fieldset></>}
    </>
  );
}

function Who({ reg, setReg, errs, setErrs, audience, setAudience, canDuo, duo, setDuo, sameSpoc, setSameSpoc, user, grown }) {
  const drop = (k) => setErrs((e) => { const n = { ...e }; delete n[k]; return n; });
  const school = (k, v) => { setReg((r) => ({ ...r, school: { ...r.school, [k]: v } })); drop(k); };
  const coach = (k, v) => { setReg((r) => ({ ...r, coach: { ...r.coach, [k]: v } })); drop(k); };
  const pick = (id) => { const s = SCHOOLS.find((x) => x.id === id) || (id ? 'other' : null); setReg((r) => ({ ...r, schoolPick: s, school: { ...r.school, school: s === 'other' ? 'Other' : s?.name || '', place: s?.place || '', otherSchool: '' } })); drop('school'); };
  const list = SCHOOLS.filter((x) => (x.group === 'VIBGYOR') === (audience === 'vibgyor'));
  const contact = (pre, vals, set) => <div className="two">{[['name', 'Full name', 'text'], ['phone', 'Mobile number', 'tel'], ['email', 'Email', 'email']].map(([k, l, t]) => { const key = pre(k); return (
    <Field key={k} label={l} id={'w-' + key} error={errs[key]}>{k === 'phone' ? <div className="pre"><span>+91</span><input id={'w-' + key} type="tel" inputMode="numeric" value={vals[key]} onChange={(e) => set(key, digitsOnly(e.target.value, 10))} /></div> : <input id={'w-' + key} type={t} value={vals[key]} onChange={(e) => set(key, e.target.value)} />}</Field>); })}</div>;
  return (
    <>
      {canDuo && <Tiles big legend="Entry" name="duo" value={duo ? 'duo' : 'solo'} onChange={(v) => setDuo(v === 'duo')} options={[['solo', 'My child', 'One child takes part'], ['duo', 'My child and me', 'One parent and one child take part together']]} />}
      <Tiles big legend={user.role === 'parent' && !grown ? 'Your child studies at' : 'You are registering from'} name="aud" value={audience} error={errs.audience} onChange={(v) => { setAudience(v); pick(''); drop('audience'); }} options={[['vibgyor', 'A VIBGYOR school', 'Student details fill in from the ENR number'], ['other', 'Another school', 'Every school and academy is welcome']]} />
      {audience && <div className="two">
        <Field label="School or academy" id="w-school" error={errs.school}><select id="w-school" value={reg.schoolPick === 'other' ? 'other' : reg.schoolPick?.id || ''} onChange={(e) => pick(e.target.value)}><option value="">Choose a school</option>{list.map((x) => <option key={x.id} value={x.id}>{x.name}, {x.place}</option>)}<option value="other">My school is not listed</option></select></Field>
        {reg.schoolPick === 'other' && <Field label="School name" id="w-os" error={errs.otherSchool}><input id="w-os" value={reg.school.otherSchool} onChange={(e) => school('otherSchool', e.target.value)} /></Field>}
        <Field label="School address" id="w-ad" error={errs.address}><input id="w-ad" autoComplete="street-address" value={reg.school.address} onChange={(e) => school('address', e.target.value)} /></Field>
      </div>}
      <h2>{WHO_LABEL[user.role]} details</h2>
      {contact((k) => k, reg.coach, coach)}
      <label className="check"><input type="checkbox" checked={sameSpoc} onChange={(e) => setSameSpoc(e.target.checked)} /> Use these details as the school contact too</label>
      {!sameSpoc && <><h2>School contact</h2>{contact((k) => ({ name: 'spoc', phone: 'spocPhone', email: 'spocEmail' }[k]), reg.school, school)}</>}
    </>
  );
}

function Bulk({ a, v, onRows }) {
  const [msg, setMsg] = useState(null);
  return (
    <details className="bulk"><summary>Fill from a CSV file</summary>
      <div className="row"><button type="button" className="btn inkline small" onClick={() => downloadTemplate(a, v)}>Download template</button>
        <label className="btn inkline small">Upload CSV<input type="file" accept=".csv,text/csv" onChange={async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const r = await readCsv(f, a, v); if (r.rows) onRows(r.rows); setMsg(r); }} /></label></div>
      <p>Uploading replaces the details already entered here.</p>{msg && <p role="status" className={msg.error ? 'err' : ''}>{msg.error || msg.msg}</p>}
    </details>
  );
}
