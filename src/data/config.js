/* ================= CONFIG / MDM (replace with API data) ================= */
export const CONTACT = { text: 'sports@osehub.in | +91 98200 00000', href: 'mailto:sports@osehub.in' };
export const UPI = { vpa: 'osehub@icici', payee: 'OSE Hub Sports' };
import { MDM_BANDS, MDM_EVENTS, MDM_INFO, MDM_SPORTS, MDM_STYLE } from './mdmActivities.js';

/*
 * Who can register (see accessOf in utils/helpers.js):
 *   Team sports (no `individual`)        – Coach / Teacher only, team (multi-player) entries.
 *   Individual sports (`individual: true`) – all users; Parent / Student / Individual one player per registration.
 *   Open team events (event `open: true`) – Parents may register a team as well as Coaches / Teachers.
 * Event sports (swim: 'individual', eventSet): each variant offers events (strokes, apparatus, distances) priced per entry.
 */
/* Full names of the player categories (Gymnastics, TRATION). Values stay as the codes. */
export const CATEGORY_NAMES = { FX: 'Floor Exercise', SB: 'Series Bonus', VT: 'Vault' };
export const catLabel = (c) => (CATEGORY_NAMES[c] ? `${c} – ${CATEGORY_NAMES[c]}` : c);

export const MDM = {
  football: { label: 'Football', min: 7, max: 16 },
  cricket: { label: 'Cricket', min: 11, max: 15 },
  handball: { label: 'Handball', min: 7, max: 14 },
  basketball: { label: 'Basketball', min: 5, max: 12 },
  throwball: { label: 'Throwball', min: 9, max: 12 },
  khokho: { label: 'Kho-Kho', min: 9, max: 15 },
  /* Individual sports: all users; Parent / Student / Individual enter one player per registration. */
  /* Badminton: two registration types under one "Badminton" chip – Individual (singles, per player) and Doubles,
     a team registration whose min / max players come from the backend (sample 2–2). */
  badminton: { label: 'Badminton – Individual', chip: 'badminton', chipLabel: 'Badminton', min: 1, max: null, individual: true },
  bddoubles: { label: 'Badminton – Doubles', chip: 'badminton', chipLabel: 'Badminton', min: 2, max: 2 },
  tabletennis: { label: 'Table Tennis', min: 1, max: null, individual: true },
  /* Swimming: two event types under one "Swimming" filter chip. Relay is a team sport. */
  swimming: { label: 'Swimming – Individual', chip: 'swimming', chipLabel: 'Swimming', min: 1, max: null, individual: true, swim: 'individual', eventSet: 'swimming', unit: 'swimmer' },
  swimrelay: { label: 'Swimming – Relay', chip: 'swimming', chipLabel: 'Swimming', min: 4, max: 4, swim: 'relay' },
  /* Gymnastics: same form as TRATION – priced per player, each gymnast picks a Category (FX, SB, VT); no events. */
  gymnastics: { label: 'Gymnastics', min: 1, max: null, individual: true, unit: 'gymnast', categories: ['FX', 'SB', 'VT'] },
  skating: { label: 'Skating', min: 1, max: null, individual: true, swim: 'individual', eventSet: 'skating', unit: 'skater' },
  /* Chess: individual sport priced per player; each player may give their FIDE rating (fide: true adds the column). */
  chess: { label: 'Chess', min: 1, max: null, individual: true, unit: 'player', fide: true },
  /* TRATION: individual sport priced per player (no events); each player picks a Category (categories: list of values). */
  tration: { label: 'TRATION', min: 1, max: null, individual: true, unit: 'player', categories: ['FX', 'SB', 'VT'] },
  /* Combat sports (Judo, Karate, Taekwondo): variants are gender × age, priced per player; each player picks one weight
     range from weightLov (single select). Sample ranges – confirm with the federation rules. */
  judo: {
    label: 'Judo', min: 1, max: null, individual: true, unit: 'judoka',
    // Judo: variants are gender × age only; each judoka picks one weight range (single select) at registration.
    weightLov: [
      [44.1, 48], [48.1, 100], [45.1, 50], [50.1, 55], [55.1, 60], [38, 44], [44.1, 48], [48.1, 52], [52.1, 57], [57.1, 100],
      [16, 20], [30.1, 35], [35.1, 40], [40.1, 45], [45.1, 80], [15, 18], [18.1, 21], [28.1, 32], [32.1, 36], [36.1, 80],
      [38, 45], [45.1, 50], [50.1, 55], [55.1, 60], [60.1, 66], [66.1, 73], [73.1, 100], [32, 40], [40.1, 44], [44.1, 48],
      [48.1, 52], [52.1, 57], [57.1, 63], [63.1, 100], [30, 40], [40.1, 45], [45.1, 50], [50.1, 55], [55.1, 60], [60.1, 66],
      [66.1, 100], [28, 32],
    ],
  },
  karate: {
    label: 'Karate', min: 1, max: null, individual: true, unit: 'karateka',
    // Same as Judo: variants are gender × age only; each karateka picks one weight range (single select) at registration.
    weightLov: [[20, 25], [25.1, 30], [30.1, 35], [35.1, 40], [40.1, 45], [45.1, 100]],
  },
  taekwondo: {
    label: 'Taekwondo', min: 1, max: null, individual: true, unit: 'player',
    // Same as Judo: variants are gender × age only; each player picks one weight range (single select) at registration.
    weightLov: [[20, 25], [25.1, 30], [30.1, 35], [35.1, 40], [40.1, 45], [45.1, 50], [50.1, 55], [55.1, 100]],
  },
  /* Activities from the MDM sheet (data/mdmActivities.js): common registration form, Individual or Group (team). */
  ...MDM_SPORTS,
};

/*
 * Event category (Player details): one pick per player from the activity's own list. Shown on the common
 * registration form only (activities without weight, category, FIDE or event columns). Sample lists – confirm with client.
 */
const EC_FOOTBALL = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'];
const EC_CRICKET = ['Right-arm batsman', 'Left-arm batsman', 'Right-arm bowler', 'Left-arm bowler', 'All-rounder', 'Wicket-keeper'];
const EC_HANDBALL = ['Goalkeeper', 'Left wing', 'Right wing', 'Left back', 'Right back', 'Centre back', 'Pivot'];
const EC_BASKETBALL = ['Point guard', 'Shooting guard', 'Small forward', 'Power forward', 'Centre'];
const EC_RACKET = ['Right-handed', 'Left-handed'];
const EC_QUIZ = ['Captain', 'Team member'];
const EC_DANCE = ['Classical', 'Folk', 'Bollywood', 'Western / Hip-hop', 'Contemporary', 'Fusion'];
const EC_SING = ['Classical', 'Semi-classical', 'Bollywood', 'Folk', 'Western', 'Devotional'];
const EC_COOK = ['Vegetarian', 'Vegan', 'Jain'];
const EC_POSTER = ['Hand-drawn', 'Digital', 'Collage / mixed media'];
const EC_PITCH = ['Founder / CEO', 'Product', 'Finance', 'Marketing'];
const EC_RAMP = ['Model', 'Designer / stylist', 'Presenter'];
const EC_DRAMA = ['Actor', 'Narrator', 'Music / sound', 'Props / backstage'];
export const EVENT_CATS = {
  football: EC_FOOTBALL,
  cricket: EC_CRICKET,
  handball: EC_HANDBALL,
  basketball: EC_BASKETBALL,
  throwball: ['Server', 'Attacker', 'Defender', 'All-rounder'],
  khokho: ['Chaser', 'Runner / defender', 'All-rounder'],
  badminton: EC_RACKET,
  bddoubles: EC_RACKET,
  tabletennis: ['Right-handed shakehand', 'Left-handed shakehand', 'Right-handed penhold', 'Left-handed penhold'],
  'mdm-fencing': ['Foil', 'Épée', 'Sabre'],
  'mdm-style-walk-viva-vogue-grp': EC_RAMP,
  'mdm-style-walk-viva-vogue-ind': ['Traditional', 'Western', 'Indo-western', 'Theme costume'],
  'mdm-le-chef-de-cuisine': EC_COOK,
  'mdm-recreate-trash-to-treasure': ['Paper', 'Plastic', 'Fabric', 'Metal / tin', 'Mixed materials'],
  'mdm-creative-sprint-poster-campaign-creation': EC_POSTER,
  'mdm-golden-voices-grand-parents': EC_SING,
  'mdm-heritage-showcase-traditional-talent': ['Folk dance', 'Folk music', 'Traditional craft', 'Storytelling', 'Traditional attire'],
  'mdm-lens-quest-photography-championship': ['Nature', 'Portrait', 'Street', 'Architecture', 'Still life'],
  'mdm-little-cupcake-chef': ['Classic cupcake', 'Fruit cupcake', 'Chocolate cupcake', 'Theme decoration'],
  'mdm-look-alike': ['Film star', 'Sports star', 'Historical figure', 'Cartoon character'],
  'mdm-memory-masters': ['Numbers', 'Words', 'Images', 'Cards'],
  'mdm-memory-masters-recall-challenge': ['Numbers', 'Words', 'Images', 'Cards'],
  'mdm-mr-and-ms-viva-personality-contest-ind': ['Mr Viva', 'Ms Viva'],
  'mdm-mr-and-ms-viva-personality-contest-grp': ['Mr Viva', 'Ms Viva'],
  'mdm-my-toy-my-story': ['Soft toy', 'Action figure', 'Vehicle', 'Doll', 'Handmade toy'],
  'mdm-quiz-league-buzzer-battle': EC_QUIZ,
  'mdm-retro-star-little-bollywood-star': ['Dance', 'Song', 'Dialogue / acting'],
  'mdm-reel-fest-short-film-competition': ['Director', 'Actor', 'Writer', 'Camera', 'Editor'],
  'mdm-viva-talent-arena': ['Dance', 'Singing', 'Instrumental', 'Magic', 'Comedy', 'Other talent'],
  'mdm-little-stars-showcase-dress-and-express': ['Animal', 'Fruit / vegetable', 'Community helper', 'Superhero', 'Cartoon character'],
  'mdm-junior-champs-handball': EC_HANDBALL,
  'mdm-junior-champs-football': EC_FOOTBALL,
  'mdm-shark-tank-pitch-arena-grp': EC_PITCH,
  'mdm-shark-tank-pitch-arena-ind': ['Product idea', 'Service idea', 'Social impact', 'Tech / app'],
  'mdm-fancy-dress-best-out-of-waste': ['Paper', 'Plastic', 'Fabric', 'Mixed materials'],
  'mdm-junior-champs-box-cricket': EC_CRICKET,
  'mdm-pickle-ball': EC_RACKET,
  'mdm-quiz-league': EC_QUIZ,
  'mdm-tales-and-treasure': ['Folk tale', 'Fable', 'Mythology', 'Original story'],
  'mdm-junior-champs-basketball': EC_BASKETBALL,
  'mdm-golden-voices-parents': EC_SING,
  'mdm-viva-dance-league-grandparents': EC_DANCE,
  'mdm-viva-dance-league': EC_DANCE,
  'mdm-creative-sprint-poster-campaign-challenge': EC_POSTER,
  'mdm-retro-antakshari': ['Lead singer', 'Supporting singer'],
  'mdm-student-hackathon': ['Web app', 'Mobile app', 'AI / ML', 'Hardware / IoT', 'Game'],
  'mdm-improve-challenge': ['Comedy', 'Drama', 'Storytelling'],
  'mdm-pitch-arena-shark-tank': EC_PITCH,
  'mdm-double-trouble': ['Lead', 'Partner'],
  'mdm-debate-slam-speak-your-mind': ['For the motion', 'Against the motion'],
  'mdm-timeless-walk-vintage-ramp-walk': EC_RAMP,
  'mdm-silent-expressions-the-mime': EC_DRAMA,
  'mdm-street-stories-nukkad-natak': EC_DRAMA,
  'mdm-beatboxing-basics': ['Solo beatbox', 'Beatbox with loop'],
  'mdm-battle-of-bands': ['Vocals', 'Guitar', 'Bass', 'Drums', 'Keyboard', 'Other instrument'],
  'mdm-spell-o-mania-ind': ['English', 'Hindi'],
  'mdm-spell-o-mania-grp': ['Captain', 'Team member'],
  'mdm-haute-couture': EC_RAMP,
  'mdm-poetry-shayari-recital': ['English poetry', 'Hindi poetry', 'Urdu shayari', 'Regional language'],
};

/* Activities whose variants run at fixed time slots: the variant card shows the slot as its name. Sample times – confirm with client. */
export const VARIANT_SLOTS = {
  'mdm-style-walk-viva-vogue-grp': { 'x-GI-II': '3:00 PM – 4:00 PM', 'x-GIII-IV': '5:00 PM – 6:00 PM', 'x-GV-VII': '11:00 AM – 12:00 PM' },
  'mdm-style-walk-viva-vogue-ind': { 'x-GPS-SKG': '3:00 PM – 4:00 PM' },
};

/* Swimming individual events (stroke → distances). Fee is per swimmer per event. Sample fees – confirm with client. */
export const SWIM_EVENTS = [
  { stroke: 'Freestyle', items: [{ id: 'fr50', dist: '50m', fee: 300 }, { id: 'fr100', dist: '100m', fee: 400 }, { id: 'fr200', dist: '200m', fee: 500 }] },
  { stroke: 'Backstroke', items: [{ id: 'bk50', dist: '50m', fee: 300 }, { id: 'bk100', dist: '100m', fee: 400 }] },
  { stroke: 'Breaststroke', items: [{ id: 'br50', dist: '50m', fee: 300 }, { id: 'br100', dist: '100m', fee: 400 }] },
  { stroke: 'Butterfly', items: [{ id: 'fl50', dist: '50m', fee: 300 }, { id: 'fl100', dist: '100m', fee: 400 }] },
  { stroke: 'Individual Medley', items: [{ id: 'im100', dist: '100m', fee: 450 }, { id: 'im200', dist: '200m', fee: 550 }] },
];
/* Event lists per event sport (group → items). Fees are per student per event. Sample fees – confirm with client. */
export const EVENT_SETS = {
  swimming: SWIM_EVENTS,
  /* Skating: category (skate type) → distances; a skater may pick one or more distances in one or more categories. */
  skating: [
    { stroke: 'Adjustable/Tenacity', items: [{ id: 'sk-adj-100', dist: '100m', fee: 400 }, { id: 'sk-adj-200', dist: '200m', fee: 400 }, { id: 'sk-adj-300', dist: '300m', fee: 450 }, { id: 'sk-adj-500', dist: '500m', fee: 500 }] },
    { stroke: 'Rubber Quads', items: [{ id: 'sk-rq-100', dist: '100m', fee: 400 }, { id: 'sk-rq-200', dist: '200m', fee: 400 }, { id: 'sk-rq-300', dist: '300m', fee: 450 }, { id: 'sk-rq-500', dist: '500m', fee: 500 }] },
    { stroke: 'Speed Quads', items: [{ id: 'sk-sq-100', dist: '100m', fee: 400 }, { id: 'sk-sq-200', dist: '200m', fee: 400 }, { id: 'sk-sq-300', dist: '300m', fee: 450 }, { id: 'sk-sq-500', dist: '500m', fee: 500 }] },
    { stroke: 'Fancy Inline', items: [{ id: 'sk-fi-100', dist: '100m', fee: 400 }, { id: 'sk-fi-200', dist: '200m', fee: 400 }, { id: 'sk-fi-300', dist: '300m', fee: 450 }, { id: 'sk-fi-500', dist: '500m', fee: 500 }] },
  ],
};
/* Every event by id (all event sports). */
export const SWIM_EVENT = Object.fromEntries(
  Object.values(EVENT_SETS).flat().flatMap((g) => g.items.map((e) => [e.id, { ...e, stroke: g.stroke, label: `${g.stroke} ${e.dist}`, short: `${g.stroke === 'Individual Medley' ? 'IM' : g.stroke} ${e.dist}` }]))
);
/** Event ids offered for an event sport, in display order. */
export const eventIdsOf = (sport) => (EVENT_SETS[MDM[sport].eventSet] || []).flatMap((g) => g.items.map((e) => e.id));

/* Swimming relay events. Fee is per team of 4. Default stroke order is pre-filled for each swimmer. */
export const STROKES = ['Backstroke', 'Breaststroke', 'Butterfly', 'Freestyle'];
export const RELAYS = [
  { id: 'free', label: '4×50m Freestyle Relay', fee: 1200, strokes: ['Freestyle', 'Freestyle', 'Freestyle', 'Freestyle'] },
  { id: 'medley', label: '4×50m Medley Relay', fee: 1400, strokes: ['Backstroke', 'Breaststroke', 'Butterfly', 'Freestyle'] },
];
export const RELAY = Object.fromEntries(RELAYS.map((r) => [r.id, r]));

/*
 * min = minimum age (yrs, inclusive) on event start date; max = must be UNDER this age. Sample values – confirm with client.
 * Categories do not overlap: a player who fits a younger category (e.g. Under 8) cannot register in an older one (Under 10).
 */
export const AGE_GROUPS = [
  { v: 'U6', label: 'Under 6', min: 3, max: 6 }, { v: 'U8', label: 'Under 8', min: 6, max: 8 }, { v: 'U10', label: 'Under 10', min: 8, max: 10 },
  { v: 'U12', label: 'Under 12', min: 10, max: 12 }, { v: 'U14', label: 'Under 14', min: 12, max: 14 }, { v: 'U16', label: 'Under 16', min: 14, max: 16 },
  { v: 'U18', label: 'Under 18', min: 16, max: 18 }, { v: 'OPEN', label: 'Open Category', min: 18, max: null },
  // Grade / adult-age / other bands used by the MDM-sheet activities (e.g. "Grade I – Grade II", "Age 20 – 60").
  ...[...MDM_BANDS].sort((a, b) => a.order - b.order),
];

/* Poster styling per sport. `icon` / `art` are inner SVG markup (static, trusted). */
export const SPORT_STYLE = {
  ...MDM_STYLE,
  football: {
    bg: 'linear-gradient(160deg,#0F7A43,#16A05A 55%,#0B5E33)', ink: '#FFE14D', tagline: 'Kick off the season',
    icon: '<circle cx="12" cy="12" r="9"/><path d="m12 7 4 3-1.5 4.5h-5L8 10Z"/><path d="M12 3v4M16 10l4.5-1.5M14.5 14.5 17 19M9.5 14.5 7 19M8 10 3.5 8.5"/>',
    art: '<circle cx="100" cy="100" r="90" fill="#fff"/><path d="m100 58 38 28-14 44H76L62 86Z" fill="#1A1A1A"/><path d="M100 10v48M138 86l46-14M124 130l28 42M76 130l-28 42M62 86 16 72" stroke="#1A1A1A" stroke-width="7" fill="none"/>',
  },
  cricket: {
    bg: 'linear-gradient(160deg,#10275C,#1C3F8C 60%,#0B1C44)', ink: '#FF8A1F', tagline: 'Own the crease',
    icon: '<path d="m14 4 6 6-9 9-3-3-3 1 1-3-3-3Z"/><circle cx="18.5" cy="18.5" r="2"/>',
    art: '<rect x="70" y="-10" width="46" height="170" rx="12" transform="rotate(35 93 75)" fill="#F2D19B"/><rect x="86" y="140" width="16" height="60" rx="6" transform="rotate(35 93 75)" fill="#7A4A1E"/><circle cx="150" cy="150" r="36" fill="#D8262B"/><path d="M122 128q28 22 56 44" stroke="#fff" stroke-width="4" stroke-dasharray="6 5" fill="none"/>',
  },
  handball: {
    bg: 'linear-gradient(160deg,#C9281C,#EB4A2E 60%,#9E1B12)', ink: '#FFFFFF', tagline: 'Fast hands. Big goals.',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M5 7c4 2 10 2 14 0M5 17c4-2 10-2 14 0M12 3v18"/>',
    art: '<circle cx="100" cy="100" r="90" fill="#FFD23F"/><path d="M18 64c52 26 112 26 164 0M18 136c52-26 112-26 164 0M100 10v180" stroke="#1A1A1A" stroke-width="7" fill="none"/>',
  },
  basketball: {
    bg: 'linear-gradient(160deg,#1C1C28,#33334A 60%,#111118)', ink: '#FF8A1F', tagline: 'Shoot for the hoop',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3.5 3.5 3.5 9.3 0 12.8M18.4 5.6c-3.5 3.5-3.5 9.3 0 12.8"/>',
    art: '<circle cx="100" cy="100" r="90" fill="#F07B1D"/><path d="M10 100h180M100 10v180M36 36c36 36 36 92 0 128M164 36c-36 36-36 92 0 128" stroke="#1A1A1A" stroke-width="7" fill="none"/>',
  },
  throwball: {
    bg: 'linear-gradient(160deg,#5A2FD0,#7B4FF0 60%,#3F1FA0)', ink: '#FFE14D', tagline: 'Throw. Catch. Win.',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18M7 5c3 4 3 10 0 14M17 5c-3 4-3 10 0 14"/>',
    art: '<circle cx="100" cy="100" r="90" fill="#fff"/><path d="M100 10a90 90 0 0 1 0 180M46 28c32 44 32 100 0 144M154 28c-32 44-32 100 0 144" stroke="#5A2FD0" stroke-width="8" fill="none"/>',
  },
  khokho: {
    bg: 'linear-gradient(160deg,#0B7D7D,#12A3A0 60%,#085C5C)', ink: '#FFFFFF', tagline: 'Chase the champion',
    icon: '<circle cx="14" cy="4.5" r="2"/><path d="m8 21 3-6 3 2v4M10 9l4-2 3 3 3 1M14 7l-2 5-4 1-3-2"/>',
    art: '<circle cx="126" cy="36" r="20" fill="#FFE14D"/><path d="M60 196 88 132l30 20v44M78 80l40-20 30 30 30 10M118 60l-20 50-40 10-30-20" stroke="#FFE14D" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  },
  badminton: {
    bg: 'linear-gradient(160deg,#0E6E8C,#1495B8 60%,#0A4F66)', ink: '#FFE14D', tagline: 'Smash your way up',
    icon: '<path d="m4 20 4-4"/><path d="M8 16 10 9l7-5 3 3-5 7Z"/><path d="m10 9 5 5M13.5 6.5l4 4"/>',
    art: '<path d="M58 150 100 30l42 120Z" fill="#fff"/><path d="M79 90h42M68 122h64M100 30v120" stroke="#0E6E8C" stroke-width="5" fill="none"/><circle cx="100" cy="166" r="24" fill="#FFE14D"/>',
  },
  bddoubles: {
    bg: 'linear-gradient(160deg,#0E6E8C,#1495B8 60%,#0A4F66)', ink: '#FFE14D', tagline: 'Two rackets. One team.',
    icon: '<path d="m4 20 4-4"/><path d="M8 16 10 9l7-5 3 3-5 7Z"/><path d="m10 9 5 5M13.5 6.5l4 4"/>',
    art: '<path d="M58 150 100 30l42 120Z" fill="#fff"/><path d="M79 90h42M68 122h64M100 30v120" stroke="#0E6E8C" stroke-width="5" fill="none"/><circle cx="100" cy="166" r="24" fill="#FFE14D"/>',
  },
  tabletennis: {
    bg: 'linear-gradient(160deg,#B3261E,#D9412F 60%,#7F1A14)', ink: '#FFFFFF', tagline: 'Spin to win',
    icon: '<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5 5"/><circle cx="19" cy="5" r="1.6"/>',
    art: '<circle cx="88" cy="88" r="66" fill="#1A1A1A"/><circle cx="88" cy="88" r="58" fill="#F2F2F2"/><rect x="128" y="120" width="24" height="70" rx="9" transform="rotate(-45 140 155)" fill="#F2D19B"/><circle cx="166" cy="42" r="16" fill="#FFE14D"/>',
  },
  swimming: {
    bg: 'linear-gradient(160deg,#0B5FA5,#1C8BD8 60%,#08467A)', ink: '#FFFFFF', tagline: 'Make every lap count',
    icon: '<circle cx="16" cy="6" r="2"/><path d="m4 12 5-3 3 3 4-2"/><path d="M2 17c2 0 2-1.5 4-1.5S8 17 10 17s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/>',
    art: '<circle cx="140" cy="44" r="22" fill="#FFE14D"/><path d="m30 110 50-30 30 30 40-20" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M0 150c20 0 20-12 40-12s20 12 40 12 20-12 40-12 20 12 40 12 20-12 40-12M0 185c20 0 20-12 40-12s20 12 40 12 20-12 40-12 20 12 40 12 20-12 40-12" stroke="#fff" stroke-width="8" fill="none" opacity=".8"/>',
  },
  gymnastics: {
    bg: 'linear-gradient(160deg,#7A1F8C,#B23CC4 60%,#55146A)', ink: '#FFE14D', tagline: 'Balance. Power. Grace.',
    icon: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7v6M6 9l6 1 6-1M9 21l3-8 3 8"/>',
    art: '<circle cx="100" cy="40" r="20" fill="#FFE14D"/><path d="M100 64v60M40 80l60 14 60-14M66 190l34-66 34 66" stroke="#fff" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M10 196h180" stroke="#fff" stroke-width="6" opacity=".7"/>',
  },
  skating: {
    bg: 'linear-gradient(160deg,#0F6E5B,#18A086 60%,#0A4F41)', ink: '#FFE14D', tagline: 'Roll into the race',
    icon: '<path d="M6 4h6l1 8h5a2 2 0 0 1 2 2v1H5z"/><circle cx="8" cy="19" r="2"/><circle cx="16" cy="19" r="2"/>',
    art: '<path d="M50 30h50l8 70h44a14 14 0 0 1 14 14v10H40z" fill="#fff"/><circle cx="66" cy="160" r="20" fill="#FFE14D"/><circle cx="130" cy="160" r="20" fill="#FFE14D"/><path d="M10 196h180" stroke="#fff" stroke-width="6" opacity=".7"/>',
  },
  judo: {
    bg: 'linear-gradient(160deg,#1E3A8A,#3B5BDB 60%,#14286B)', ink: '#FFE14D', tagline: 'Grip. Throw. Win.',
    icon: '<circle cx="12" cy="5" r="2.2"/><path d="M8 21l2-7-3-3 5-3 5 3-3 3 2 7"/><path d="M7 11h10"/>',
    art: '<circle cx="100" cy="46" r="20" fill="#fff"/><path d="M60 190l20-70-26-26 46-26 46 26-26 26 20 70" fill="none" stroke="#fff" stroke-width="16" stroke-linejoin="round"/><path d="M52 96h96" stroke="#FFE14D" stroke-width="14" stroke-linecap="round"/>',
  },
  karate: {
    bg: 'linear-gradient(160deg,#7A1F1F,#C0392B 60%,#5A1414)', ink: '#FFE14D', tagline: 'Strike with focus',
    icon: '<circle cx="9" cy="5" r="2.2"/><path d="M9 8v6l-3 7M9 14l4 7M9 10l9-3"/>',
    art: '<circle cx="80" cy="44" r="20" fill="#fff"/><path d="M80 70v60l-30 60M80 130l36 60M80 90l90-34" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 110h44" stroke="#FFE14D" stroke-width="12" stroke-linecap="round"/>',
  },
  taekwondo: {
    bg: 'linear-gradient(160deg,#0B5E5A,#12968F 60%,#084542)', ink: '#FFE14D', tagline: 'Kick high. Stay sharp.',
    icon: '<circle cx="7" cy="5" r="2.2"/><path d="M7 8v6l-2 7M7 14l3 7M7 10l13 2"/>',
    art: '<circle cx="62" cy="44" r="20" fill="#fff"/><path d="M62 70v64l-20 56M62 134l26 56M62 96l118 14" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 118h44" stroke="#FFE14D" stroke-width="12" stroke-linecap="round"/>',
  },
  chess: {
    bg: 'linear-gradient(160deg,#2B2B2B,#4A4A4A 60%,#151515)', ink: '#FFE14D', tagline: 'Think. Move. Win.',
    icon: '<path d="M8 21h8M9 18h6l-1-6h2l-1-3h-6l-1 3h2zM10 9a2 2 0 1 1 4 0"/>',
    art: '<path d="M60 186h80M68 166h64l-10-56h18l-10-30H80L70 110h18z" fill="#fff"/><circle cx="100" cy="58" r="20" fill="#fff"/><rect x="20" y="186" width="160" height="10" rx="5" fill="#FFE14D"/>',
  },
  tration: {
    bg: 'linear-gradient(160deg,#5B2A86,#8E44C9 60%,#3F1D5E)', ink: '#FFE14D', tagline: 'Flip. Spin. Land.',
    icon: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7v6M8 10l4 3 4-3M9 21l3-8 3 8"/><path d="M4 21h16"/>',
    art: '<circle cx="100" cy="36" r="18" fill="#fff"/><path d="M100 60v56M70 84l30 32 30-32M78 176l22-60 22 60" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 188h140" stroke="#FFE14D" stroke-width="10" stroke-linecap="round"/>',
  },
  swimrelay: {
    bg: 'linear-gradient(160deg,#0E3A78,#1D5FB8 60%,#0A2A57)', ink: '#7FE3FF', tagline: 'Four lanes. One team.',
    icon: '<path d="M2 8c2 0 2-1.5 4-1.5S8 8 10 8s2-1.5 4-1.5S16 8 18 8s2-1.5 4-1.5"/><path d="M2 13c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/><path d="M2 18c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/>',
    art: '<rect x="10" y="40" width="180" height="26" rx="13" fill="#fff" opacity=".9"/><rect x="10" y="80" width="180" height="26" rx="13" fill="#7FE3FF"/><rect x="10" y="120" width="180" height="26" rx="13" fill="#fff" opacity=".9"/><rect x="10" y="160" width="180" height="26" rx="13" fill="#7FE3FF"/><circle cx="60" cy="53" r="9" fill="#0E3A78"/><circle cx="110" cy="93" r="9" fill="#0E3A78"/><circle cx="80" cy="133" r="9" fill="#0E3A78"/><circle cx="140" cy="173" r="9" fill="#0E3A78"/>',
  },
};

const RAW_EVENTS = [
  { id: 'fb-mum', sport: 'football', title: 'Inter-School Football Tournament', city: 'Mumbai, Maharashtra', address: 'Cooperage Football Ground, Colaba, Mumbai 400005', start: '2027-02-06', end: '2027-02-14', regBefore: '2027-01-20', fees: { U12: 5000, U14: 5500 }, gender: ['m', 'f'] },
  { id: 'fb-pune', open: true, sport: 'football', title: 'Monsoon Cup Open Football Tournament', city: 'Pune, Maharashtra', address: 'Balewadi Sports Complex, Pune 411045', start: '2026-12-05', end: '2026-12-13', regBefore: '2026-11-20', fees: { U16: 6500, U18: 6500, OPEN: 7500 }, gender: ['m'] },
  { id: 'cr-mum', sport: 'cricket', title: 'Inter-School Cricket Tournament', city: 'Mumbai, Maharashtra', address: 'Shivaji Park, Dadar West, Mumbai 400028', start: '2027-02-01', end: '2027-02-20', regBefore: '2027-01-15', fees: { U14: 8000, U16: 8500 }, gender: ['m'] },
  { id: 'cr-thane', sport: 'cricket', title: 'Girls Cricket Tournament Thane', city: 'Thane, Maharashtra', address: 'Dadoji Konddeo Stadium, Thane West 400601', start: '2027-01-08', end: '2027-01-18', regBefore: '2026-12-15', fees: { U14: 6000, U16: 6000, U18: 6500 }, gender: ['f'] },
  { id: 'hb-mum', sport: 'handball', title: 'Mumbai Schools Handball Tournament', city: 'Mumbai, Maharashtra', address: 'Andheri Sports Complex, Andheri West, Mumbai 400058', start: '2027-02-10', end: '2027-02-14', regBefore: '2027-01-25', fees: { U12: 3500, U14: 3500 }, gender: ['m', 'f'] },
  { id: 'hb-nsk', sport: 'handball', title: 'State Level Handball Tournament', city: 'Nashik, Maharashtra', address: 'Meenatai Thakare Stadium, Nashik 422002', start: '2027-01-15', end: '2027-01-19', regBefore: '2026-12-31', fees: { U16: 4500, U18: 4500 }, gender: ['m', 'f'] },
  { id: 'bb-mum', sport: 'basketball', title: 'Hoops Junior Basketball Tournament', city: 'Mumbai, Maharashtra', address: 'NSCI Dome, Worli, Mumbai 400018', start: '2027-02-13', end: '2027-02-17', regBefore: '2027-01-28', fees: { U10: 4000, U12: 4000 }, gender: ['m', 'f'] },
  { id: 'bb-mum2', sport: 'basketball', title: 'Inter-School Basketball Tournament', city: 'Mumbai, Maharashtra', address: 'Bombay Gymkhana, Fort, Mumbai 400001', start: '2027-01-10', end: '2027-01-20', regBefore: '2026-12-20', fees: { U14: 5500, U16: 6000 }, gender: ['m', 'f'] },
  { id: 'tb-mum', sport: 'throwball', title: 'Girls Inter-School Throwball Tournament', city: 'Mumbai, Maharashtra', address: 'Priyadarshini Park, Napean Sea Road, Mumbai 400006', start: '2026-12-10', end: '2026-12-13', regBefore: '2026-11-30', fees: { U12: 3000, U14: 3000, U16: 3500 }, gender: ['f'] },
  { id: 'tb-pune', open: true, sport: 'throwball', title: 'Pune Open Throwball Tournament', city: 'Pune, Maharashtra', address: 'Nehru Stadium, Swargate, Pune 411042', start: '2027-02-05', end: '2027-02-08', regBefore: '2027-01-20', fees: { U18: 3200, OPEN: 3800 }, gender: ['m', 'f'] },
  { id: 'kk-mum', sport: 'khokho', title: 'Kho-Kho Inter-School Tournament', city: 'Mumbai, Maharashtra', address: 'Mumbai University Ground, Kalina, Mumbai 400098', start: '2027-02-08', end: '2027-02-11', regBefore: '2027-01-22', fees: { U12: 2500, U14: 2500 }, gender: ['m', 'f'] },
  { id: 'kk-kop', sport: 'khokho', title: 'Maharashtra Schools Kho-Kho Tournament', city: 'Kolhapur, Maharashtra', address: 'Shahu Stadium, Kolhapur 416012', start: '2027-01-22', end: '2027-01-26', regBefore: '2027-01-05', fees: { U16: 2800, U18: 2800 }, gender: ['m', 'f'] },
  { id: 'bd-mum', sport: 'badminton', title: 'Inter-School Badminton Championship', city: 'Mumbai, Maharashtra', address: 'Goregaon Sports Club, Malad West, Mumbai 400064', start: '2027-02-20', end: '2027-02-22', regBefore: '2027-01-31', fees: { U10: 800, U12: 800, U14: 1000, U16: 1000 }, gender: ['m', 'f'] },
  { id: 'bdd-mum', sport: 'bddoubles', title: 'Inter-School Badminton Championship – Doubles', city: 'Mumbai, Maharashtra', address: 'Goregaon Sports Club, Malad West, Mumbai 400064', start: '2027-02-20', end: '2027-02-22', regBefore: '2027-01-31', fees: { U10: 1400, U12: 1400, U14: 1800, U16: 1800 }, gender: ['m', 'f'] },
  { id: 'bd-pune', sport: 'badminton', title: 'Pune Open Badminton Tournament', city: 'Pune, Maharashtra', address: 'Shiv Chhatrapati Sports Complex, Balewadi, Pune 411045', start: '2027-01-16', end: '2027-01-18', regBefore: '2027-01-02', fees: { U14: 900, U16: 900, U18: 1100 }, gender: ['m', 'f'] },
  { id: 'tt-mum', sport: 'tabletennis', title: 'Inter-School Table Tennis Championship', city: 'Mumbai, Maharashtra', address: 'Khar Gymkhana, Khar West, Mumbai 400052', start: '2026-12-05', end: '2026-12-07', regBefore: '2026-11-22', fees: { U10: 600, U12: 600, U14: 750 }, gender: ['m', 'f'] },
  { id: 'tt-thane', sport: 'tabletennis', title: 'Thane Schools Table Tennis Open', city: 'Thane, Maharashtra', address: 'Dadoji Konddeo Stadium, Thane West, Thane 400601', start: '2027-01-23', end: '2027-01-25', regBefore: '2027-01-09', fees: { U12: 650, U14: 650, U16: 800 }, gender: ['m', 'f'] },
  { id: 'sw-mum', sport: 'swimming', title: 'Inter-School Swimming Championship – Individual', city: 'Mumbai, Maharashtra', address: 'Andheri Sports Complex, Andheri West, Mumbai 400058', start: '2026-12-12', end: '2026-12-14', regBefore: '2026-11-28', fees: { U8: 0, U10: 0, U12: 0, U14: 0, U16: 0 }, gender: ['m', 'f'] },
  { id: 'gy-mum', sport: 'gymnastics', title: 'Inter-School Gymnastics Championship', city: 'Mumbai, Maharashtra', address: 'Shiv Chhatrapati Gymnasium, Andheri West, Mumbai 400058', start: '2027-01-29', end: '2027-01-31', regBefore: '2027-01-15', fees: { U8: 450, U10: 450, U12: 500, U14: 500 }, gender: ['m', 'f'] },
  { id: 'sk-pune', sport: 'skating', title: 'Pune Roller Skating Championship', city: 'Pune, Maharashtra', address: 'Balewadi Skating Rink, Balewadi, Pune 411045', start: '2027-02-12', end: '2027-02-14', regBefore: '2027-01-28', fees: { U8: 0, U10: 0, U12: 0, U14: 0, U16: 0 }, gender: ['m', 'f'] },
  { id: 'jd-mum', sport: 'judo', title: 'Inter-School Judo Championship', city: 'Mumbai, Maharashtra', address: 'Shiv Chhatrapati Sports Complex, Andheri West, Mumbai 400058', start: '2027-01-23', end: '2027-01-24', regBefore: '2027-01-08', fees: { U10: 700, U12: 700, U14: 900, U16: 900 }, gender: ['m', 'f'] },
  { id: 'kt-pune', sport: 'karate', title: 'Pune Schools Karate Championship', city: 'Pune, Maharashtra', address: 'Shiv Chhatrapati Sports Complex, Balewadi, Pune 411045', start: '2027-02-06', end: '2027-02-07', regBefore: '2027-01-22', fees: { U10: 600, U12: 600, U14: 800 }, gender: ['m', 'f'] },
  { id: 'tk-thane', sport: 'taekwondo', title: 'Thane Schools Taekwondo Championship', city: 'Thane, Maharashtra', address: 'Dadoji Konddeo Stadium, Thane West 400601', start: '2027-01-30', end: '2027-01-31', regBefore: '2027-01-15', fees: { U10: 650, U12: 650, U14: 850, U16: 850 }, gender: ['m', 'f'] },
  { id: 'ch-mum', sport: 'chess', title: 'Inter-School Rapid Chess Championship', city: 'Mumbai, Maharashtra', address: 'Bombay Gymkhana, Fort, Mumbai 400001', start: '2027-01-16', end: '2027-01-17', regBefore: '2027-01-02', fees: { U8: 500, U10: 500, U12: 500, U14: 600, U16: 600 }, gender: ['m', 'f'] },
  { id: 'tr-pune', sport: 'tration', title: 'Pune Schools TRATION Championship', city: 'Pune, Maharashtra', address: 'Shiv Chhatrapati Sports Complex, Balewadi, Pune 411045', start: '2027-02-20', end: '2027-02-21', regBefore: '2027-02-05', fees: { U10: 400, U12: 400, U14: 450, U16: 450 }, gender: ['m', 'f'] },
  { id: 'sr-mum', sport: 'swimrelay', title: 'Inter-School Swimming Championship – Relay', city: 'Mumbai, Maharashtra', address: 'Andheri Sports Complex, Andheri West, Mumbai 400058', start: '2026-12-12', end: '2026-12-14', regBefore: '2026-11-28', fees: { U10: 0, U12: 0, U14: 0, U16: 0 }, gender: ['m', 'f'] },
];

/* Extra venues per event. `only`: the variant combinations (gender-age) offered at that venue; default = all. */
const EXTRA_VENUES = {
  'fb-mum': [
    { name: "Neville D'Souza Turf – Bandra", city: 'Mumbai, Maharashtra', address: 'St Stanislaus High School, Hill Road, Bandra West, Mumbai 400050', only: ['m-U12', 'f-U12', 'x-U12'] },
    { name: 'Rustomjee Cambridge Ground – Dahisar', city: 'Mumbai, Maharashtra', address: 'Rustomjee Township, Dahisar East, Mumbai 400068', only: ['m-U14', 'f-U14', 'f-U16'] },
    { name: 'Father Agnel Sports Complex – Vashi', city: 'Navi Mumbai, Maharashtra', address: 'Sector 9A, Vashi, Navi Mumbai 400703', only: ['m-U12', 'm-U14', 'f-U12'] },
  ],
  'cr-mum': [{ name: 'Oval Maidan – Churchgate', city: 'Mumbai, Maharashtra', address: 'Oval Maidan, Churchgate, Mumbai 400020' }],
  'bb-mum': [{ name: 'Khar Gymkhana – Khar', city: 'Mumbai, Maharashtra', address: '16th Road, Khar West, Mumbai 400052', only: ['m-U10', 'f-U10', 'x-U12'] }],
  'kk-mum': [
    { name: 'Shivaji Park – Dadar', city: 'Mumbai, Maharashtra', address: 'Shivaji Park, Dadar West, Mumbai 400028' },
    { name: 'Thane Municipal Ground – Thane', city: 'Thane, Maharashtra', address: 'Near Talao Pali, Thane West 400601' },
  ],
  'tb-mum': [{ name: 'Goregaon Sports Club – Malad', city: 'Mumbai, Maharashtra', address: 'Link Road, Malad West, Mumbai 400064' }],
  'bd-mum': [{ name: 'NSCI Dome – Worli', city: 'Mumbai, Maharashtra', address: 'NSCI Dome, Worli, Mumbai 400018', only: ['m-U12', 'm-U14', 'f-U12', 'f-U14'] }],
  'sw-mum': [{ name: 'Mahatma Gandhi Swimming Pool – Dadar', city: 'Mumbai, Maharashtra', address: 'Shivaji Park, Dadar West, Mumbai 400028', only: ['m-U10', 'm-U12', 'f-U10', 'f-U12', 'x-U12'] }],
};

export const SPORT_INFO = {
  ...MDM_INFO,
  football: {
    about: 'A competitive inter-school football tournament that gives school teams real match experience. Teams play structured fixtures under qualified referees, building fitness, teamwork, discipline and confidence on the pitch.',
    format: 'Group stage in pools of four teams, followed by knockout rounds from the quarter-finals. Matches are 2 × 20 minutes for Under 12 and 2 × 25 minutes for older categories, played 7-a-side or 11-a-side depending on category.',
    rules: ['Players must wear shin guards and studs or turf shoes.', 'Rolling substitutions are allowed during a match.', 'Each team must bring one coach and a matching kit with numbered jerseys.'],
  },
  cricket: {
    about: 'A leather-ball cricket tournament for school teams, played on turf wickets with certified umpires. Players get competitive match exposure and scouting visibility from district selectors.',
    format: 'T20 format in the league stage, with the top two teams from each group advancing to the semi-finals. The final is a 30-over match.',
    rules: ['Teams must bring their own kit, including helmets and pads.', 'White clothing is required for the final.', 'A maximum of 15 players per squad, with 11 in the playing XI.'],
  },
  handball: {
    about: 'A fast-paced indoor handball tournament that builds speed, agility and quick decision-making. Matches are officiated by state-association referees.',
    format: 'Round-robin league in each group, followed by semi-finals and a final. Matches are 2 × 15 minutes with a 5-minute break.',
    rules: ['Non-marking indoor shoes are compulsory.', 'Seven players on court, with unlimited substitutions in the zone.', 'Resin is not allowed.'],
  },
  basketball: {
    about: 'An inter-school basketball league on indoor courts, with FIBA-style officiating. Teams build shooting, passing and defensive skills through competitive games.',
    format: 'League phase in groups, followed by playoffs for the top four teams. Games are 4 × 8 minutes for younger categories and 4 × 10 minutes for older ones.',
    rules: ['Ball size 5 for Under 12 and size 6 or 7 for older categories.', 'Five players on court, with up to 12 on the scoresheet.', 'Jewellery and hard accessories are not allowed on court.'],
  },
  throwball: {
    about: "A throwball meet that encourages participation, coordination and team spirit. It is ideal for schools building a competitive girls' or mixed sports programme.",
    format: 'Best-of-three sets to 15 points in the league stage, and best-of-five sets in the final.',
    rules: ['Nine players on court per team.', 'The ball must be caught and thrown with one hand.', 'Teams must report 30 minutes before their first match.'],
  },
  khokho: {
    about: 'A traditional Kho-Kho championship that tests speed, stamina and strategy. The tournament is run under Kho-Kho Federation of India rules with certified officials.',
    format: 'Knockout format with two innings of chasing and defending per team. Each turn lasts 7 minutes for Under 14 and 9 minutes for older categories.',
    rules: ['Twelve players per squad, with nine on the field.', 'Matches are played barefoot or in light canvas shoes.', 'Poles and court markings are provided by the organisers.'],
  },
  badminton: {
    about: 'An individual badminton championship for school players, played on synthetic indoor courts with certified line judges and umpires. Players gain ranked match experience across singles draws in each age category.',
    format: 'Knockout draws in each category. Matches are best of three games to 21 points (rally scoring), with seeding based on previous results where available.',
    rules: ['Non-marking court shoes are compulsory.', 'Feather shuttles are provided for semi-finals and finals; nylon shuttles for earlier rounds.', 'Players must report 30 minutes before their scheduled match.'],
  },
  bddoubles: {
    about: 'A doubles badminton championship for school pairs, played on synthetic indoor courts with certified line judges and umpires. Boys, girls and mixed pairs compete in each age category.',
    format: 'Knockout draws in each category. Matches are best of three games to 21 points (rally scoring); doubles service and court rules apply.',
    rules: ['Each pair is entered as one team by a Coach or Teacher; both players must be from the same school.', 'Mixed doubles pairs have one boy and one girl.', 'Non-marking court shoes are compulsory; pairs must report 30 minutes before their match.'],
  },
  tabletennis: {
    about: 'An individual table tennis tournament for school players, run on ITTF-approved tables with qualified umpires. Players build speed, spin control and match temperament in a competitive setting.',
    format: 'Group stage in pools of four, followed by knockout rounds. Matches are best of five games to 11 points.',
    rules: ['Players must bring an approved racket with red and black rubbers.', 'Non-marking indoor shoes are compulsory; white clothing is not allowed.', 'Balls (40+ plastic) are provided by the organisers.'],
  },
  swimming: {
    about: 'An inter-school swimming championship with individual events in every stroke. Races are held in an 8-lane, 25m pool with electronic timing and certified officials.',
    format: 'Timed finals: swimmers are seeded into heats by entry time, and places are decided on time across all heats. Each swimmer may enter several events in their age category.',
    rules: ['Swim caps and goggles are compulsory; full-body suits are not allowed.', 'Swimmers must report to the call room 20 minutes before their event.', 'A false start results in disqualification from that event.'],
  },
  gymnastics: {
    about: 'An inter-school gymnastics championship in artistic and rhythmic disciplines, judged by certified panels on difficulty and execution.',
    format: 'Each gymnast competes in one category: FX (Floor Exercise), SB (Series Bonus) or VT (Vault). Scores are difficulty plus execution; medals are awarded per category and age group.',
    rules: ['Leotards are compulsory; no jewellery on the floor.', 'Gymnasts must report 30 minutes before their rotation.', 'Coaches may not touch the apparatus during a routine.'],
  },
  skating: {
    about: 'A roller skating championship with races for Adjustable/Tenacity, Rubber Quads, Speed Quads and Fancy Inline skates, on a certified 100m rink.',
    format: 'Races run as heats and finals on time in each skate category and distance (100m, 200m, 300m, 500m). A skater may enter several distances and categories in their age group.',
    rules: ['Helmets, knee and elbow guards are compulsory.', 'Skaters must report 20 minutes before their heat.', 'Each skate category (Adjustable/Tenacity, Rubber Quads, Speed Quads, Fancy Inline) races separately.'],
  },
  judo: {
    about: 'An inter-school judo championship on certified tatami, with bouts in weight categories inside each age group so every judoka competes against players of similar size.',
    format: 'Knockout with repechage in each weight category. Bouts are 2 minutes (Under 12) or 3 minutes (older categories) with golden score on a tie.',
    rules: ['Official weigh-in on day 1; a judoka outside the registered weight category is moved to the matching category or cannot compete.', 'A clean white judogi with the correct belt is compulsory.', 'Nails trimmed and no jewellery on the mat.'],
  },
  karate: {
    about: 'A kumite karate championship for school students, with matches in weight categories inside each age group under WKF-style refereeing.',
    format: 'Knockout in each weight category; bouts of 1.5 minutes (Under 12) or 2 minutes, decided on points.',
    rules: ['Official weigh-in on day 1; a player outside the registered weight category is moved or cannot compete.', 'White karategi, mitts, mouth guard and shin guards are compulsory.', 'Contact rules for the age group are explained at the referees\' briefing.'],
  },
  taekwondo: {
    about: 'A World Taekwondo-style kyorugi (sparring) championship for school students, with bouts in weight categories inside each age group and electronic scoring.',
    format: 'Single-elimination in each weight category. Bouts are 3 rounds of 1 minute (Under 12) or 1.5 minutes, with a golden round on a tie.',
    rules: ['Official weigh-in on day 1; a player outside the registered weight category is moved or cannot compete.', 'Dobok, head guard, trunk protector, forearm, shin and groin guards are compulsory.', 'Kicks to the head are not allowed below Under 14.'],
  },
  chess: {
    about: 'An inter-school rapid chess championship with FIDE-rated arbiters. Players are paired by rating and score in each age category, so every round is a fair match.',
    format: 'Swiss system, 7 rounds of rapid chess (15 minutes + 10 seconds per move). Ties are broken by Buchholz and then Sonneborn–Berger.',
    rules: ['Each player\'s FIDE ranking is mandatory at registration.', 'Touch-move rule applies; mobile phones are not allowed in the playing hall.', 'Players must report 15 minutes before round 1.'],
  },
  tration: {
    about: 'A TRATION championship for school students, judged by certified panels. Each player competes in one category: FX (Floor Exercise), SB (Series Bonus) or VT (Vault).',
    format: 'Qualification round in each age group and category, with the top eight going to the final. Scores are the sum of difficulty and execution.',
    rules: ['Each player chooses one category: FX (Floor Exercise), SB (Series Bonus) or VT (Vault).', 'Competition attire as per the federation rules; no jewellery.', 'Players must report 30 minutes before their rotation.'],
  },
  swimrelay: {
    about: 'Relay races for school teams of four swimmers. Teams compete in freestyle and medley relays in each age category, with electronic timing and certified officials.',
    format: 'Timed finals in each relay. In the medley relay the order is backstroke, breaststroke, butterfly, then freestyle.',
    rules: ['Each relay team has exactly 4 swimmers from the same school.', 'Mixed relay teams must have 2 boys and 2 girls.', 'A swimmer may swim in more than one relay, but only once per relay team.'],
  },
};

/* School LOV (pan-India) – SAMPLE list, replace with MDM / API data. name and place are stored separately. */
export const SCHOOLS = [
  ['VIBGYOR', 'VIBGYOR Rise and High', 'Malad West', 'Mumbai'], ['VIBGYOR', 'VIBGYOR High', 'Goregaon West', 'Mumbai'],
  ['VIBGYOR', 'VIBGYOR Rise', 'Kandivali East', 'Mumbai'], ['VIBGYOR', 'VIBGYOR High', 'Borivali West', 'Mumbai'],
  ['VIBGYOR', 'VIBGYOR High', 'Thane West', 'Thane'], ['VIBGYOR', 'VIBGYOR High', 'Kharghar', 'Navi Mumbai'],
  ['VIBGYOR', 'VIBGYOR High', 'Balewadi', 'Pune'], ['VIBGYOR', 'VIBGYOR High', 'NIBM Road', 'Pune'],
  ['VIBGYOR', 'VIBGYOR High', 'Marathahalli', 'Bengaluru'], ['VIBGYOR', 'VIBGYOR High', 'Yelahanka', 'Bengaluru'],
  ['VIBGYOR', 'VIBGYOR High', 'Harlur', 'Bengaluru'], ['VIBGYOR', 'VIBGYOR High', 'Vadodara', 'Vadodara'],
  ['Ryan', 'Ryan International School', 'Malad West', 'Mumbai'], ['Ryan', 'Ryan International School', 'Kandivali East', 'Mumbai'],
  ['Ryan', 'Ryan International School', 'Chembur', 'Mumbai'], ['Ryan', 'Ryan International School', 'Kharghar', 'Navi Mumbai'],
  ['Ryan', 'Ryan International School', 'Nerul', 'Navi Mumbai'], ['Ryan', 'Ryan International School', 'Bavdhan', 'Pune'],
  ['Ryan', 'Ryan International School', 'Rohini', 'Delhi'], ['Ryan', 'Ryan International School', 'Sector 31', 'Noida'],
  ['Ryan', 'Ryan International School', 'Sector 40', 'Gurugram'], ['Ryan', 'Ryan International School', 'Mansarovar', 'Jaipur'],
  ['Ryan', 'Ryan International School', 'Yelahanka', 'Bengaluru'],
  ['Podar', 'Podar International School', 'Santacruz West', 'Mumbai'], ['Podar', 'Podar International School', 'Powai', 'Mumbai'],
  ['Podar', 'Podar International School', 'Nerul', 'Navi Mumbai'], ['Podar', 'Podar International School', 'Kalyan', 'Thane'],
  ['Podar', 'Podar International School', 'Ambernath', 'Thane'], ['Podar', 'Podar International School', 'Chinchwad', 'Pune'],
  ['Podar', 'Podar International School', 'Nashik', 'Nashik'], ['Podar', 'Podar International School', 'Nagpur', 'Nagpur'],
  ['Podar', 'Podar International School', 'Aurangabad', 'Aurangabad'], ['Podar', 'Podar International School', 'Ahmedabad', 'Ahmedabad'],
].map(([group, name, place, city], k) => ({ id: 's' + k, group, name, place, city }));

export const SCHOOL_GROUPS = { VIBGYOR: 'VIBGYOR Group of Schools', Ryan: 'Ryan International Schools', Podar: 'Podar International Schools' };

export const T_SHIRT_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

/*
 * HubbleHox (VIBGYOR school ERP) student records by ENR No. – demo data. Replace hubbleHox() in helpers.js with the
 * real API call. Only used when the registering school is a VIBGYOR school.
 */
export const HUBBLEHOX = {
  ENR1001: { name: 'Aarav Mehta', dob: '14/06/2019', gender: 'Male' },
  ENR1002: { name: 'Anaya Iyer', dob: '22/08/2019', gender: 'Female' },
  ENR1003: { name: 'Vivaan Rao', dob: '03/05/2017', gender: 'Male' },
  ENR1004: { name: 'Myra Kapoor', dob: '11/09/2017', gender: 'Female' },
  ENR1005: { name: 'Kabir Shah', dob: '19/07/2015', gender: 'Male' },
  ENR1006: { name: 'Siya Nair', dob: '27/04/2015', gender: 'Female' },
  ENR1007: { name: 'Arjun Desai', dob: '08/06/2013', gender: 'Male' },
  ENR1008: { name: 'Diya Kulkarni', dob: '15/10/2013', gender: 'Female' },
  ENR1009: { name: 'Reyansh Gupta', dob: '02/03/2011', gender: 'Male' },
  ENR1010: { name: 'Kiara Joshi', dob: '30/05/2011', gender: 'Female' },
};

/* Variant = gender (Boys / Girls / Boys & Girls) x age category. Optional feesByGender overrides fees per gender. */
export const GENDERS = { m: { label: 'Boys', who: 'Boys only' }, f: { label: 'Girls', who: 'Girls only' }, x: { label: 'Both', who: 'Mixed team (boys and girls)' } };

const FEES_BY_GENDER = {
  'fb-mum': { f: { U12: 4500, U14: 5000, U16: 5500 } },
  'bb-mum': { f: { U10: 3500, U12: 3500 }, x: { U12: 4500 } },
};

const ageLabelOf = (v) => AGE_GROUPS.find((g) => g.v === v).label;

/* Weight ranges for the single-select Weight (kg) list: duplicates removed, sorted by lower then upper limit.
   Value and label are the range, e.g. "44.1–48". */
function weightOptions(lov) {
  if (!lov) return null;
  const seen = new Set();
  return lov.filter(([a, b]) => !seen.has(a + '-' + b) && seen.add(a + '-' + b))
    .sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(([a, b]) => a + '–' + b);
}

const BUILT = RAW_EVENTS.map((e) => {
  const parts = e.address.split(',');
  const main = { name: parts[0] + ' – ' + parts[1].trim().replace(/ West| East/, ''), city: e.city, address: e.address };
  const gFees = FEES_BY_GENDER[e.id] || {};
  // Mixed (boys and girls together) is offered for team and individual sports, not for weight-category combat sports.
  const genders = e.gender.length > 1 && !MDM[e.sport].weights && !MDM[e.sport].weightLov ? [...e.gender, 'x'] : [...e.gender];
  const wsel = weightOptions(MDM[e.sport].weightLov);
  const variants = genders.flatMap((g) =>
    // Event sports (swimming, skating): each player row picks its event; eventSet names the event list.
    Object.entries(gFees[g] || e.fees).flatMap(([age, fee]) => {
      const base = { g, age, fee, label: GENDERS[g].label + ' › ' + ageLabelOf(age), eventSet: MDM[e.sport].swim === 'individual' ? MDM[e.sport].eventSet : null, cats: MDM[e.sport].categories || null, fide: !!MDM[e.sport].fide, wsel, evcats: EVENT_CATS[e.sport] || null };
      // Weight-category sports (Judo, Karate): one variant per weight class of the age group.
      const ws = MDM[e.sport].weights?.[age];
      return ws ? ws.map((wt, i) => ({ ...base, id: g + '-' + age + '-w' + (i + 1), wt, label: base.label + ' › ' + wt })) : [{ ...base, id: g + '-' + age }];
    })
  );
  // Each venue lists the variant combinations (e.g. "m-U12") it offers.
  const venues = [main, ...(EXTRA_VENUES[e.id] || [])].map(({ only, ...v }, k) => ({
    ...v,
    id: e.id + '-v' + (k + 1),
    variantIds: variants.filter((x) => !only || only.includes(x.id)).map((x) => x.id),
  }));
  return {
    ...e,
    venues,
    genders,
    variants,
    ages: [...new Set(variants.map((v) => v.age))],
    // Swimming: price is per event (individual) or per relay team, not per age category.
    minFee: MDM[e.sport].swim === 'individual' ? Math.min(...eventIdsOf(e.sport).map((id) => SWIM_EVENT[id].fee))
      : MDM[e.sport].swim === 'relay' ? Math.min(...RELAYS.map((r) => r.fee))
        : Math.min(...variants.map((v) => v.fee)),
  };
});

/* MDM-sheet activities come with their venues (each with its own dates) and variants already built. */
const FROM_SHEET = MDM_EVENTS.map(({ prebuilt, ...e }) => {
  const variants = prebuilt.variants.map((v) => ({ ...v, label: GENDERS[v.g].label + ' › ' + ageLabelOf(v.age), eventSet: null, cats: null, fide: false, wsel: null, evcats: EVENT_CATS[e.sport] || null }));
  return { ...e, venues: prebuilt.venues, genders: [...new Set(variants.map((v) => v.g))], variants, ages: [...new Set(variants.map((v) => v.age))], minFee: Math.min(...variants.map((v) => v.fee)) };
});

export const EVENTS = [...BUILT, ...FROM_SHEET];
