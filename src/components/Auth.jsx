import { useEffect, useRef, useState } from 'react';
import { ROLES } from '../auth/roles.js';
import { DEMO_CODE, PREVIEW, useStore } from '../store.jsx';
import { digitsOnly, rules } from '../utils/helpers.js';

export function Dialog({ title, onClose, children, wide }) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={ref} className={'dialog' + (wide ? ' wide' : '')} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onMouseDown={(e) => e.target === ref.current && onClose()}>
      <div className="dialog-in"><button type="button" className="close" aria-label="Close" onClick={onClose}>×</button><h2>{title}</h2>{children}</div>
    </dialog>
  );
}
export function Field({ label, error, optional, hint, children, id }) {
  return <div className={'f' + (error ? ' bad' : '')}><label htmlFor={id}>{label}{optional && <em> (optional)</em>}</label>{children}{hint && !error && <small>{hint}</small>}{error && <small className="err" role="alert">{error}</small>}</div>;
}

export default function Auth() {
  const { auth, closeAuth, find, signIn, addAccount } = useStore();
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [tries, setTries] = useState(0);
  const [err, setErr] = useState('');
  const [draft, setDraft] = useState(null); // new account waiting for its code
  const [f, setF] = useState({ role: '', firstName: '', lastName: '', email: '', terms: false });
  if (!auth) return null;

  const finish = (u) => { signIn(u); closeAuth(); auth.then?.(u); setStep('phone'); setPhone(''); setCode(''); setDraft(null); setTries(0); setErr(''); };
  const toCode = () => { setCode(''); setTries(0); setErr(''); setStep('code'); };
  const next = (e) => {
    e.preventDefault();
    if (!rules.phone(phone)) return setErr('Enter a 10-digit mobile number starting with 6 to 9.');
    setErr('');
    if (find(phone)) toCode(); else setStep('signup');
  };
  const create = (e) => {
    e.preventDefault();
    const m = !f.role ? 'Choose who you are signing up as.' : !rules.name(f.firstName) ? 'Enter your first name (letters only).' : !rules.phone(phone) ? 'Enter a 10-digit mobile number starting with 6 to 9.'
      : find(phone) ? 'An account with this number already exists. Log in instead.' : !rules.email(f.email) ? 'Enter a valid email address.' : !f.terms ? 'Accept the terms to continue.' : '';
    if (m) return setErr(m);
    setDraft({ ...f, firstName: f.firstName.trim(), lastName: f.lastName.trim(), phone }); toCode();
  };
  const verify = (e) => {
    e.preventDefault();
    if (code === DEMO_CODE) { if (draft) addAccount(draft); return finish(draft || find(phone)); }
    const n = tries + 1; setTries(n);
    setErr(n >= 3 ? 'That code is not right. All 3 attempts are used, so send a new code.' : `That code is not right. ${3 - n} attempt${n === 2 ? '' : 's'} left.`);
  };
  const phoneField = <Field label="Mobile number" id="au-phone"><div className="pre"><span>+91</span><input id="au-phone" type="tel" inputMode="numeric" autoComplete="tel-national" autoFocus value={phone} onChange={(e) => { setPhone(digitsOnly(e.target.value, 10)); setErr(''); }} /></div></Field>;

  return (
    <Dialog title={step === 'phone' ? 'Log in to Viva' : step === 'signup' ? 'Create your account' : 'Enter the 6-digit code'} onClose={closeAuth}>
      {step === 'phone' && <form onSubmit={next} noValidate>
        {phoneField}{err && <p className="err" role="alert">{err}</p>}
        <button className="btn gold full" disabled={phone.length < 10}>Continue</button>
        <p className="center">New here? <button type="button" className="text" onClick={() => { setErr(''); setStep('signup'); }}>Create an account</button></p>
        <div className="preview"><p>Preview accounts, no code needed</p><div>{PREVIEW.map((u) => <button type="button" key={u.role} className="chip" onClick={() => finish(u)}>{ROLES[u.role].label}</button>)}</div></div>
      </form>}
      {step === 'signup' && <form onSubmit={create} noValidate>
        <fieldset className="f"><legend>Signing up as</legend><div className="chips">{Object.entries(ROLES).map(([k, r]) => <label key={k} className={'chip' + (f.role === k ? ' on' : '')}><input type="radio" name="role" checked={f.role === k} onChange={() => { setF({ ...f, role: k }); setErr(''); }} />{r.label}</label>)}</div></fieldset>
        <div className="two">
          <Field label="First name" id="au-fn"><input id="au-fn" autoComplete="given-name" value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} /></Field>
          <Field label="Last name" optional id="au-ln"><input id="au-ln" autoComplete="family-name" value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} /></Field>
        </div>
        {phoneField}
        <Field label="Email" id="au-em"><input id="au-em" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <label className="check"><input type="checkbox" checked={f.terms} onChange={(e) => setF({ ...f, terms: e.target.checked })} /> I accept the terms and conditions</label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn gold full">Send code</button>
        <p className="center">Have an account? <button type="button" className="text" onClick={() => { setErr(''); setStep('phone'); }}>Log in</button></p>
      </form>}
      {step === 'code' && <form onSubmit={verify} noValidate>
        <p>For +91 {phone.slice(0, 2)}••••••{phone.slice(8)}. <button type="button" className="text" onClick={() => { setErr(''); setStep(draft ? 'signup' : 'phone'); }}>Change number</button></p>
        <p className="note">Preview: no SMS is sent. Use code {DEMO_CODE}.</p>
        <Field label="Code" id="au-code"><input id="au-code" className="code" inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={6} disabled={tries >= 3} value={code} onChange={(e) => { setCode(digitsOnly(e.target.value, 6)); if (tries < 3) setErr(''); }} /></Field>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn gold full" disabled={code.length < 6 || tries >= 3}>Verify and continue</button>
        <p className="center"><button type="button" className="text" onClick={toCode}>Send a new code</button></p>
      </form>}
    </Dialog>
  );
}
