import { AGE_GROUPS, EVENT_SETS, GENDERS, HUBBLEHOX, MDM, SCHOOLS, SWIM_EVENT, T_SHIRT_SIZES, catLabel } from '../data/config.js';
import { INDIVIDUAL_ROLES, OPEN_TEAM_ROLES, ROLES, SINGLE_ENTRY_ROLES, SCHOOL_TEAM_ROLES, TEAM_ROLES } from '../auth/roles.js';

export const fmt = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtShort = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
export const inr = (n) => '₹' + n.toLocaleString('en-IN');
export const ageGroup = (v) => AGE_GROUPS.find((g) => g.v === v);
export const ageLabel = (v) => ageGroup(v).label;
export const ageShort = (a) => (a === 'OPEN' ? 'Open' : ageGroup(a)?.short || a);
/** e.g. "Boys Under 12", or "Boys Under 8 Freestyle 50m" for a swimming event. */
export const vName = (v) => GENDERS[v.g].label + ' ' + ageLabel(v.age) + (v.wt ? ' · ' + v.wt : '') + (v.event ? ' ' + SWIM_EVENT[v.event].label : '');
export const vShort = (v) => GENDERS[v.g].label + ' ' + ageShort(v.age) + (v.wt ? ' · ' + v.wt : '');
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function ageOn(dob, ref) {
  const d = new Date(dob), r = new Date(ref);
  let a = r.getFullYear() - d.getFullYear();
  if (r.getMonth() < d.getMonth() || (r.getMonth() === d.getMonth() && r.getDate() < d.getDate())) a--;
  return a;
}

export const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Earliest allowed DOB (player must be under max on event start). */
export function bornAfter(ev, v) {
  const g = ageGroup(v.age);
  if (g.max === null) return null;
  const d = new Date(ev.start + 'T00:00:00');
  d.setFullYear(d.getFullYear() - g.max);
  d.setDate(d.getDate() + 1);
  return ymd(d);
}

/** Latest allowed DOB (player must be at least min on event start). */
export function bornBefore(ev, v) {
  const g = ageGroup(v.age);
  if (g.min == null) return null;
  const d = new Date(ev.start + 'T00:00:00');
  d.setFullYear(d.getFullYear() - g.min);
  return ymd(d);
}

export function bornText(ba, bb) {
  return ba ? `On or after ${fmt(ba)}` : bb ? `On or before ${fmt(bb)}` : '';
}

export const mapsUrl = (address) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address);

export const rules = {
  required: (v) => v.trim() !== '',
  school: (v) => v === 'Other' || SCHOOLS.some((s) => s.name === v.trim()),
  address: (v) => v.trim().length >= 10,
  name: (v) => /^[A-Za-z][A-Za-z .'-]{1,59}$/.test(v.trim()),
  phone: (v) => /^[6-9]\d{9}$/.test(v.trim()),
  email: (v) => /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v.trim()),
  grno: (v) => /^(?!NA$)[A-Za-z0-9/-]{1,20}$/i.test(v.trim()),
};

export const digitsOnly = (v, max) => v.replace(/\D/g, '').slice(0, max);

/* DD/MM/YYYY <-> ISO */
export function dobISO(t) {
  const m = String(t).trim().match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/);
  if (!m) return '';
  const d = +m[1], mo = +m[2], y = +m[3], dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return '';
  return ymd(dt);
}
export const isoToDMY = (iso) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };

/** Auto-insert slashes while typing a DOB. */
export function maskDob(value) {
  const d = value.replace(/\D/g, '').slice(0, 8);
  return d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

/** VIBGYOR student record from HubbleHox by ENR No., or null (demo lookup; replace with the API call). */
export const hubbleHox = (enr) => HUBBLEHOX[String(enr || '').trim().toUpperCase()] || null;
/** HubbleHox fetch applies only when the registering school is a VIBGYOR school. */
export const isVibgyorSchool = (pick) => !!pick && pick !== 'other' && pick.group === 'VIBGYOR';
/**
 * Apply a G.R./ENR No. change to a row; for VIBGYOR schools, a known ENR fills name, date of birth and gender.
 * Returns the new row; row.hh is the fetched record (null when nothing was fetched).
 */
export function withEnr(row, value, vibgyor) {
  const rec = vibgyor ? hubbleHox(value) : null;
  if (!rec) return { ...row, gr: value, hh: null };
  return { ...row, gr: value, name: rec.name, dob: rec.dob, gender: rec.gender, hh: rec };
}

export const emptyRow = () => ({ name: '', dob: '', weight: '', cat: '', evcat: '', fide: '', gender: '', gr: '', tshirt: '', evTypes: [], events: [] });

/** Weight category bounds from its label, e.g. '30–35 kg' → [30, 35]. */
export const wtRange = (wt) => (wt || '').match(/\d+(\.\d+)?/g)?.map(Number) || [];

/** Values that count for a row; gender only counts on mixed ("x") variants; event sports add the event type and category. */
export function rowVals(v, row) {
  const o = { name: row.name.trim(), dob: row.dob.trim(), gr: row.gr.trim(), tshirt: row.tshirt.trim() };
  if (v.g === 'x') o.gender = row.gender;
  if (v.wt || v.wsel) o.weight = (row.weight || '').trim(); // weight: typed kg (Karate, Taekwondo) or picked range (Judo)
  if (v.cats) o.cat = row.cat || ''; // sports with a player category (TRATION: FX, SB, VT)
  if (v.fide) o.fide = (row.fide || '').trim(); // Chess: FIDE ranking (mandatory)
  if (v.evcats) o.evcat = row.evcat || ''; // common form: event category from the activity's own list
  // Event sports: several event types and events per row, kept as comma lists so a blank row stays blank.
  if (v.eventSet) o.event = (row.events || []).join(',');
  return o;
}
export const rowFilled = (o) => Object.values(o).some(Boolean);

export function rowErrors(ev, v, o) {
  const e = [];
  if (!rules.name(o.name)) e.push(['name', 'enter the full name (letters only)']);
  const iso = dobISO(o.dob);
  if (!o.dob) e.push(['dob', 'enter the date of birth']);
  else if (!iso) e.push(['dob', 'enter the date of birth as DD/MM/YYYY']);
  else {
    const g = ageGroup(v.age), a = ageOn(iso, ev.start);
    if (new Date(iso) > new Date()) e.push(['dob', "date of birth can't be in the future"]);
    else if (g.max !== null && a >= g.max) e.push(['dob', `age on ${fmt(ev.start)} is ${a}, which is over the ${g.label} limit`]);
    else if (g.min != null && a < g.min) {
      // Too young for this category: name the category the player belongs in.
      const own = AGE_GROUPS.find((x) => a >= (x.min ?? 0) && (x.max === null || a < x.max));
      e.push(['dob', own
        ? `age on ${fmt(ev.start)} is ${a}, so this player belongs in ${own.label}, not ${g.label}. Players can only register in their own age category`
        : `age on ${fmt(ev.start)} is ${a}, below the minimum age of ${g.min} for ${g.label}`]);
    }
  }
  if (v.wsel && !v.wsel.includes(o.weight)) e.push(['weight', 'select the weight (kg)']);
  if (v.wt) {
    const w = Number(o.weight), [lo, hi] = wtRange(v.wt);
    if (!o.weight) e.push(['weight', 'enter the weight in kg']);
    else if (!/^\d{1,3}(\.\d)?$/.test(o.weight) || !w) e.push(['weight', 'enter the weight in kg, e.g. 32 or 32.5']);
    else if (w < lo || w > hi) e.push(['weight', `weight ${o.weight} kg is outside the ${v.wt} category`]);
  }
  if (v.fide && !o.fide) e.push(['fide', 'enter the FIDE ranking']);
  else if (v.fide && !/^\d{3,4}$/.test(o.fide)) e.push(['fide', 'enter the FIDE ranking as a 3–4 digit number, e.g. 1450']);
  if (v.cats && !v.cats.includes(o.cat)) e.push(['cat', `select the category (${v.cats.map(catLabel).join(', ')})`]);
  if (v.g === 'x' && !o.gender) e.push(['gender', 'select a gender']);
  if (v.evcats && !v.evcats.includes(o.evcat)) e.push(['evcat', 'select the event category']);
  if (!rules.grno(o.gr)) e.push(['gr', 'enter the G.R./ENR/Roll No.']);
  if (v.eventSet && !o.event) e.push(['event', 'select at least one event']);
  if (o.tshirt && !T_SHIRT_SIZES.includes(o.tshirt)) e.push(['tshirt', `T-shirt size must be one of ${T_SHIRT_SIZES.join(', ')}`]);
  return e;
}

export function countRows(ev, v, rows) {
  let filled = 0, valid = 0;
  rows.forEach((row) => {
    const o = rowVals(v, row);
    if (!rowFilled(o)) return;
    filled++;
    if (!rowErrors(ev, v, o).length) valid++;
  });
  return { filled, valid };
}

/* ---- CSV ---- */
export const csvHeader = (v) => ['Full Name', 'Date of Birth'].concat(v.wt || v.wsel ? ['Weight (kg)'] : []).concat(v.cats ? ['Category'] : []).concat(v.fide ? ['FIDE Ranking'] : []).concat(v.g === 'x' ? ['Gender'] : []).concat(['GR/ENR/Roll No']).concat(v.evcats ? ['Event Category'] : []).concat(v.eventSet ? ['Events'] : []).concat(['T-shirt Size']).join(',');
export const csvSample = (v) => {
  const g = v.eventSet ? EVENT_SETS[v.eventSet][0] : null;
  // Events: event names separated by semicolons, e.g. "Freestyle 50m; Backstroke 50m".
  const evs = g ? EVENT_SETS[v.eventSet].slice(0, 2).map((x) => `${x.stroke} ${x.items[0].dist}`).join('; ') : '';
  return ['Aarav Mehta', '15/06/2015'].concat(v.wt ? [String(wtRange(v.wt)[0] + 1)] : v.wsel ? [v.wsel[0].replace('–', '-')] : []).concat(v.cats ? [v.cats[0]] : []).concat(v.fide ? ['1450'] : []).concat(v.g === 'x' ? ['Male'] : []).concat(['GR1234']).concat(v.evcats ? [v.evcats[0].includes(',') ? '"' + v.evcats[0] + '"' : v.evcats[0]] : []).concat(g ? [`"${evs}"`] : []).concat(['M']).join(',');
};
/** Event sports: event ids named in a text such as "Freestyle 50m; Backstroke 100m" (unknown names are skipped). */
export function eventsFromText(eventSet, text) {
  const all = (EVENT_SETS[eventSet] || []).flatMap((g) => g.items.map((it) => [`${g.stroke} ${it.dist}`.toLowerCase(), it.id]));
  return [...new Set(String(text || '').split(/[;|]/).map((t) => t.trim().toLowerCase()).map((t) => (all.find(([l]) => l === t) || [])[1]).filter(Boolean))];
}

export function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.map((r) => r.map((x) => x.trim())).filter((r) => r.some(Boolean));
}

export function normDob(t) {
  t = String(t || '').trim();
  const m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return `${m[3].padStart(2, '0')}/${m[2].padStart(2, '0')}/${m[1]}`;
  const n = t.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/);
  return n ? `${n[1].padStart(2, '0')}/${n[2].padStart(2, '0')}/${n[3]}` : t;
}

export function normGender(t) {
  t = String(t || '').trim().toLowerCase();
  return /^(m|male|boy)$/.test(t) ? 'Male' : /^(f|female|girl)$/.test(t) ? 'Female' : /^(o|other)$/.test(t) ? 'Other' : '';
}

export function focusById(id) {
  const el = id && document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.focus({ preventScroll: true });
}

/** Map a CSV value to a known T-shirt size ("xl", "2XL", "Medium" …), or '' if unknown. */
export function normSize(t) {
  const s = String(t || '').trim().toUpperCase().replace(/^2XL$/, 'XXL').replace(/^SMALL$/, 'S').replace(/^MEDIUM$/, 'M').replace(/^LARGE$/, 'L');
  return T_SHIRT_SIZES.includes(s) ? s : '';
}

export const isIndividual = (ev) => !!MDM[ev.sport].individual;

/** Registration category: 'team' (team sports), 'individual' (individual sports) or 'open' (open team tournament, ev.open). */
export const accessOf = (ev) => (ev.open ? 'open' : isIndividual(ev) ? 'individual' : 'team');

/** School team sport: a full squad or a relay (ev.kind, set in data/viva.js), unless the tournament is open. */
export const isSchoolTeam = (ev) => accessOf(ev) === 'team' && (ev.kind === 'squad' || ev.kind === 'relay');

/** Open tournament: a team-sport event that is not limited to school teams. */
export const openToAll = (ev) => accessOf(ev) === 'open';

/** Price unit shown next to fees: "per player", "per event", "per team" or ''. */
export function priceUnit(ev) {
  const s = MDM[ev.sport];
  return s.swim === 'individual' ? 'per event' : s.swim === 'relay' ? 'per team' : s.individual ? 'per player' : '';
}

/** Variant label; relays call "Both" "Mixed". */
export const gLabel = (ev, g) => (MDM[ev.sport].swim === 'relay' && g === 'x' ? 'Mixed' : GENDERS[g].label);

/**
 * Roles that may register for this event. The lists are in auth/roles.js: school team sports are for
 * coaches and teachers, everything else is open to every account type.
 */
export function allowedRoles(ev) {
  const a = accessOf(ev);
  return [...(a === 'open' ? OPEN_TEAM_ROLES : a === 'individual' ? INDIVIDUAL_ROLES : isSchoolTeam(ev) ? SCHOOL_TEAM_ROLES : TEAM_ROLES)];
}
export const canUserRegister = (ev, user) => !!user && (!allowedRoles(ev) || allowedRoles(ev).includes(user.role));

/** Listing visibility: every activity / event is visible to everyone, logged in or not. Who may register is a separate
    check (canUserRegister). */
export const visibleTo = () => true;

/** Roles that may register, as text, e.g. "Coach / Teacher". */
export const rolesText = (ev) => allowedRoles(ev).map((r) => ROLES[r].label).join(' / ');
export const anyoneCanRegister = (ev) => Object.keys(ROLES).every((r) => allowedRoles(ev).includes(r));

/** Team size from the activity template (MDM min / max players), e.g. "7–16 players"; null for individual activities. */
export function teamSize(ev) {
  const s = MDM[ev.sport];
  if (s.individual) return null;
  const unit = s.swim === 'relay' ? 'swimmers' : 'players';
  return s.min === s.max ? `${s.min} ${unit}` : `${s.min}–${s.max} ${unit}`;
}

/** One student per registration: Parent / Student on 'mixed' sports, and everyone on 'family' sports. */
/** Individual sports: Parent / Student / Individual enter one player; Coaches and Teachers may enter several players. */
export const singlePlayer = (ev, user) => !!user && accessOf(ev) === 'individual' && SINGLE_ENTRY_ROLES.includes(user.role);
