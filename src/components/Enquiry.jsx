import { useRef, useState } from 'react';
import { PHONE } from '../data/site.js';
import { useStore } from '../store.jsx';
import { digitsOnly, rules } from '../utils/helpers.js';
import { Field } from './Auth.jsx';

const ROLE = ['Parent', 'Student', 'Coach or teacher', 'School', 'Sponsor or partner', 'Other'];
const TOPIC = ['Registering for an activity', 'Entering a school team', 'Dates and venues', 'Fees and offers', 'Partnering with Viva', 'Something else'];
const BLANK = { name: '', phone: '', email: '', role: '', topic: '', message: '', website: '' };

/** Enquiry form, on the home page and Contact Us. It is sent to /api/enquiry. */
export default function Enquiry({ title = 'Send us an enquiry' }) {
  const { user } = useStore();
  const [f, setF] = useState(() => (user ? { ...BLANK, name: [user.firstName, user.lastName].filter(Boolean).join(' '), phone: user.phone, email: user.email || '' } : BLANK));
  const [errs, setErrs] = useState({});
  const [state, setState] = useState(''); // '' | sending | sent | not_connected | failed
  const form = useRef(null);
  const set = (k) => (e) => { const v = k === 'phone' ? digitsOnly(e.target.value, 10) : e.target.value; setF((x) => ({ ...x, [k]: v })); setErrs((x) => ({ ...x, [k]: '' })); };
  const send = async (e) => {
    e.preventDefault();
    if (state === 'sending') return;
    const bad = {
      ...(!rules.name(f.name) && { name: 'Enter your full name (letters only).' }), ...(!rules.phone(f.phone) && { phone: 'Enter a 10-digit mobile number starting with 6 to 9.' }),
      ...(!rules.email(f.email) && { email: 'Enter a valid email address.' }), ...(!f.role && { role: 'Choose one.' }), ...(!f.topic && { topic: 'Choose one.' }),
      ...(f.message.trim().length < 10 && { message: 'Tell us a little more, at least 10 characters.' }),
    };
    setErrs(bad); setState('');
    if (Object.keys(bad).length) { setTimeout(() => form.current?.querySelector('.bad input,.bad select,.bad textarea')?.focus(), 30); return; }
    setState('sending');
    try {
      const r = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      const j = await r.json();
      setState(j.ok ? 'sent' : j.code === 'not_connected' ? 'not_connected' : 'failed');
    } catch { setState('failed'); }
  };
  const call = <a href={PHONE.href}>{PHONE.text}</a>;
  return (
    <section className="ask" id="enquiry" aria-label={title}>
      <div className="ask-t"><h2>{title}</h2><p>Ask about an activity, a school entry or a partnership. We will reply by phone or email.</p><p>Prefer to talk? Call toll-free<br /><a className="tel" href={PHONE.href}>{PHONE.text}</a></p></div>
      {state === 'sent' ? <div className="ask-f" role="status"><h3>Thank you, {f.name.trim().split(' ')[0]}</h3><p>We have your enquiry and will contact you on +91 {f.phone} or {f.email}.</p><button type="button" className="btn line" onClick={() => { setF(BLANK); setState(''); }}>Send another</button></div>
        : <form ref={form} className="ask-f" noValidate onSubmit={send}>
          <div className="two">
            <Field label="Full name" id="q-name" error={errs.name}><input id="q-name" autoComplete="name" value={f.name} onChange={set('name')} /></Field>
            <Field label="Mobile number" id="q-phone" error={errs.phone}><div className="pre"><span>+91</span><input id="q-phone" type="tel" inputMode="numeric" autoComplete="tel-national" value={f.phone} onChange={set('phone')} /></div></Field>
            <Field label="Email" id="q-email" error={errs.email}><input id="q-email" type="email" autoComplete="email" value={f.email} onChange={set('email')} /></Field>
            <Field label="I am a" id="q-role" error={errs.role}><select id="q-role" value={f.role} onChange={set('role')}><option value="">Choose</option>{ROLE.map((x) => <option key={x}>{x}</option>)}</select></Field>
          </div>
          <Field label="What is it about?" id="q-topic" error={errs.topic}><select id="q-topic" value={f.topic} onChange={set('topic')}><option value="">Choose</option>{TOPIC.map((x) => <option key={x}>{x}</option>)}</select></Field>
          <Field label="Your message" id="q-msg" error={errs.message}><textarea id="q-msg" rows="4" maxLength="1000" value={f.message} onChange={set('message')} /></Field>
          <input className="vh" tabIndex={-1} aria-hidden="true" autoComplete="off" name="website" value={f.website} onChange={set('website')} />
          <button className="btn go big" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send enquiry'}</button>
          {(state === 'failed' || state === 'not_connected') && <p className="err" role="alert">{state === 'failed' ? 'Your enquiry was not sent. Try again, or call ' : 'Online enquiries are not switched on yet, so this was not sent. Please call '}{call}.</p>}
        </form>}
    </section>
  );
}
