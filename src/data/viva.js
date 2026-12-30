/*
 * VIVA business rules and master data that sit on top of the shared activity data (config.js / mdmActivities.js).
 * Everything marked SAMPLE is a placeholder for the business or a backend to replace; nothing else needs to change.
 */
import { AGE_GROUPS, EVENTS, MDM, SPORT_INFO, SPORT_STYLE } from './config.js';
import { fmt, ymd } from '../utils/helpers.js';

/* ---------- The seven VIVA programmes (one colour of the spectrum each) ---------- */
export const PROGRAMMES = [
  { id: 'sports', name: 'Viva Sports', color: '#9B6BFF', icon: 'trophy', line: 'Inter-school tournaments across team, racquet, combat and water sports.' },
  { id: 'junior-stars', name: 'Junior Stars Ensemble', color: '#6C7BFF', icon: 'star', line: 'First competitions for the youngest entrants.' },
  { id: 'stars', name: 'Stars Ensemble', color: '#35B4FF', icon: 'mic', line: 'Dance, drama, music and fashion for confident performers.' },
  { id: 'workshops', name: 'Workshops & Competitions', color: '#33CE8F', icon: 'bulb', line: 'Quizzes, pitches, art, photography and ideas against the clock.' },
  { id: 'family', name: 'Family Fiesta', color: '#FFD447', icon: 'family', line: 'Events for parents and grandparents.' },
  { id: 'vivathon', name: 'Vivathon', color: '#FF9440', icon: 'run', line: 'The community run.' },
  { id: 'junior-champs', name: 'Junior Championship', color: '#FF5C77', icon: 'ball', line: 'Grade I to III leagues with smaller teams and simpler rules.' },
];
export const PROGRAMME = Object.fromEntries(PROGRAMMES.map((p) => [p.id, p]));

const FAMILY = ['golden-voices', 'heritage-showcase', 'look-alike', 'viva-dance-league', 'retro-antakshari', 'timeless-walk', 'poetry-shayari', 'le-chef', 'mr-and-ms'];
const JUNIOR_STARS = ['little-stars', 'retro-star', 'fancy-dress', 'my-toy', 'tales-and', 'style-walk-viva-vogue-ind', 'little-cupcake', 'double-trouble'];
const STARS = ['style-walk-viva-vogue-grp', 'viva-talent', 'silent-expressions', 'street-stories', 'beatboxing', 'battle-of-bands', 'haute-couture', 'improve-challenge', 'reel-fest'];
const programmeOf = (sport) => {
  const k = sport.replace(/^mdm-/, '');
  const starts = (list) => list.some((x) => k.startsWith(x));
  if (!sport.startsWith('mdm-') || k === 'fencing' || k === 'pickle-ball') return 'sports';
  if (k.startsWith('junior-champs')) return 'junior-champs';
  return starts(FAMILY) ? 'family' : starts(JUNIOR_STARS) ? 'junior-stars' : starts(STARS) ? 'stars' : 'workshops';
};

const THEME = [
  [/talent|retro-star|mr-and-ms|little-stars/, 'star'], [/golden|beatbox|antakshari|bands/, 'mic'], [/dance/, 'dance'],
  [/style|haute|timeless|fancy|look-alike|double/, 'mask'], [/chef|cupcake/, 'chef'], [/poster|trash/, 'brush'], [/lens|reel/, 'camera'],
  [/memory|quiz/, 'bulb'], [/shark|hackathon/, 'rocket'], [/spell|poetry|tales|toy|debate/, 'book'], [/mime|nukkad|improve|heritage/, 'mask'],
];
export const iconOf = (sport) => (sport.startsWith('mdm-') && !/fencing|pickle|junior-champs/.test(sport) ? (THEME.find(([re]) => re.test(sport)) || [])[1] || 'star' : null);
export const sportIcon = (sport) => {
  const base = { 'mdm-junior-champs-handball': 'handball', 'mdm-junior-champs-football': 'football', 'mdm-junior-champs-basketball': 'basketball', 'mdm-junior-champs-box-cricket': 'cricket', 'mdm-pickle-ball': 'tabletennis' }[sport] || sport;
  return SPORT_STYLE[base].icon;
};

/* ---------- Season dates ----------
 * SAMPLE: several dates in the sheet are already over. While DEMO_KEEP_OPEN is on, a venue whose registration has
 * closed moves forward in 4-week steps until it is open again, so every activity's flow can be tried.
 * Set it to false to use the sheet dates exactly as supplied. */
export const DEMO_KEEP_OPEN = true;
const today = () => ymd(new Date());
const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
function shiftOf(reg) {
  let n = 0;
  while (DEMO_KEEP_OPEN && addDays(reg, n) <= addDays(today(), 2)) n += 28;
  return n;
}

/* Activities whose sheet description belongs to another activity: neutral copy until the business supplies the text. */
const COPY_FIX = {
  'mdm-battle-of-bands': 'School bands of four to six play live for the crowd and the jury.',
  'mdm-retro-antakshari': 'Teams trade retro film songs in the classic last-letter singing game.',
  'mdm-debate-slam-speak-your-mind': 'Pairs argue for and against a motion in front of the judges.',
};
/* Activities held online. Add an activity's id (the last part of its page address, e.g. 'mdm-quiz-league') to list it as
 * Online on the Events page, its card and its own page. The supplied sheet has a venue for every activity, so none is online yet. */
const ONLINE = [];
export const MODES = { offline: 'Offline', online: 'Online' };
const clean = (list) => (list || []).filter((r) => !/^rules:?$/i.test(r.trim()));

/** Every VIVA activity with its programme, flow and dated venues. */
export const ACTIVITIES = EVENTS.map((e) => {
  const lookAlike = e.sport === 'mdm-look-alike';
  const venues = e.venues.map((v) => {
    const reg = v.regBefore || e.regBefore, n = shiftOf(reg);
    return { ...v, start: addDays(v.start || e.start, n), end: addDays(v.end || e.end, n), regBefore: addDays(reg, n), time: v.time || null };
  }).sort((a, b) => a.start.localeCompare(b.start));
  const info = SPORT_INFO[e.sport] || {};
  // Look Alike is for a grandparent and a grandchild, so both of its bands accept the whole age range.
  const variants = lookAlike ? e.variants.map((v) => ({ ...v, age: 'A2-80' })) : e.variants;
  return {
    ...e, venues, variants, open: e.open || lookAlike,
    start: venues[0].start, end: venues.map((v) => v.end).sort().pop(), regBefore: venues.map((v) => v.regBefore).sort().pop(),
    programme: programmeOf(e.sport), kind: kindOf(e), mode: ONLINE.includes(e.id) ? 'online' : 'offline',
    about: COPY_FIX[e.sport] || info.about || '', format: COPY_FIX[e.sport] ? '' : info.format || '', rules: COPY_FIX[e.sport] ? [] : clean(info.rules),
  };
});
/** When a venue's event begins (India time). Venues without a time yet count from the start of the day. */
export function startsAt(v) {
  const m = /^(\d{1,2}):(\d{2}) ?(AM|PM)/i.exec(v.time || '');
  const h = m ? (m[1] % 12) + (/pm/i.test(m[3]) ? 12 : 0) : 0;
  return Date.parse(`${v.start}T${String(h).padStart(2, '0')}:${m ? m[2] : '00'}:00+05:30`);
}
/** The first event still to begin, from every programme and venue: { a, v, at }, or undefined. */
export const nextEvent = (now = Date.now()) => ACTIVITIES.flatMap((a) => a.venues.map((v) => ({ a, v, at: startsAt(v) }))).filter((x) => x.at > now).sort((x, y) => x.at - y.at)[0];
export const activityById = (id) => ACTIVITIES.find((a) => a.id === id);

/* ---------- Flow per kind of activity ----------
 * scenes: order of the registration. 'choose' is shown when one person registers; coaches set it per participant. */
function kindOf(e) {
  const s = MDM[e.sport];
  if (s.swim === 'relay') return 'relay';
  if (s.eventSet) return 'lanes';
  if (s.weightLov) return 'combat';
  if (s.categories) return 'apparatus';
  if (s.fide) return 'chess';
  if (!s.individual) return s.min === 2 && s.max === 2 ? 'pair' : programmeOf(e.sport) === 'sports' || /junior-champs/.test(e.sport) ? 'squad' : 'troupe';
  return programmeOf(e.sport) === 'sports' ? 'player' : 'solo';
}
export const FLOWS = {
  squad: { scenes: ['where', 'who', 'people', 'review'], person: 'player', people: 'Build your squad', where: 'Pick the ground', how: 'Pick a ground and age group, add your school, then fill the squad sheet position by position.' },
  troupe: { scenes: ['who', 'where', 'people', 'review'], person: 'member', people: 'Assemble the troupe', where: 'Pick your stage', how: 'Add your school, pick a stage, then put the troupe together with a role for each member.' },
  pair: { scenes: ['where', 'who', 'people', 'review'], person: 'partner', people: 'Name the two of you', where: 'Pick where you pair up', how: 'Pick a venue, add your school, then enter both partners.' },
  relay: { scenes: ['where', 'who', 'people', 'review'], person: 'swimmer', people: 'Set the swim order', where: 'Pick the pool and relays', how: 'Pick the pool and the relays you are entering, then put four swimmers in order.' },
  lanes: { scenes: ['where', 'choose', 'who', 'people', 'review'], person: 'participant', people: 'Who is racing?', where: 'Pick the venue', choose: 'Pick your races', how: 'Pick a venue, choose one or more races, then tell us who is racing.' },
  combat: { scenes: ['where', 'choose', 'who', 'people', 'review'], person: 'athlete', people: 'Who is competing?', where: 'Pick the arena', choose: 'Find your weight range', how: 'Pick an arena and age group, find your weight range, then add the athlete.' },
  apparatus: { scenes: ['where', 'choose', 'who', 'people', 'review'], person: 'gymnast', people: 'Who is performing?', where: 'Pick the arena', choose: 'Choose your apparatus', how: 'Pick an arena, choose an apparatus, then add the gymnast.' },
  chess: { scenes: ['who', 'where', 'choose', 'people', 'review'], person: 'player', people: 'Who is at the board?', where: 'Pick the hall', choose: 'Enter your FIDE ranking', how: 'Add your school, pick the hall, and enter a FIDE ranking for each player.' },
  player: { scenes: ['who', 'where', 'people', 'review'], person: 'player', people: 'Who is playing?', where: 'Pick the court', how: 'Add your school, pick a court and age group, then enter the player.' },
  solo: { scenes: ['who', 'where', 'choose', 'people', 'review'], person: 'performer', people: 'Who is performing?', where: 'Pick your stage', choose: 'What are you bringing?', how: 'Tell us who is taking part, pick a stage, choose what you are bringing, then add the performer.' },
};

/* ---------- Eligibility: by age, by grade, or open to all ---------- */
const bandType = (age) => (age === 'A2-80' ? 'all' : /^G/.test(age) ? 'grade' : 'age');
export const eligibilityTypes = (a) => [...new Set(a.variants.map((v) => bandType(v.age)))];
const order = AGE_GROUPS.map((g) => g.v);
export function bandText(a) {
  const ages = [...new Set(a.variants.map((v) => v.age))].sort((x, y) => order.indexOf(x) - order.indexOf(y));
  const gs = ages.filter((x) => bandType(x) === 'grade').map((x) => AGE_GROUPS.find((g) => g.v === x).label.split(' – '));
  const rest = ages.filter((x) => bandType(x) === 'age').map((x) => AGE_GROUPS.find((g) => g.v === x).label);
  const out = [];
  if (gs.length) {
    const lo = gs.map((g) => g[0]).sort((x, y) => gradeNo(x) - gradeNo(y))[0], hi = gs.map((g) => g[g.length - 1]).sort((x, y) => gradeNo(y) - gradeNo(x))[0];
    out.push(lo === hi ? lo : `${lo} to ${hi}`);
  }
  if (ages.some((x) => bandType(x) === 'all')) out.push('Open to all ages');
  else if (rest.length) {
    const adult = ages.filter((x) => /^A/.test(x)).map((x) => AGE_GROUPS.find((g) => g.v === x));
    const young = ages.filter((x) => bandType(x) === 'age' && !/^A/.test(x)).map((x) => (x === 'OPEN' ? '18 and over' : AGE_GROUPS.find((g) => g.v === x).label));
    if (young.length) out.push(young.length > 1 ? `${young[0]} to ${young[young.length - 1].replace('Under', 'under')}` : young[0]);
    if (adult.length) out.push(`Age ${Math.min(...adult.map((g) => g.min))} to ${Math.max(...adult.map((g) => g.max)) - 1}`);
  }
  return out.join(', ');
}
const ROMAN = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 };
const gradeNo = (t) => ({ Playschool: -4, Nursery: -3, 'Jr.KG': -2, 'Sr.KG': -1 }[t] ?? ROMAN[t.replace('Grade ', '')] ?? 0);
export const GRADES = ['Playschool', 'Nursery', 'Jr.KG', 'Sr.KG', ...Object.keys(ROMAN).map((r) => 'Grade ' + r)];
/** Does an activity accept this grade name / this age in years? */
export const fitsGrade = (a, grade) => a.variants.some((v) => {
  if (bandType(v.age) !== 'grade') return false;
  const p = AGE_GROUPS.find((g) => g.v === v.age).label.split(' – ');
  return gradeNo(grade) >= gradeNo(p[0]) && gradeNo(grade) <= gradeNo(p[p.length - 1]);
});
export const fitsAge = (a, n) => a.variants.some((v) => {
  const g = AGE_GROUPS.find((x) => x.v === v.age);
  return bandType(v.age) !== 'grade' && n >= (g.min ?? 0) && (g.max === null || n < g.max);
});

/* ---------- Parent + child: a Parent can enter together with one child ----------
 * Applies to individual stage and workshop activities with grade bands. SAMPLE rule – confirm the list of activities. */
export const allowsDuo = (a) => a.kind === 'solo' && a.variants.some((v) => bandType(v.age) === 'grade');
export const duoVariant = (v) => bandType(v.age) === 'grade';

/* ---------- Offers: early, standard and extended bird ----------
 * Windows count back from the venue's last registration date. SAMPLE percentages and days. */
export const OFFERS = [
  { id: 'early', name: 'Early bird', off: 15, until: 21 },
  { id: 'standard', name: 'Standard bird', off: 5, until: 7 },
  { id: 'extended', name: 'Extended bird', off: 0, until: 0 },
];
/** The offer running today at a venue: { …offer, lastDay } or null when registration is closed. */
export function offerFor(venue, on = today()) {
  for (const o of OFFERS) {
    const lastDay = addDays(venue.regBefore, -o.until);
    if (on <= lastDay) return { ...o, lastDay };
  }
  return null;
}
export const offerWindows = (venue) => OFFERS.map((o) => ({ ...o, lastDay: addDays(venue.regBefore, -o.until) }));
export const afterOffer = (amount, offer) => Math.round(amount * (1 - (offer?.off || 0) / 100));
export const offerText = (o) => (o.off ? `${o.off}% off until ${fmt(o.lastDay)}` : `Full fee until ${fmt(o.lastDay)}`);

/* ---------- Seats: same rule as the Tours programme ----------
 * Each category at a venue has Total seats and a Display threshold. While more seats than the threshold remain, only the
 * threshold is shown ("25 seats available"); from the threshold down the true count shows; at 0 registration stops.
 * Only confirmed registrations take seats. Teams take one team place. SAMPLE totals and starting counts. */
const hash = (t) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 1000; };
export function seatPlan(a, venue, v) {
  const team = !MDM[a.sport].individual;
  const total = team ? 16 : 100, threshold = team ? 6 : 25;
  const h = hash(venue.id + v.id);
  const left = h < 50 ? 0 : h < 400 ? 1 + (h % threshold) : threshold + 1 + (h % (total - threshold));
  return { total, threshold, left, unit: team ? 'team place' : 'seat' };
}
export function seatsFor(a, venue, v, regs) {
  const p = seatPlan(a, venue, v);
  const used = regs.reduce((n, r) => n + (r.venueId === venue.id && r.status === 'confirmed' ? r.seats?.[v.id] || 0 : 0), 0);
  const left = Math.max(0, p.left - used);
  const shown = Math.min(left, p.threshold);
  return { ...p, left, shown, soldOut: left === 0, live: left <= p.threshold, text: left === 0 ? 'Sold out' : `${shown} ${p.unit}${shown === 1 ? '' : 's'} ${left > p.threshold ? 'available' : 'left'}` };
}

/** Which photo stands for an activity, and for a whole programme. Stand-ins until Viva supplies its own. */
const PHOTOS = {
  football: 'football', cricket: 'cricket', basketball: 'basketball', throwball: 'net', badminton: 'badminton', bddoubles: 'badminton', tabletennis: 'tabletennis', swimming: 'swimming', swimrelay: 'swimming', tration: 'gymnastics',
  gymnastics: 'gymnastics', judo: 'martial', karate: 'martial', taekwondo: 'martial', chess: 'chess', 'mdm-pickle-ball': 'court', 'mdm-junior-champs-football': 'pitch', 'mdm-junior-champs-box-cricket': 'cricket', 'mdm-junior-champs-basketball': 'basketball',
};
const BY_NAME = [[/cupcake|chef/, 'cupcake'], [/voices|antakshari|poetry|beatbox|debate/, 'mic']];
/* Crops of Viva's own banner artwork. */
const CROPS = [
  [/^karate/, 'karate'], [/taekwondo/, 'taekwondo'], [/handball/, 'handball'], [/skating/, 'skating'],
  [/dance|heritage|talent|improve|retro-star/, 'dance'], [/style|haute|fancy|little-stars|double/, 'style'], [/creative|lens/, 'paint'],
  [/trash|toy|hackathon|shark|tales/, 'robot'], [/look-alike|mr-and-ms|timeless/, 'family'],
];
/** Picture for an activity: Viva's own artwork where it shows that activity, otherwise the stand-in photo. */
export function pictureOf(a) {
  const own = CROPS.find(([r]) => r.test(a.sport));
  if (own) return `/viva/act-${own[1]}.webp`;
  const sporty = a.programme === 'sports' || a.programme === 'junior-champs';
  return `/photos/${PHOTOS[a.sport] || (sporty ? 'track' : BY_NAME.find(([r]) => r.test(a.sport))?.[1]) || (/memory|quiz|spell/.test(a.sport) ? 'chess' : 'stage')}.webp`;
}
