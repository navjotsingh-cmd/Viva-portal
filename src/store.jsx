/* Session, saved registrations and navigation. SAMPLE backend: everything is kept in this browser's localStorage. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { allRegistrations, onRegistrations } from './data/eligibility.js';

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };

/* Preview accounts, one per way of registering. */
export const PREVIEW = [
  { role: 'parent', firstName: 'Priya', lastName: 'Sharma', phone: '9999999999', email: 'parent@example.com' },
  { role: 'student', firstName: 'Aarav', lastName: 'Mehta', phone: '7777777777', email: 'student@example.com' },
  { role: 'coach', firstName: 'Rahul', lastName: 'Verma', phone: '8888888888', email: 'coach@example.com' },
];
export const DEMO_CODE = '888888';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }) {
  const [accounts, setAccounts] = useState(() => read('viva.accounts', []));
  const [user, setUser] = useState(() => read('viva.user', null));
  const [auth, setAuth] = useState(null); // { then, roles } while the login window is open
  const [regs, setRegs] = useState(allRegistrations);
  useEffect(() => onRegistrations(setRegs), []);

  const signIn = useCallback((u) => { setUser(u); write('viva.user', u); }, []);
  const signOut = useCallback(() => { setUser(null); write('viva.user', null); }, []);
  const addAccount = useCallback((u) => setAccounts((l) => { const n = [...l, u]; write('viva.accounts', n); return n; }), []);
  const find = useCallback((phone) => [...accounts, ...PREVIEW].find((u) => u.phone === phone), [accounts]);
  const value = useMemo(() => ({ user, signIn, signOut, addAccount, find, auth, openAuth: (then) => setAuth({ then }), closeAuth: () => setAuth(null), regs }),
    [user, signIn, signOut, addAccount, find, auth, regs]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/* ---- navigation ---- */
export function go(to, { replace = false, keep = false } = {}) {
  window.history[replace ? 'replaceState' : 'pushState']({}, '', to);
  window.dispatchEvent(new Event('viva:nav'));
  const hash = to.split('#')[1];
  if (hash) setTimeout(() => document.getElementById(hash)?.scrollIntoView(), 60);
  else if (!keep) window.scrollTo(0, 0);
}
export function usePath() {
  const get = () => window.location.pathname + window.location.search;
  const [p, setP] = useState(get);
  useEffect(() => {
    const f = () => setP(get());
    window.addEventListener('popstate', f); window.addEventListener('viva:nav', f);
    return () => { window.removeEventListener('popstate', f); window.removeEventListener('viva:nav', f); };
  }, []);
  return p;
}
export function Link({ to, onClick, children, ...rest }) {
  return <a href={to} {...rest} onClick={(e) => { onClick?.(e); if (e.metaKey || e.ctrlKey || e.shiftKey || e.defaultPrevented) return; e.preventDefault(); go(to); }}>{children}</a>;
}
