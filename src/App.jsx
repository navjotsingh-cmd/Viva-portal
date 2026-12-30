import { useEffect, useState } from 'react';
import { Link, StoreProvider, go, usePath, useStore } from './store.jsx';
import { Logo } from './components/Art.jsx';
import Search from './components/Search.jsx';
import Auth, { Dialog } from './components/Auth.jsx';
import Assistant from './components/Assistant.jsx';
import { PHONE, SOCIAL } from './data/site.js';
import { activityById } from './data/viva.js';
import Home from './pages/Home.jsx';
import Events from './pages/Events.jsx';
import Activity from './pages/Activity.jsx';
import Blog from './pages/Blog.jsx';
import Bookings from './pages/Bookings.jsx';
import { About, Contact, LeaderBoard, NotFound, Schedule, Videos } from './pages/Info.jsx';
import Photos from './pages/Photos.jsx';
import Register from './register/Register.jsx';

const TABS = [['/', 'Home'], ['/events', 'Events'], ['/schedule', 'Schedule'], ['/leaderboard', 'LeaderBoard'], ['media', 'Media'], ['/blog', 'Blog'], ['/about-us', 'About Us'], ['/contact-us', 'Contact Us']];
const MEDIA = [['/photos', 'Photo Gallery'], ['/videos', 'Video Gallery']];

function Header({ path, onHelp }) {
  const { user, signOut, openAuth } = useStore();
  const [open, setOpen] = useState(false);
  const [media, setMedia] = useState(false);
  useEffect(() => { setOpen(false); setMedia(false); }, [path]);
  const [down, setDown] = useState(false);
  useEffect(() => { const f = () => setDown(window.scrollY > 60); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);
  const here = path.split('?')[0];
  const active = (to) => (to === '/' ? here === '/' : here.startsWith(to));
  return (
    <header className={'top' + (here === '/' ? ' over' : '') + (down || open ? ' solid' : '')}>
      <Link to="/" aria-label="Viva home"><Logo /></Link>
      <button type="button" className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="nav" className={open ? 'open' : ''} aria-label="Main">
        {TABS.map(([to, label]) => to === 'media' ? (
          <div key={to} className="drop" onMouseEnter={() => setMedia(true)} onMouseLeave={() => setMedia(false)} onKeyDown={(e) => e.key === 'Escape' && setMedia(false)}>
            <button type="button" aria-expanded={media} className={MEDIA.some(([m]) => active(m)) ? 'on' : ''} onClick={() => setMedia(true)}>{label}</button>
            <div className={'menu' + (media ? ' show' : '')}>{MEDIA.map(([m, l]) => <Link key={m} to={m} aria-current={active(m) ? 'page' : undefined}>{l}</Link>)}</div>
          </div>
        ) : <Link key={to} to={to} className={active(to) ? 'on' : ''} aria-current={active(to) ? 'page' : undefined}>{label}</Link>)}
        {(here !== '/' || down) && <Search />}
        <span className="acct">
          <button type="button" className="round" aria-label="How to register" title="How to register" onClick={onHelp}>i</button>
          {user ? <><Link to="/my-bookings" className={'btn line small' + (active('/my-bookings') ? ' on' : '')}>My Bookings</Link><button type="button" className="text" onClick={() => { signOut(); if (active('/register')) go('/events'); }}>Log out</button></>
            : <button type="button" className="btn go small" onClick={() => openAuth()}>Login</button>}
        </span>
      </nav>
    </header>
  );
}

const ICON = {
  Facebook: <path d="M13.500 21v-8h2.700l.4-3.100h-3.100V8c0-.9.3-1.500 1.600-1.500h1.600V3.700c-.3 0-1.300-.1-2.400-.1-2.400 0-4 1.400-4 4.100v2.200H7.600V13h2.700v8Z" fill="currentColor" />,
  Instagram: <g fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="4" width="16" height="16" rx="4.500" /><circle cx="12" cy="12" r="3.700" /><circle cx="16.600" cy="7.400" r=".6" fill="currentColor" /></g>,
  YouTube: <path d="M21.500 8.200a2.600 2.600 0 0 0-1.800-1.900C18.100 5.900 12 5.900 12 5.900s-6.100 0-7.700.4a2.600 2.600 0 0 0-1.800 1.900A27 27 0 0 0 2.100 12c0 1.300.1 2.600.4 3.800.2.900.9 1.600 1.800 1.900 1.600.4 7.700.4 7.700.4s6.100 0 7.700-.4a2.600 2.600 0 0 0 1.800-1.900c.3-1.200.4-2.500.4-3.800s-.1-2.600-.4-3.800ZM10 15V9l5.200 3Z" fill="currentColor" />,
};
const Footer = () => (
  <footer className="foot"><div className="wrap">
    <div className="foot-a"><Link to="/" aria-label="Viva home"><Logo /></Link><p>VIBGYOR Viva is an inter-school festival of sport, arts and ideas, open to students of every school.</p></div>
    <nav aria-label="Footer">{[['Events', '/events'], ['About Us', '/about-us'], ['Contact Us', '/contact-us']].map(([n, to]) => <Link key={n} to={to}>{n}</Link>)}</nav>
    <div className="foot-c"><small>Toll-free</small><a className="tel" href={PHONE.href}>{PHONE.text}</a>
      <ul>{SOCIAL.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noreferrer" aria-label={`Viva on ${n}`}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">{ICON[n]}</svg></a></li>)}</ul></div>
  </div></footer>
);

const Help = ({ onClose }) => (
  <Dialog title="How to register" onClose={onClose}>
    <ol className="howto">
      <li><b>View the activities.</b> Filter by programme, grade, age or city.</li>
      <li><b>Select one.</b> Check who can take part, the venues and the seats.</li>
      <li><b>Fill in its form.</b> Each activity asks only for what it needs.</li>
      <li><b>Register.</b> Your pass appears in My Bookings straight away.</li>
    </ol>
    <p>School team sports are entered by a coach or teacher. Everything else is open to any Viva account. Parents can enter a child, or a child and themselves where the activity allows it.</p>
    <button type="button" className="btn go full" onClick={() => { onClose(); go('/events'); }}>View activities</button>
  </Dialog>
);

function Page({ path }) {
  const url = new URL(path, window.location.origin);
  const [, a, id] = url.pathname.split('/');
  if (!a) return <Home />;
  if (a === 'photos') return <Photos key={id} id={id} />;
  if (a === 'blog') return <Blog key={id} id={id} />;
  if (a === 'events' && !id) return <Events params={url.searchParams} />;
  if (a === 'events' || a === 'register') {
    const act = activityById(id);
    if (!act) return <NotFound what="activity" />;
    return a === 'events' ? <Activity key={id} a={act} params={url.searchParams} /> : <Register key={id} a={act} params={url.searchParams} />;
  }
  const P = { schedule: Schedule, leaderboard: LeaderBoard, videos: Videos, 'about-us': About, 'contact-us': Contact, 'my-bookings': Bookings }[a];
  return P ? <P /> : <NotFound what="page" />;
}

export default function App() {
  const path = usePath();
  const [help, setHelp] = useState(false);
  const reg = path.startsWith('/register');
  return (
    <StoreProvider>
      <a className="skip" href="#main">Skip to content</a>
      <Header path={path} onHelp={() => setHelp(true)} />
      <main id="main"><Page path={path} /></main>
      {!reg && <><Footer /><Assistant /></>}
      <Auth />
      {help && <Help onClose={() => setHelp(false)} />}
    </StoreProvider>
  );
}
