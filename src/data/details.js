/* The details on every activity page: highlights, inclusions, exclusions, terms & conditions.
 * Highlights and rules come from the activity's own record. EXCLUDED and TERMS are DRAFT wording for Viva to confirm. */
import { MDM } from './config.js';
import { allowsDuo } from './viva.js';

const HEADS = 'Tournament Format|Match Administration|Team Composition|Code of Conduct';
/** The supplied rules, one per line: the source runs numbering, headings and some sentences together. */
function rulesOf(a) {
  const text = [...new Set(a.rules)].join('\n').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, '’')
    .replace(/(?<=[a-zA-Z.)])\d{1,2}\.(?=\s|$)/g, '\n').replace(/(?<=[.:])o (?=[A-Z])/g, '\n').replace(new RegExp(`(${HEADS})$`, 'gm'), '\n$1')
    .replace(/(\w|\.)\((?=(Depending|In case))/g, '$1 (').replace('Mr.\nViva and Ms.\nViva.', 'Mr. Viva and Ms. Viva.').replace('In case of a tie, a\nTie-Breaker Question', 'In case of a tie, a tie-breaker question')
    .replace('any Indian regional\n', 'any Indian regional language.\n').replace('Counts Climate', 'Counts, Climate').replace('Awareness Mental', 'Awareness, Mental').replace('Matters Screen', 'Matters, Screen').replace('Life Cyber', 'Life, Cyber');
  const list = text.split('\n').map((t) => t.replace(/^["*\s]+/, '').trim()).filter((t) => t && !/^((.* )?rules & regulations.*|rules)$/i.test(t));
  if (/:$/.test(list.at(-1) || '')) list.pop();
  // Solo activities share a sheet with the group version, so its group-size rule does not apply to them.
  return MDM[a.sport].individual ? list.filter((t) => !/^Each (group|team) (must|can) have/.test(t)) : list;
}

export function highlightsOf(a, entry, band) {
  let lines;
  if (a.id.startsWith('mdm-')) {
    const rules = rulesOf(a), j = rules.findIndex((r) => /^judging criteria$/i.test(r));
    const judged = j < 0 ? [] : rules.slice(j + 1).filter((r) => !/\?$/.test(r)).map((r) => r.replace(/[:(].*$/, '').trim().toLowerCase());
    lines = [...rules.filter((r) => r.length < 110 && /minute|\bmin\b|second|theme|knockout|vs 5|Judging will be based|^Each (group|team|participant)/i.test(r) && !/before|grace|penalt|prior|warning|^Relevance/i.test(r)).slice(0, 3), ...(judged.length > 1 ? [`Judged on ${judged.slice(0, -1).join(', ')} and ${judged.at(-1)}`] : [])];
    if (!lines.length) lines = rules.filter((r) => r.length < 180 && !/^The Pronouncer|decision/i.test(r) && !HEAD.test(r)).slice(0, 1);
  } else lines = a.format.split(/(?<=\.)\s+(?=[A-Z])/);
  return [...lines.filter(Boolean).map((x) => x.replace(/\.$/, '')), `Entry: ${entry}`, `Who can enter: ${band}`, ...(allowsDuo(a) ? ['A parent can take part together with one child'] : []), 'Open to VIBGYOR students and students of other schools'];
}

export const inclusionsOf = (a) => [`Registration for ${a.title}`, 'Taking part in each variant you select, at the venue you select', a.programme === 'sports' || a.programme === 'junior-champs' ? 'Matches or events run and scored under the event rules' : 'Evaluation under the event rules'];

const KIT = { sports: 'Personal sports kit and equipment', 'junior-champs': 'Personal sports kit and equipment' };
export const exclusionsOf = (a) => ['Travel to and from the venue', 'Meals and refreshments', KIT[a.programme] || 'Costumes, props and materials, unless the event rules say they are provided', 'Personal and medical expenses', 'Anything not listed under inclusions'];

const TERMS = [
  'Registration is confirmed when your pass appears in My Bookings. Seats are limited and are taken in the order entries are confirmed.',
  'Every participant must meet the age or grade limit of the variant they are entered in.',
  'The names, dates of birth and school details you enter must be correct. The organisers may disqualify an entry with false or incorrect information.',
  'The fee depends on the variants you select and the offer running on the day you register.',
];
const HEAD = new RegExp(`^(.{1,44}:|judging criteria|general rules|basic gameplay rules|participation|${HEADS}|round \\d.*)$`, 'i');
/** The general terms, then the activity's own rules as groups { head, items }. */
export function termsOf(a) {
  const main = { head: 'Event rules', items: [] }, groups = [main];
  let at = main;
  rulesOf(a).forEach((r) => {
    const t = r.replace(/^o (?=[A-Z])/, '');
    if (HEAD.test(r)) { at = { head: t.replace(/:$/, ''), items: [], list: /:$/.test(r) }; groups.push(at); return; }
    if (at.list && /^(Parents|Judges|Exceeding|Participants) ?/.test(t)) at = main; // the short list has ended
    at.items.push(t.replace(/:$/, '.'));
  });
  return [{ head: 'Registration', items: TERMS }, ...groups.filter((g) => g.items.length)];
}
