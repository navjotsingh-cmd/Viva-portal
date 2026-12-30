import { MDM, RELAY, RELAYS, SWIM_EVENT } from '../data/config.js';
import { countRows, emptyRow, isVibgyorSchool, rowErrors, rowFilled, rowVals, rules } from './helpers.js';
import { checkPlayer, checkTeam, schoolKeyOf } from '../data/eligibility.js';

export const EMPTY_SCHOOL = { school: '', place: '', otherSchool: '', address: '', spoc: '', spocPhone: '', spocEmail: '' };

/* School section fields in DOM order: [id, rule]. */
export const SCHOOL_FIELDS = [
  ['school', 'school'], ['otherSchool', 'required'],
  ['address', 'address'], ['spoc', 'name'], ['spocPhone', 'phone'], ['spocEmail', 'email'],
];
export const COACH_FIELDS = [['name', 'name'], ['email', 'email'], ['phone', 'phone']];

/*
 * Registration wizard steps. Variants (gender × age) are picked on the detail page, so most programmes need 3 steps.
 * Swimming relay picks its relays under the variants on the detail page (no Relays step). Event sports (swimming, skating) pick each player's event
 * in the player table, so they have no separate Events step.
 */
const STEP_LABELS = { school: 'School details', events: 'Events', relays: 'Relays', players: 'Player details', review: 'Review & register' };
export function stepsFor(ev) {
  const swim = MDM[ev.sport].swim;
  // Swimming relay: relays are chosen under the variants on the detail page, so every activity has 3 steps.
  const keys = ['school', 'players', 'review'];
  return keys.map((key) => ({ key, label: STEP_LABELS[key] }));
}

export const EMPTY_COACH = { name: '', email: '', phone: '' };

export const newVariantState = (max) => ({
  rows: Array.from({ length: max }, emptyRow),
  bad: {},          // { "row:col": true }
  declared: false,
  declInvalid: false,
  msgs: [],
  bulk: null,       // { msg, ok }
  done: false,
});

/**
 * Build (or keep) registration state for this event / venue / variant combinations (e.g. ["m-U12", "f-U14"]),
 * all chosen on the detail page. Player forms live in `vs`, keyed by variant id, so going back to
 * change the selection keeps what was typed for variants that are still selected.
 */
export function initReg(ev, venue, variantIds, prev, relayPicks = null) {
  const relayKey = relayPicks ? Object.entries(relayPicks).map(([v, list]) => v + '.' + list.join('.')).join(',') : '';
  const key = ev.id + '|' + venue.id + '|' + variantIds.join(',') + (relayKey ? '|' + relayKey : '');
  if (prev && prev.key === key) return prev; // keep what was typed
  const sameEvent = prev && prev.ev.id === ev.id;
  const sameVenue = sameEvent && prev.venue.id === venue.id;
  const selected = ev.variants.map((v) => v.id).filter((id) => variantIds.includes(id));
  return {
    key, ev, venue,
    genders: ev.genders.filter((g) => selected.some((id) => id.startsWith(g + '-'))),
    step: 0,
    maxStep: sameEvent ? Math.min(prev.maxStep, 1) : 0,
    school: sameEvent ? prev.school : EMPTY_SCHOOL,
    schoolPick: sameEvent ? prev.schoolPick : null,
    schoolInvalid: sameEvent ? prev.schoolInvalid : {},
    // One coach for the whole registration (captured above the age-category sections).
    coach: sameEvent ? prev.coach : EMPTY_COACH,
    coachInvalid: sameEvent ? prev.coachInvalid : {},
    selected,
    vs: sameVenue ? prev.vs : {},
    // Swimming: events picked per age category in step 2 ({ "m-U12": ["fr50", "bk50"] } or relay ids ["free", "medley"]).
    // Swimming relay: the relays come from the detail page (?r=); each (variant, relay) gets a team of 4.
    events: relayPicks || (sameVenue ? prev.events : {}),
    relayTeams: withRelayTeams(sameVenue ? prev.relayTeams : {}, relayPicks), // { "m-U12|free": { swimmers: [4 rows], bad, msgs } }
    sharedDeclared: false,   // one declaration for all tables (swimming)
    sharedDeclInvalid: false,
    catInvalid: false,
    open: null, // category id of the open player form
  };
}

/** Team sports show every allowed row; individual sports start with one row and grow with "Add more". */
export const emptyVariantState = (ev) => newVariantState(MDM[ev.sport].max ?? 1);

/** Selected age categories, in event order (grouped Boys → Girls → Both). */
/** Ticked age categories, in event order (grouped Boys → Girls → Both). */
export const categoriesOf = (reg) => reg.ev.variants.filter((v) => reg.selected.includes(v.id));

/**
 * Forms to fill in the player step, in order: one per age category. Event sports pick an event on each player row,
 * and each row is priced by its event.
 */
export function entriesOf(reg) {
  return categoriesOf(reg);
}

/** Index-based view of the selected categories, as the player forms and checks expect. */
export function regView(reg) {
  const variants = entriesOf(reg);
  return {
    ...reg,
    variants,
    vs: variants.map((v) => reg.vs[v.id] || emptyVariantState(reg.ev)),
    open: variants.findIndex((v) => v.id === reg.open),
  };
}

export const schoolFieldVisible = (id, pick) => id !== 'otherSchool' || pick === 'other';

/** Returns { invalid, firstBad } for the school section. */
export function validateSchool(reg) {
  const invalid = {};
  let firstBad = null;
  SCHOOL_FIELDS.forEach(([id, rule]) => {
    if (!schoolFieldVisible(id, reg.schoolPick)) return;
    const bad = !rules[rule](reg.school[id]);
    invalid[id] = bad;
    if (bad && !firstBad) firstBad = id;
  });
  return { invalid, firstBad };
}

/** Returns { invalid, firstBad } for the shared coach details (element ids "coach-name" …). */
export function validateCoach(reg) {
  const invalid = {};
  let firstBad = null;
  COACH_FIELDS.forEach(([c, rule]) => {
    invalid[c] = !rules[rule](reg.coach[c]);
    if (invalid[c] && !firstBad) firstBad = `coach-${c}`;
  });
  return { invalid, firstBad };
}

/** Full check of one variant. Returns { state, ok, firstBad } where firstBad is an element id. */
export function validateVariant(reg, k, { sharedDecl = false } = {}) {
  const v = reg.variants[k], st = reg.vs[k], s = MDM[reg.ev.sport];
  let firstBad = null;
  const msgs = [];

  const seen = {}, bad = {};
  let valid = 0;
  // Eligibility (G.R./ENR identity, age, weight, venue, gender, once per tournament) – see data/ctApi.js.
  const school = schoolKeyOf(reg);
  const draft = reg.variants.flatMap((x, j) => (j === k ? [] : reg.vs[j].rows.map((row) => ({ variant: x.id, gr: (row.gr || '').trim().toUpperCase() })).filter((d) => d.gr)));
  const team = [];
  st.rows.forEach((row, i) => {
    const o = rowVals(v, row), r = i + 1;
    if (!rowFilled(o)) return;
    const errs = rowErrors(reg.ev, v, o);
    if (!errs.length) {
      checkPlayer(o, { ev: reg.ev, venue: reg.venue, v, school, vibgyor: isVibgyorSchool(reg.schoolPick), draft }).forEach((x) => errs.push(x));
      team.push({ gender: v.g === 'x' ? o.gender : v.g === 'm' ? 'Male' : 'Female' });
    }
    // Only G.R. / ENR / Roll No. must be unique in a table (per event, for event sports); names, DOB, gender and add-ons may repeat.
    const gr = o.gr.toUpperCase();
    if (gr && rules.grno(gr)) {
      if (v.eventSet) {
        (row.events || []).forEach((id) => {
          const key = `${gr}|${id}`;
          if (seen[key]) errs.push(['gr', `G.R./ENR/Roll No. ${gr} is already entered for ${SWIM_EVENT[id].label} in row ${seen[key]}`]);
          else seen[key] = r;
        });
      } else if (seen[gr]) errs.push(['gr', `G.R./ENR/Roll No. ${gr} is repeated in row ${seen[gr]}`]);
      else seen[gr] = r;
    }
    errs.forEach(([c]) => {
      bad[`${i}:${c}`] = true;
      if (!firstBad) firstBad = `p${k}-${i}-${c}`;
    });
    if (errs.length) msgs.push(`Row ${r}: ${[...new Set(errs.map((x) => x[1]))].join('; ')}.`);
    else valid++;
  });

  const teamMsg = checkTeam(reg.ev, v, team);
  if (teamMsg) {
    msgs.push(teamMsg);
    if (!firstBad) firstBad = `p${k}-0-gender`;
  }

  if (valid < s.min) {
    msgs.push(`Add at least ${s.min} complete player${s.min === 1 ? "" : "s"} (${valid} complete so far).`);
    if (!firstBad) {
      const i = st.rows.findIndex((row) => !rowFilled(rowVals(v, row)));
      if (i >= 0) firstBad = `p${k}-${i}-name`;
    }
  }

  const declInvalid = !sharedDecl && !st.declared; // swimming uses one declaration for all tables
  if (declInvalid) {
    msgs.push('Accept the declaration.');
    if (!firstBad) firstBad = `d${k}`;
  }

  return { state: { ...st, bad, declInvalid, msgs }, ok: !msgs.length, firstBad };
}

export const validCount = (reg, k) => countRows(reg.ev, reg.variants[k], reg.vs[k].rows).valid;

/** Players entered in a category (non-blank rows). */
export const playerCount = (ev, v, st) => (st ? countRows(ev, v, st.rows).filled : 0);

/**
 * What one form costs. Team sports: a flat fee per team.
 * Individual sports (Badminton, Table Tennis, and each swimming event): fee per player entered, so ₹0 until players are added.
 */
/** Event sports: one row's fee, the sum of its events. */
export const rowFee = (row) => (row.events || []).reduce((a, id) => a + (SWIM_EVENT[id]?.fee || 0), 0);
/** Event sports: number of event entries in a form (every event picked on every row). */
export const eventCount = (v, st) => (st ? st.rows.filter((row) => rowFilled(rowVals(v, row))).reduce((a, row) => a + (row.events || []).length, 0) : 0);

export function entryAmount(ev, v, st) {
  // Event sports: each filled row is priced by the event picked on it.
  if (v.eventSet) return st ? st.rows.filter((row) => rowFilled(rowVals(v, row))).reduce((a, row) => a + rowFee(row), 0) : 0;
  return MDM[ev.sport].individual ? v.fee * playerCount(ev, v, st) : v.fee;
}

/* ---------- Swimming relay ---------- */

/** Relay teams to fill in step 3: one per (age category, relay event) picked in step 2. */
export const relayEntriesOf = (reg) =>
  entriesOf(reg).flatMap((v) => RELAYS.filter((r) => (reg.events[v.id] || []).includes(r.id)).map((r) => ({ key: `${v.id}|${r.id}`, v, relay: r })));

function withRelayTeams(teams, relayPicks) {
  if (!relayPicks) return teams;
  const next = { ...teams };
  Object.entries(relayPicks).forEach(([vid, list]) => list.forEach((rid) => { if (!next[vid + '|' + rid]) next[vid + '|' + rid] = emptyRelayTeam(RELAY[rid]); }));
  return next;
}

export const emptyRelayTeam = (relay) => ({
  swimmers: relay.strokes.map((stroke) => ({ ...emptyRow(), stroke })),
  bad: {},
  msgs: [],
});

/** Checks one relay team. Returns { state, ok, firstBad } (firstBad = element id). */
export function validateRelayTeam(ev, entry, st, t, ctx = null) {
  const { v, relay } = entry;
  const bad = {}, msgs = [];
  let firstBad = null;
  const flag = (i, c, msg) => {
    bad[`${i}:${c}`] = true;
    if (!firstBad) firstBad = `rt${t}-${i}-${c}`;
    if (msg) msgs.push(msg);
  };
  const seen = {};
  st.swimmers.forEach((row, i) => {
    const o = rowVals(v, row);
    const errs = rowErrors(ev, v, o);
    if (!errs.length && ctx) checkPlayer(o, { ev, venue: ctx.venue, v, school: ctx.school, vibgyor: ctx.vibgyor }).forEach((x) => errs.push(x));
    if (!row.stroke) errs.push(['stroke', 'select the event category']);
    // Only G.R. / ENR / Roll No. must be unique within a team.
    const gr = o.gr.toUpperCase();
    if (gr && rules.grno(gr)) {
      if (seen[gr] !== undefined) errs.push(['gr', `G.R./ENR/Roll No. ${gr} is already used by swimmer ${seen[gr] + 1}`]);
      else seen[gr] = i;
    }
    errs.forEach(([c]) => flag(i, c));
    if (errs.length) msgs.push(`Swimmer ${i + 1}: ${[...new Set(errs.map((x) => x[1]))].join('; ')}.`);
  });
  if (relay.id === 'medley') {
    const strokes = st.swimmers.map((r) => r.stroke).filter(Boolean);
    if (strokes.length === 4 && new Set(strokes).size !== 4) {
      st.swimmers.forEach((_, i) => flag(i, 'stroke'));
      msgs.push('In a medley relay each swimmer swims a different stroke.');
    }
  }
  if (v.g === 'x') {
    const boys = st.swimmers.filter((r) => r.gender === 'Male').length;
    const girls = st.swimmers.filter((r) => r.gender === 'Female').length;
    if (st.swimmers.every((r) => r.gender) && (boys !== 2 || girls !== 2)) {
      st.swimmers.forEach((_, i) => flag(i, 'gender'));
      msgs.push('A mixed relay team needs 2 boys and 2 girls.');
    }
  }
  return { state: { ...st, bad, msgs }, ok: !msgs.length, firstBad };
}

export function regTotal(reg) {
  if (MDM[reg.ev.sport].swim === 'relay') return relayEntriesOf(reg).reduce((a, e) => a + e.relay.fee, 0);
  return entriesOf(reg).reduce((a, v) => a + entryAmount(reg.ev, v, reg.vs[v.id]), 0);
}
