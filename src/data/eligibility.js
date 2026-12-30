/*
 * Competitions & Tournaments – eligibility backend (prototype). A real API owns these checks and runs them again on
 * submit and before payment; here they run in the browser against registrations kept in localStorage.
 *
 * Every player is identified by the school's G.R. No. / ENR No. / Roll No. (unique within a school). For each player
 * the checks are:
 *   1. G.R. / ENR No. – the same number always means the same student: name, date of birth and gender must match the
 *      school record (HubbleHox for VIBGYOR schools) and every earlier registration of that number.
 *   2. Age     – age on the first event day must fall inside the variant's age category.
 *   3. Weight  – weight sports: the weight must be one of the configured ranges (Judo) or inside the variant's class.
 *   4. Venue   – a student registers at one venue per tournament.
 *   5. Gender  – the student's gender must match the variant (Boys / Girls); Mixed doubles need one boy and one girl.
 *   Plus: a student is entered once per tournament – one team (team sports), one variant (individual sports) or
 *   once per event (event sports) – across this registration and earlier ones.
 * Replace checkPlayer / checkTeam / saveRegistration with the matching API calls.
 */
import { AGE_GROUPS, EVENTS, GENDERS, HUBBLEHOX, MDM, SWIM_EVENT } from './config.js';
import { ageLabel, ageOn, dobISO, fmt, wtRange } from '../utils/helpers.js';

const KEY = 'viva.registrations.v1';

/* Earlier (paid) registrations from other schools' coaches, so the checks have something to find in the demo. */
const SEED = [
  { id: 'OSE00000101', eventId: 'bd-mum', venueId: 'bd-mum-v1', school: 's23', players: [{ gr: 'GR2001', name: 'Rohan Desai', dob: '2013-03-12', gender: 'Male', variant: 'm-U14' }] },
  { id: 'OSE00000102', eventId: 'jd-mum', venueId: 'jd-mum-v1', school: 's23', players: [{ gr: 'GR2002', name: 'Isha Patel', dob: '2015-06-10', gender: 'Female', variant: 'f-U12', weight: '30.1–35' }] },
];

let db = (() => {
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && Array.isArray(x.regs)) return x; } catch { /* storage blocked */ }
  return { regs: SEED };
})();
const listeners = new Set();
const commit = (next) => {
  db = next;
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* storage blocked */ }
  listeners.forEach((f) => f(db.regs));
};
/** Re-read storage first, so a registration made in another tab is counted before this one is saved. */
export function refreshRegistrations() {
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && Array.isArray(x.regs)) db = x; } catch { /* storage blocked */ }
  return db.regs;
}
export const allRegistrations = () => db.regs;
/** Calls f(regs) after every change, in this tab or another one. Returns the unsubscribe function. */
export function onRegistrations(f) {
  const other = (e) => { if (e.key === KEY) f(refreshRegistrations()); };
  listeners.add(f); window.addEventListener('storage', other);
  return () => { listeners.delete(f); window.removeEventListener('storage', other); };
}
export const resetDemo = () => commit({ regs: SEED });

/** School key for G.R. numbers: listed school id, or the typed name for "Register now" schools. */
export const schoolKeyOf = (reg) => (reg.schoolPick === 'other' ? 'new:' + (reg.school?.otherSchool || '').trim().toLowerCase() : reg.schoolPick?.id || '');

const dmy = (iso) => fmt(iso);
const sameName = (a, b) => a.trim().toLowerCase().replace(/\s+/g, ' ') === b.trim().toLowerCase().replace(/\s+/g, ' ');
const variantName = (ev, id) => {
  const v = ev.variants.find((x) => x.id === id);
  return v ? `${GENDERS[v.g].label} ${ageLabel(v.age)}${v.wt ? ' · ' + v.wt : ''}` : id;
};
const venueName = (ev, id) => ev.venues.find((x) => x.id === id)?.name || id;

/** Earlier registrations of one student (same school + G.R.). */
function history(school, gr) {
  return db.regs.flatMap((r) => (r.school === school ? r.players.filter((p) => p.gr === gr).map((p) => ({ ...p, reg: r })) : []));
}

/**
 * Checks one player row. `o` = row values (rowVals), `ctx` = { ev, venue, v, school, draft } where draft lists the
 * other entries of this registration: [{ variant, gr }]; vibgyor = school uses HubbleHox. Returns [[field, message], …].
 */
export function checkPlayer(o, { ev, venue, v, school, vibgyor = false, draft = [] }) {
  const e = [];
  const s = MDM[ev.sport];
  const gr = (o.gr || '').trim().toUpperCase();
  const iso = dobISO(o.dob);
  const gender = v.g === 'x' ? o.gender : v.g === 'm' ? 'Male' : 'Female';
  if (!gr) return e;

  // 1. G.R. / ENR No. → the school record (HubbleHox) and earlier registrations must describe the same student.
  const hh = vibgyor ? HUBBLEHOX[gr] : null;
  if (hh) {
    if (o.name && !sameName(o.name, hh.name)) e.push(['name', `name does not match the school record for ${gr} (${hh.name})`]);
    if (iso && dobISO(hh.dob) !== iso) e.push(['dob', `date of birth does not match the school record for ${gr} (${hh.dob})`]);
    if (hh.gender !== gender && v.g !== 'x') e.push(['gr', `${gr} is a ${hh.gender.toLowerCase()} student in the school record and cannot play in ${GENDERS[v.g].label}`]);
  }
  const past = history(school, gr);
  const first = past[0];
  if (first) {
    if (o.name && !sameName(o.name, first.name)) e.push(['name', `${gr} is already registered as ${first.name}; the same G.R./ENR No. must be the same student`]);
    if (iso && first.dob !== iso) e.push(['dob', `${gr} is already registered with date of birth ${dmy(first.dob)}`]);
    if (first.gender && gender && first.gender !== gender) e.push(['gr', `${gr} is already registered as ${first.gender.toLowerCase()}`]);
  }

  // 2. Age on the first event day must fit the variant's category (server copy of the form rule).
  if (iso) {
    const g = AGE_GROUPS.find((x) => x.v === v.age), a = ageOn(iso, ev.start);
    if ((g.min != null && a < g.min) || (g.max !== null && a >= g.max)) e.push(['dob', `age on ${fmt(ev.start)} is ${a}, not eligible for ${g.label}`]);
  }

  // 3. Weight: one of the configured ranges (Judo) or inside the variant's weight class.
  if (v.wsel && o.weight && !v.wsel.includes(o.weight)) e.push(['weight', `${o.weight} kg is not a weight range of this tournament`]);
  if (v.wt && o.weight) {
    const [lo, hi] = wtRange(v.wt), w = Number(o.weight);
    if (w < lo || w > hi) e.push(['weight', `weight ${o.weight} kg is not eligible for the ${v.wt} category`]);
  }

  // 5. Gender: the student's gender must match the variant.
  if (v.g !== 'x' && o.gender && o.gender !== gender) e.push(['gender', `only ${gender.toLowerCase()} players can register in ${GENDERS[v.g].label}`]);

  // 4. Venue + once per tournament (earlier registrations).
  const here = past.filter((p) => p.reg.eventId === ev.id);
  const otherVenue = here.find((p) => p.reg.venueId !== venue.id);
  if (otherVenue) e.push(['gr', `${gr} is already registered at ${venueName(ev, otherVenue.reg.venueId)}; a player can register at only one venue per tournament`]);
  else if (v.eventSet) {
    const evs = (o.event || '').split(',').filter(Boolean);
    const dup = here.find((p) => (p.events || []).some((id) => evs.includes(id)));
    if (dup) e.push(['gr', `${gr} is already registered for ${SWIM_EVENT[dup.events.find((id) => evs.includes(id))].label}`]);
  } else if (here.length && !s.swim) e.push(['gr', `${gr} is already registered in this tournament (${variantName(ev, here[0].variant)})`]);

  // Once per tournament within this registration: one team / one variant (event sports: per variant is fine).
  if (!v.eventSet) {
    const twin = draft.find((d) => d.gr === gr && d.variant !== v.id);
    if (twin) e.push(['gr', `${gr} is also entered in ${variantName(ev, twin.variant)}; a player can be entered in only one ${s.individual ? 'category' : 'team'} per tournament`]);
  }
  return e;
}

/** Pairs that may be any two people: a grandparent and grandchild, and twins. */
const ANY_PAIR = ['mdm-look-alike', 'mdm-double-trouble'];
/** Team-level rule: a mixed pair needs one male and one female. Returns a message or null. */
export function checkTeam(ev, v, players) {
  const s = MDM[ev.sport];
  if (v.g !== 'x' || ANY_PAIR.includes(ev.sport) || s.individual || s.swim || s.min !== 2 || s.max !== 2 || players.length !== 2) return null;
  const gs = players.map((p) => p.gender);
  return gs.includes('Male') && gs.includes('Female') ? null : 'A mixed pair needs one male and one female.';
}

/**
 * Store a registration (payload from the registration page) so later registrations are checked against it.
 * booking: who booked it and how it was paid – { owner, status: 'confirmed' | 'pending', gateway, method, link } –
 * so the coach / parent sees it in My Bookings.
 */
export function saveRegistration(payload, school, booking = {}) {
  const rows = payload.relayTeams
    ? payload.relayTeams.flatMap((t) => t.swimmers.map((p) => ({ ...p, variant: t.variant })))
    : payload.variants.flatMap((x) => x.players.map((p) => ({ ...p, variant: x.variant })));
  const players = rows.map((p) => ({
    gr: p.grNo, name: p.fullName, dob: p.dob, gender: p.gender, variant: p.variant,
    ...(p.weightCategory ? { weight: p.weightCategory.replace(' kg', '') } : {}), ...(p.events ? { events: p.events.map((x) => x.id) } : {}),
  }));
  const entries = payload.relayTeams ? payload.relayTeams.map((t) => t.variant) : payload.variants.map((x) => x.variant);
  commit({ regs: [{
    id: payload.payment.ref, eventId: payload.eventId, venueId: payload.venueId, school, players,
    schoolName: payload.school.name, total: payload.total, entries, bookedOn: payload.submittedAt.slice(0, 10), ...booking,
  }, ...db.regs] });
}

/** Registrations booked by this account (newest first), for My Bookings. */
export const registrationsOf = (owner) => db.regs.filter((r) => owner && r.owner === owner);

/** A payment-link registration is paid: confirm it. */
export function markRegistrationPaid(id, pay) {
  commit({ regs: db.regs.map((r) => (r.id === id ? { ...r, status: 'confirmed', gateway: pay.gateway, method: pay.method, paidOn: new Date().toISOString().slice(0, 10) } : r)) });
}

export const eventById = (id) => EVENTS.find((e) => e.id === id);
