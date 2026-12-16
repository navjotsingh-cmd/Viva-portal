import { useEffect, useState } from 'react';
import { Link, StoreProvider, go, usePath, useStore } from './store.jsx';
import { Logo, Petals } from './components/Art.jsx';
import Auth, { Dialog } from './components/Auth.jsx';
import { LIVE, PHONE } from './data/site.js';
import { activityById } from './data/viva.js';
import Home from './pages/Home.jsx';
import Events from './pages/Events.jsx';
import Activity from './pages/Activity.jsx';
import Bookings from './pages/Bookings.jsx';
import { About, Contact, LeaderBoard, NotFound, Photos, Schedule, Videos } from './pages/Info.jsx';
import Register from './register/Register.jsx';

const TABS = [['/', 'Home'], ['/events', 'Events'], ['/schedule', 'Schedule'], ['/leaderboard', 'LeaderBoard'], ['media', 'Media'], ['/about-us', 'About Us'], ['/contact-us', 'Contact Us']];
const MEDIA = [['/photos', 'Photo Gallery'], ['/videos', 'Video Gallery']];

function Header({ path, onHelp }) {
  const { user, signOut, openAuth } = useStore();
  const [open, setOpen] = useState(false);
  const [media, setMedia] = useState(false);
  useEffect(() => { setOpen(false); setMedia(false); }, [path]);
  const here = path.split('?')[0];
  const active = (to) => (to === '/' ? here === '/' : here.startsWith(to));
  return (
    <header className="top">
      <Link to="/" aria-label="Viva home"><Logo /></Link>
      <button type="button" className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="nav" className={open ? 'open' : ''} aria-label="Main">
        {TABS.map(([to, label]) => to === 'media' ? (
          <div key={to} className="drop" onMouseEnter={() => setMedia(true)} onMouseLeave={() => setMedia(false)} onKeyDown={(e) => e.key === 'Escape' && setMedia(false)}>
            <button type="button" aria-expanded={media} className={MEDIA.some(([m]) => active(m)) ? 'on' : ''} onClick={() => setMedia(true)}>{label}</button>
            <div className={'menu' + (media ? ' show' : '')}>{MEDIA.map(([m, l]) => <Link key={m} to={m} aria-current={active(m) ? 'page' : undefined}>{l}</Link>)}</div>
          </div>
        ) : <Link key={to} to={to} className={active(to) ? 'on' : ''} aria-current={active(to) ? 'page' : undefined}>{label}</Link>)}
        <span className="acct">
          <button type="button" className="round" aria-label="How to register" onClick={onHelp}>i</button>
          {user ? <><Link to="/my-bookings" className={'btn line small' + (active('/my-bookings') ? ' on' : '')}>My Bookings</Link><button type="button" className="text" onClick={() => { signOut(); if (active('/register')) go('/events'); }}>Log out</button></>
            : <button type="button" className="btn gold small" onClick={() => openAuth()}>Login</button>}
        </span>
      </nav>
    </header>
  );
}

const Footer = () => (
  <footer className="foot"><div className="wrap">
    <Logo />
    <div><Link to="/events">Events</Link><Link to="/schedule">Schedule</Link><Link to="/about-us">About Us</Link><Link to="/contact-us">Contact Us</Link></div>
    <div><a href={PHONE.href}>{PHONE.text}</a><a href={LIVE} target="_blank" rel="noreferrer">Terms, FAQ and general rules</a></div>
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
    <p>Coaches and Teachers enter teams. Students and Individuals enter themselves. Parents enter a child, or a child and themselves where the activity allows it.</p>
    <button type="button" className="btn gold full" onClick={() => { onClose(); go('/events'); }}>View activities</button>
  </Dialog>
);

function Page({ path }) {
  const url = new URL(path, window.location.origin);
  const [, a, id] = url.pathname.split('/');
  if (!a) return <Home />;
  if (a === 'events' && !id) return <Events params={url.searchParams} />;
  if (a === 'events' || a === 'register') {
    const act = activityById(id);
    if (!act) return <NotFound what="activity" />;
    return a === 'events' ? <Activity key={id} a={act} /> : <Register key={id} a={act} params={url.searchParams} />;
  }
  const P = { schedule: Schedule, leaderboard: LeaderBoard, photos: Photos, videos: Videos, 'about-us': About, 'contact-us': Contact, 'my-bookings': Bookings }[a];
  return P ? <P /> : <NotFound what="page" />;
}

export default function App() {
  const path = usePath();
  const [help, setHelp] = useState(false);
  const reg = path.startsWith('/register');
  return (
    <StoreProvider>
      <Petals />
      <a className="skip" href="#main">Skip to content</a>
      <Header path={path} onHelp={() => setHelp(true)} />
      <main id="main"><Page path={path} /></main>
      {!reg && <Footer />}
      <Auth />
      {help && <Help onClose={() => setHelp(false)} />}
    </StoreProvider>
  );
}
