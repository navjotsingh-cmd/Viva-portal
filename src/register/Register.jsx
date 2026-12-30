import { useEffect, useRef, useState } from 'react';
import { MDM, RELAY, SCHOOLS, SCHOOL_GROUPS, SWIM_EVENT, T_SHIRT_SIZES } from '../data/config.js';
import { refreshRegistrations, saveRegistration, schoolKeyOf } from '../data/eligibility.js';
import { afterOffer, allowsDuo, duoVariant, offerFor, offerText, pictureOf, seatsFor } from '../data/viva.js';
import { BULK_UPLOAD_ROLES, ROLES } from '../auth/roles.js';
import { Link, go, useStore } from '../store.jsx';
import { Field } from '../components/Auth.jsx';
import Combo from '../components/Combo.jsx';
import { catName, choiceQuery, dates, readChoice, venueName } from '../pages/Activity.jsx';
import { Pass } from '../pages/Bookings.jsx';
import { ageOn, bornAfter, bornBefore, canUserRegister, digitsOnly, dobISO, emptyRow, fmt, focusById, inr, isVibgyorSchool, mapsUrl, rolesText, rowFilled, rowVals, singlePlayer, ymd } from '../utils/helpers.js';
import { categoriesOf, emptyVariantState, entryAmount, eventCount, initReg, playerCount, regTotal, regView, relayEntriesOf, stepsFor, validCount, validateCoach, validateRelayTeam, validateSchool, validateVariant } from '../utils/registration.js';
import { Bulk, Dob, Players, Tiles, specialText } from './parts.jsx';

const CONTACT_WORD = { coach: 'Coach', teacher: 'Coach', schoolAdmin: 'Coach', parent: 'Parent', student: 'Parent', individual: 'Participant' };
const FIX = { name: 'Enter the full name (letters only).', email: 'Enter a valid email address.', phone: 'Enter a 10-digit mobile number starting with 6 to 9.' };
const kept = new Map(); // what was typed, so “Change” and back does not lose it

export default function Register({ a, params }) {
  const { user, openAuth } = useStore();
  const pick = readChoice(a, params), ready = !!pick.venue && pick.ids.length > 0;
  useEffect(() => { if (!ready) go('/events/' + a.id, { replace: true }); }, [ready, a.id]);
  if (!ready) return null;
  if (!user) return <div className="wrap page empty"><h1>{a.title}</h1><p>Log in to register.</p><button type="button" className="btn go" onClick={() => openAuth()}>Login</button></div>;
  if (!canUserRegister(a, user)) return <div className="wrap page empty"><h1>{a.title}</h1><p>You are signed in as {ROLES[user.role].label}. Registration for this activity is open to {rolesText(a).replaceAll(' / ', ', ')} accounts.</p><button type="button" className="btn go" onClick={() => openAuth()}>Switch account</button></div>;
  return <Wizard key={user.phone + params} a={a} user={user} pick={pick} />;
}

function Wizard({ a, user, pick }) {
  const { venue } = pick, { regs } = useStore();
  const s = MDM[a.sport], relay = s.swim === 'relay', lots = !!a.variants[0].eventSet, single = singlePlayer(a, user);
  const who = CONTACT_WORD[user.role], slot = user.phone + '|' + a.id;
  const [reg, setReg] = useState(() => {
    const old = kept.get(slot), r = initReg(a, venue, pick.ids, old, relay ? pick.relays : null);
    const me = { name: [user.firstName, user.lastName].filter(Boolean).join(' '), email: user.email || '', phone: user.phone };
    return { ...r, step: 0, maxStep: 0, ...(old ? {} : { coach: me, school: { ...r.school, spoc: me.name, spocEmail: me.email, spocPhone: me.phone } }) };
  });
  const [duo, setDuo] = useState(false);
  const [adult, setAdult] = useState({ relation: '', dob: '', gender: '', tshirt: '', bad: {} });
  const [shut, setShut] = useState(false), [bulk, setBulk] = useState(null), [stop, setStop] = useState([]), [done, setDone] = useState(null);
  const head = useRef(null), panel = useRef(null), first = useRef(true);
  useEffect(() => { if (!done) kept.set(slot, reg); }, [reg, done]);
  useEffect(() => { if (first.current) { first.current = false; return; } head.current?.focus({ preventScroll: true }); const at = panel.current; if (done || !at) window.scrollTo(0, 0); else at.scrollIntoView({ block: 'start', behavior: 'instant' }); }, [reg.step, done]);

  const steps = stepsFor(a), step = reg.step, cur = steps[step].key;
  const view = regView(reg), cats = categoriesOf(reg), teams = relay ? relayEntriesOf(reg) : [];
  const vibgyor = isVibgyorSchool(reg.schoolPick), offer = offerFor(venue);
  const canDuo = user.role === 'parent' && allowsDuo(a) && cats.length === 1 && duoVariant(cats[0]), pair = canDuo && duo;
  const filled = (v, rows) => rows.filter((r) => rowFilled(rowVals(v, r)));
  const forms = relay ? teams.map((t) => ({ id: t.key, v: t.v, relay: t.relay, st: reg.relayTeams[t.key], rows: reg.relayTeams[t.key].swimmers, name: `${t.relay.label}, ${catName(a, t.v)}` }))
    : cats.map((v, k) => ({ id: v.id, v, st: view.vs[k], rows: view.vs[k].rows, name: catName(a, v) }));
  const full = regTotal(reg) + (pair && filled(cats[0], forms[0].rows).length ? cats[0].fee : 0), fee = afterOffer(full, offer);
  const need = Object.fromEntries(cats.map((v, k) => [v.id, relay ? (reg.events[v.id] || []).length : s.individual ? Math.max(1, playerCount(a, v, view.vs[k])) + (pair ? 1 : 0) : 1]));
  const change = `/events/${a.id}` + choiceQuery(venue, pick.ids, relay ? pick.relays : null);

  const patch = (p) => setReg((r) => ({ ...r, ...p }));
  const goStep = (i) => { setStop([]); setReg((r) => ({ ...r, step: i, maxStep: Math.max(r.maxStep, i) })); };
  /** Change one form (a variant's players, or a relay team). Any edit makes it unfinished again. */
  const edit = (id, fn) => { setStop([]); setReg((r) => (relay ? { ...r, relayTeams: { ...r.relayTeams, [id]: { ...fn(r.relayTeams[id]), done: false } } } : { ...r, vs: { ...r.vs, [id]: { ...fn(r.vs[id] || emptyVariantState(a)), done: false } } })); };
  const rowsKey = relay ? 'swimmers' : 'rows';
  const onRow = (id, i, p, keys) => edit(id, (st) => { const bad = { ...st.bad }; keys.forEach((k) => delete bad[`${i}:${k}`]); return { ...st, bad, [rowsKey]: st[rowsKey].map((x, n) => (n === i ? { ...x, ...p } : x)) }; });
  const show = (id) => setTimeout(() => focusById(id), 60);

  const seatsShort = () => { const now = refreshRegistrations(); return cats.map((v) => { const st = seatsFor(a, venue, v, now); return st.left < need[v.id] ? `${catName(a, v)} needs ${need[v.id]} ${st.unit}${need[v.id] > 1 ? 's' : ''}. ${st.text}.` : ''; }).filter(Boolean); };
  const checkForm = (k) => (relay ? validateRelayTeam(a, teams[k], reg.relayTeams[teams[k].key], k, { venue, school: schoolKeyOf(reg), vibgyor }) : validateVariant(view, k, { sharedDecl: lots }));
  const store = (r, id, st, ok) => (relay ? { ...r, relayTeams: { ...r.relayTeams, [id]: { ...st, done: ok } } } : { ...r, vs: { ...r.vs, [id]: { ...st, done: ok } } });

  const checkSchool = () => { const r = validateSchool(reg); patch({ schoolInvalid: r.invalid }); if (r.firstBad) show(r.firstBad); return !r.firstBad; };
  const checkPlayers = () => {
    const c = validateCoach(reg);
    const e = {};
    if (pair) {
      const iso = dobISO(adult.dob);
      if (!adult.relation) e.relation = 'Select one.';
      if (!iso) e.dob = 'Enter your date of birth as DD/MM/YYYY.'; else if (ageOn(iso, venue.start) < 18) e.dob = 'The parent must be 18 or over.';
      if (!adult.gender) e.gender = 'Select one.';
      setAdult((x) => ({ ...x, bad: e }));
    }
    let bad = c.firstBad || (Object.keys(e).length ? 'ad-' + Object.keys(e)[0] : null), openId = null, next = { ...reg, coachInvalid: c.invalid };
    forms.forEach((f, k) => { const r = checkForm(k); next = store(next, f.id, r.state, r.ok); if (!r.ok && !openId) { openId = f.id; bad = bad || r.firstBad; } });
    const decl = (relay || lots) && !reg.sharedDeclared;
    next.sharedDeclInvalid = decl; if (decl && !bad) bad = 'sharedDecl';
    if (openId) next.open = openId;
    setReg(next);
    if (bad) { show(bad); return false; }
    const m = seatsShort(); setStop(m); return !m.length;
  };
  const save = (k) => {
    const r = checkForm(k);
    const next = r.ok && forms.find((f, i) => i !== k && !f.st.done);
    setReg((x) => ({ ...store(x, forms[k].id, r.state, r.ok), open: r.ok ? next?.id || null : x.open }));
    if (!r.ok) show(r.firstBad); else setTimeout(() => document.getElementById('form-' + (next ? forms.indexOf(next) : k))?.scrollIntoView({ block: 'start' }), 60);
  };
  const next = () => {
    if (cur === 'school') { if (checkSchool()) { patch({ open: (forms.find((f) => !f.st.done) || forms[0]).id }); goStep(1); } } else if (cur === 'players') { if (checkPlayers()) goStep(2); } else submit();
  };

  const schoolName = reg.schoolPick === 'other' ? reg.school.otherSchool.trim() : reg.schoolPick ? `${reg.schoolPick.name}, ${reg.schoolPick.place}` : '';
  const submit = () => {
    if (!offer) return setStop(['Registration for this venue has closed.']);
    if (!checkSchool()) return goStep(0);
    if (!checkPlayers()) return goStep(1); // seats or eligibility changed since the last step
    const taken = new Set(refreshRegistrations().map((r) => r.id));
    let ref; do { ref = 'VIVA' + String(Math.floor(Math.random() * 1e6)).padStart(6, '0'); } while (taken.has(ref));
    const players = (f) => filled(f.v, f.rows).map((row) => {
      const o = rowVals(f.v, row);
      return {
        fullName: o.name, dob: dobISO(o.dob), gender: f.v.g === 'x' ? o.gender : f.v.g === 'm' ? 'Male' : 'Female', grNo: o.gr.toUpperCase(), addOn: { tshirtSize: o.tshirt || null },
        ...(o.weight ? { weightCategory: o.weight + ' kg' } : {}), ...(o.cat ? { category: o.cat } : {}), ...(o.evcat ? { eventCategory: o.evcat } : {}), ...(o.fide ? { fideRanking: Number(o.fide) } : {}),
        ...(o.event ? { events: o.event.split(',').map((id) => ({ id, name: SWIM_EVENT[id].label, fee: SWIM_EVENT[id].fee })) } : {}), ...(relay ? { stroke: row.stroke } : {}),
      };
    });
    const sc = reg.school, contact = { name: reg.coach.name.trim(), email: reg.coach.email.trim(), phone: reg.coach.phone };
    const payload = {
      eventId: a.id, venueId: venue.id, school: { name: schoolName, address: sc.address.trim(), spocName: sc.spoc.trim(), spocPhone: '+91' + sc.spocPhone, spocEmail: sc.spocEmail.trim() },
      ...(relay ? { relayTeams: forms.map((f) => ({ variant: f.v.id, relay: f.relay.id, swimmers: players(f) })) } : { variants: forms.map((f) => ({ variant: f.v.id, players: players(f) })) }),
      total: fee, payment: { ref }, submittedAt: ymd(new Date()),
    };
    const booking = {
      eventId: a.id, when: dates(venue) + (venue.time ? `, ${venue.time}` : ''), venueName: venueName(venue), categories: forms.map((f) => f.name), schoolName,
      people: [...(pair ? [{ name: contact.name, detail: adult.relation }] : []), ...forms.flatMap((f) => filled(f.v, f.rows).map((r) => ({ name: r.name.trim(), detail: specialText(r, f.relay) })))],
      owner: user.phone, role: user.role, status: 'confirmed', audience: vibgyor ? 'vibgyor' : 'other', entry: pair ? 'parent-child' : single ? 'solo' : 'group', seats: need, fee, fullFee: full, offer: { id: offer.id, name: offer.name, off: offer.off },
      contact, schoolDetails: payload.school, ...(pair ? { adult: { name: contact.name, relation: adult.relation, dob: dobISO(adult.dob), gender: adult.gender, tshirt: adult.tshirt || null } } : {}),
    };
    saveRegistration(payload, schoolKeyOf(reg), booking);
    kept.delete(slot);
    setDone({ ...booking, id: ref, bookedOn: payload.submittedAt });
  };

  if (done) return (
    <div className="wrap page done">
      <h1 ref={head} tabIndex={-1}>You’re registered</h1><p className="lead">Your pass is saved in My Bookings.</p>
      <Pass r={done} /><div className="row"><button type="button" className="btn go" onClick={() => go('/my-bookings')}>Go to My Bookings</button><Link to="/events" className="btn line">View more activities</Link></div>
    </div>);

  const setCoach = (k, v) => { setReg((r) => ({ ...r, coach: { ...r.coach, [k]: v }, coachInvalid: { ...r.coachInvalid, [k]: false } })); };
  const setParent = (k, v) => setAdult((x) => ({ ...x, [k]: v, bad: { ...x.bad, [k]: '' } }));
  const finished = forms.filter((f) => f.st.done).length, one = (n, w, m = w + 's') => `${n} ${n === 1 ? w : m}`;
  const parentPick = (k, label, list) => <Field label={label} id={'ad-' + k} optional={k === 'tshirt'} error={adult.bad[k]}><select id={'ad-' + k} value={adult[k]} onChange={(e) => setParent(k, e.target.value)}><option value="">Select</option>{list.map((x) => <option key={x}>{x}</option>)}</select></Field>;

  return (
    <div className="reg">
      <div className="wrap">
        <nav className="trail" aria-label="Breadcrumb"><Link to="/">Home</Link><Link to="/events">Events</Link><Link to={change}>{a.title}</Link><span aria-current="page">Registration</span></nav>

        <section className="panel ev"><h2><button type="button" aria-expanded={!shut} onClick={() => setShut(!shut)}>Event details<Chev /></button></h2>
          {!shut && <div className="ev-in"><img src={pictureOf(a)} alt="" width="720" height="480" />
            <div><h3>{a.title}</h3>
              <dl><div><dt>Event date</dt><dd>{dates(venue)}{venue.time && `, ${venue.time}`}</dd></div><div><dt>Venue</dt><dd>{venueName(venue)}</dd></div><div><dt>Register before</dt><dd>{fmt(venue.regBefore)}</dd></div>
                <div><dt>Address</dt><dd>{venue.address}{!/announced|TBD/i.test(venue.name) && <> <a href={mapsUrl(venue.address)} target="_blank" rel="noreferrer">Get directions</a></>}</dd></div></dl>
              <p className="vchips"><span>Variants:</span>{cats.map((v) => <b key={v.id}>{catName(a, v)}{relay && `, ${(reg.events[v.id] || []).map((r) => RELAY[r].label.replace(/^4×50m | Relay$/g, '')).join(' and ')}`}</b>)}<Link to={change}>Change</Link></p></div></div>}
        </section>

        <section className="panel stepsp" ref={panel}>
          <ol className="stepper" aria-label="Registration steps">{steps.map(({ label }, i) => <li key={label} className={i < step ? 'was' : i === step ? 'now' : ''} aria-current={i === step ? 'step' : undefined}><button type="button" disabled={i > reg.maxStep || i === step} onClick={() => goStep(i)}><i>{i < step ? '✓' : i + 1}</i><span><small>Step {i + 1}</small>{label}</span></button></li>)}</ol>
          <h1 className="vh" ref={head} tabIndex={-1}>{steps[step].label}</h1>

          {cur === 'school' && <form noValidate onSubmit={(e) => { e.preventDefault(); next(); }}><p>Tell us about the school or academy you’re registering for.</p><School reg={reg} setReg={setReg} /><button className="vh" tabIndex={-1} aria-hidden="true">Next</button></form>}

          {cur === 'players' && <>
            <p>{relay ? `Add the ${who.toLowerCase()} once, then the 4 swimmers for each relay team. The event category of each swimmer is set by the relay.` : `Add the ${who.toLowerCase()} once, then the players for each variant you selected. Open a variant to fill it in.`}</p>
            <div className="box"><h2>{who} Details</h2><div className="three">
              {[['name', `${who} Name`, 'text'], ['email', 'Email ID', 'email'], ['phone', 'Contact No.', 'tel']].map(([k, l, t]) => <Field key={k} label={<>{l}<i>*</i></>} id={'coach-' + k} error={reg.coachInvalid[k] && FIX[k]}>{k === 'phone' ? <div className="pre"><span>+91</span><input id="coach-phone" type="tel" inputMode="numeric" value={reg.coach.phone} onChange={(e) => setCoach(k, digitsOnly(e.target.value, 10))} /></div> : <input id={'coach-' + k} type={t} value={reg.coach[k]} onChange={(e) => setCoach(k, e.target.value)} />}</Field>)}</div></div>
            {canDuo && <div className="box"><Tiles legend="Entry" name="duo" value={duo ? 'duo' : 'solo'} onChange={(v) => { setDuo(v === 'duo'); setStop([]); }} options={[['solo', 'My child', 'One child takes part'], ['duo', 'My child and me', 'One parent and one child take part together']]} />
              {pair && <><h2>Parent taking part</h2><div className="four">{parentPick('relation', 'Relation to the child', ['Mother', 'Father', 'Guardian'])}
                <Field label="Date of Birth" id="ad-dob" error={adult.bad.dob}><Dob id="ad-dob" label="Parent date of birth" value={adult.dob} bad={adult.bad.dob} max={ymd(new Date())} onChange={(v) => setParent('dob', v)} /></Field>
                {parentPick('gender', 'Gender', ['Male', 'Female', 'Other'])}{parentPick('tshirt', 'T-shirt size', T_SHIRT_SIZES)}</div></>}</div>}

            {forms.map((f, k) => {
              const { v, st } = f, open = reg.open === f.id, count = relay ? f.rows.filter((r) => r.name.trim()).length : validCount(view, k), min = relay ? 4 : s.min, max = relay ? 4 : single ? 1 : s.max;
              const lo = bornAfter(a, v), hi = bornBefore(a, v), grown = hi && ageOn(hi, a.start) >= 18, amount = relay ? f.relay.fee : entryAmount(a, v, st), n = relay ? 4 : playerCount(a, v, st);
              return (
                <section key={f.id} id={'form-' + k} className={'vform' + (open ? ' open' : '') + (st.done ? ' ok' : '')}>
                  <h2><button type="button" aria-expanded={open} onClick={() => patch({ open: open ? null : f.id })}><i>{st.done ? '✓' : k + 1}</i><span>{f.name}<small>{relay || !s.individual ? inr(amount) : lots ? `${one(n, 'player')}, ${one(eventCount(v, st), 'event')}: ${inr(amount)}` : `${inr(v.fee)} × ${n} = ${inr(amount)}`}</small></span><em>{st.done ? 'Complete' : count ? 'In progress' : 'Not started'}</em><Chev /></button></h2>
                  {open && <div className="vform-in">
                    <div className="ptop"><h3>Player Details</h3><span role="status">{max ? `${count} of ${max} players complete` : `${one(count, 'player')} complete`}{count < min ? `, ${min - count} more needed` : ''}</span></div>
                    <ul className="limits"><li>Minimum <b>{min}</b></li><li>Maximum <b>{max ?? 'No limit'}</b></li><li>Category <b>{{ m: 'Boys', f: 'Girls', x: 'Both' }[v.g]}</b></li><li>Age group <b>{v.label.split(' › ')[1]}</b></li>{v.age !== 'A2-80' && (lo || hi) && <li>Born {grown || !lo ? <>on or before <b>{fmt(hi)}</b></> : <>on or after <b>{fmt(lo)}</b></>}</li>}{relay && v.g === 'x' && <li><b>2 boys</b> and <b>2 girls</b></li>}</ul>
                    {!relay && BULK_UPLOAD_ROLES.includes(user.role) && <div className="bulk"><p><b>Bulk upload players</b>Upload a CSV file to fill this table.</p><button type="button" className="btn line small" onClick={() => setBulk(f)}>Upload CSV</button></div>}
                    {st.bulk && <p className="ok" role="status">{st.bulk}</p>}
                    <Players a={a} v={v} rows={f.rows} bad={st.bad} pre={(relay ? 'rt' : 'p') + k} word={relay ? 'Swimmer' : 'Player'} need={min} vibgyor={vibgyor} relay={f.relay} onRow={(i, p, keys) => onRow(f.id, i, p, keys)}
                      onRemove={!relay && s.individual && !single ? (i) => edit(f.id, (x) => ({ ...x, bad: {}, msgs: [], rows: x.rows.filter((_, m) => m !== i) })) : undefined} />
                    <div className="pmore"><small>{relay || min === max ? `All ${min === 1 ? 'details' : min + ' rows'} are required.` : max ? `Rows 1 to ${min} are required. The rest are optional.` : 'Row 1 is required. Blank rows are ignored.'}{vibgyor && ' VIBGYOR students: enter the ENR No. first to fill in the name, date of birth and gender.'}</small>
                      {!relay && s.individual && !single && <button type="button" className="btn line small" onClick={() => edit(f.id, (x) => ({ ...x, rows: [...x.rows, emptyRow()] }))}>Add more</button>}</div>
                    {st.msgs.length > 0 && <div className="problems" role="alert"><b>Please fix the following to continue:</b><ul>{st.msgs.map((m) => <li key={m}>{m}</li>)}</ul></div>}
                    {!relay && !lots && <Declare id={'d' + k} on={st.declared} bad={st.declInvalid} grown={grown} scope={f.name} set={(on) => edit(f.id, (x) => ({ ...x, declared: on, declInvalid: false }))} />}
                    {forms.length > 1 && <div className="pend"><button type="button" className="btn go" onClick={() => save(k)}>{k < forms.length - 1 ? `Save and next: ${forms[k + 1].name}` : 'Save'}</button></div>}
                  </div>}
                </section>);
            })}
            {(relay || lots) && <Declare id="sharedDecl" on={reg.sharedDeclared} bad={reg.sharedDeclInvalid} scope={relay ? 'all relay teams' : 'all the events selected'} set={(on) => patch({ sharedDeclared: on, sharedDeclInvalid: false })} />}
          </>}

          {cur === 'review' && <div className="rv">
            <Block title="School / Academy" edit={() => goStep(0)} rows={[['Name', schoolName], ['Address', reg.school.address], ['Contact person', `${reg.school.spoc}, +91 ${reg.school.spocPhone}, ${reg.school.spocEmail}`]]} />
            <Block title={who} edit={() => goStep(1)} rows={[['Name', reg.coach.name], ['Contact', `+91 ${reg.coach.phone}, ${reg.coach.email}`], ...(pair ? [['Taking part', `Yes, as the child’s ${adult.relation.toLowerCase()}`]] : [])]} />
            <Block title="Entries" edit={() => goStep(1)}><div className="scroll"><table className="rvt"><thead><tr><th>Variant</th><th>Players</th><th className="num">Fee</th></tr></thead>
              <tbody>{forms.map((f) => { const l = filled(f.v, f.rows); return <tr key={f.id}><td>{f.name}</td><td>{l.map((r, i) => <span key={i}>{r.name}{specialText(r, f.relay) && <small>{specialText(r, f.relay)}</small>}</span>)}</td><td className="num">{inr(relay ? f.relay.fee : entryAmount(a, f.v, f.st))}</td></tr>; })}
                {pair && <tr><td>Parent</td><td><span>{reg.coach.name}</span></td><td className="num">{inr(cats[0].fee)}</td></tr>}
                {offer?.off > 0 && <tr><td colSpan="2">{offer.name}, {offer.off}% off</td><td className="num">−{inr(full - fee)}</td></tr>}</tbody>
              <tfoot><tr><td colSpan="2">Total</td><td className="num">{inr(fee)}</td></tr></tfoot></table></div></Block>
            <p>Check the details above, then register. No payment is taken now.</p></div>}

          {stop.length > 0 && <ul className="problems" role="alert">{stop.map((m) => <li key={m}>{m}</li>)}</ul>}
        </section>
      </div>

      <div className="bar"><div className="wrap">
        {step > 0 && <button type="button" className="btn line" onClick={() => goStep(step - 1)}>Back</button>}
        <p>{offer?.off > 0 && full > 0 && <s>{inr(full)}</s>}<b>{inr(fee)}</b><small>{one(forms.length, relay ? 'relay team' : 'entry', relay ? 'relay teams' : 'entries')}{cur === 'players' && forms.length > 1 ? `, ${finished} complete` : ''}{offer?.off > 0 && <span className="lng">. {offer.name}, {offerText(offer)}</span>}</small></p>
        <button type="button" className="btn go big" onClick={next}>{step < 2 ? <><span>Next</span><span className="lng">: {steps[step + 1].label}</span></> : 'Register'}</button>
      </div></div>
      {bulk && <Bulk a={a} v={bulk.v} max={s.max} name={bulk.name} onClose={() => setBulk(null)} onRows={(rows, msg) => edit(bulk.id, (x) => ({ ...x, rows, bad: {}, msgs: [], bulk: msg }))} />}
    </div>
  );
}

const Chev = () => <svg className="chev" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;

const Block = ({ title, edit, rows, children }) => (
  <section className="box"><div className="ptop"><h2>{title}</h2><button type="button" className="text" aria-label={'Edit ' + title.toLowerCase()} onClick={edit}>Edit</button></div>
    {rows && <dl>{rows.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>}{children}</section>
);

const Declare = ({ id, on, bad, set, scope, grown }) => (
  <div className={'declare' + (bad ? ' bad' : '')}><h3>Declaration</h3>
    <p>{grown ? 'I declare that the details of the participants above are genuine and correct.' : 'I declare that the players above are bona fide students of our school or academy, and that their dates of birth are genuine and correct as per our official records.'} I have read and understood the rules of the event and give consent for them to take part.</p>
    <p>If any information is found to be false or incorrect, the organisers may disqualify the entry.</p>
    <label className="check"><input id={id} type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} /> I agree to the above declaration for {scope}.</label>
    {bad && <small className="err" role="alert">Accept the declaration to continue.</small>}</div>
);

const LIST = SCHOOLS.map((x) => ({ id: x.id, label: x.name, sub: `${x.place}, ${x.city}`, group: SCHOOL_GROUPS[x.group] }));
const NEW_SCHOOL = { id: 'other', label: 'Other school or academy', sub: 'Not in the list? Register it now' };

function School({ reg, setReg }) {
  const { school, schoolPick: pick, schoolInvalid: bad } = reg;
  const set = (p, ...ok) => setReg((r) => ({ ...r, school: { ...r.school, ...p }, schoolInvalid: { ...r.schoolInvalid, ...Object.fromEntries(ok.map((k) => [k, false])) } }));
  const choose = (id) => {
    const x = SCHOOLS.find((y) => y.id === id);
    setReg((r) => ({ ...r, schoolPick: x || 'other', school: { ...r.school, school: x ? x.name : 'Other', place: x?.place || '', otherSchool: x ? '' : r.school.otherSchool }, schoolInvalid: { ...r.schoolInvalid, school: false, otherSchool: false } }));
    if (!x) setTimeout(() => document.getElementById('otherSchool')?.focus(), 30);
  };
  const text = (id, label, msg, props) => <Field label={<>{label}<i>*</i></>} id={id} error={bad[id] && msg}><input id={id} value={school[id]} onChange={(e) => set({ [id]: e.target.value }, id)} {...props} /></Field>;
  return (
    <div className="box"><h2>School / Academy Details</h2>
      <Field label={<>Name of the School / Academy<i>*</i></>} id="school" error={bad.school && 'Select your school from the list, or choose “Other school or academy”.'} hint={pick && pick !== 'other' ? `${pick.place}, ${pick.city}` : ''}>
        <Combo id="school" value={pick === 'other' ? 'other' : pick?.id} options={LIST} onPick={choose} placeholder="Search & select school" none="Name not found" last={NEW_SCHOOL} invalid={bad.school} /></Field>
      {pick === 'other' && text('otherSchool', 'School / Academy name', 'Enter the school or academy name.', { autoComplete: 'organization' })}
      {text('address', 'Address', 'Enter the full address, at least 10 characters.', { autoComplete: 'street-address' })}
      <div className="three">{text('spoc', 'SPOC Name', FIX.name, { autoComplete: 'name' })}
        <Field label={<>Contact No.<i>*</i></>} id="spocPhone" error={bad.spocPhone && FIX.phone}><div className="pre"><span>+91</span><input id="spocPhone" type="tel" inputMode="numeric" value={school.spocPhone} onChange={(e) => set({ spocPhone: digitsOnly(e.target.value, 10) }, 'spocPhone')} /></div></Field>
        {text('spocEmail', 'Email ID', FIX.email, { type: 'email', autoComplete: 'email' })}</div>
    </div>
  );
}
