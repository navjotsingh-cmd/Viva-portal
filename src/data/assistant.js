/* Answers for the Viva assistant. It works from the site's own activities and rules, so it needs no outside service. */
import { feeText } from '../components/Card.jsx';
import { anyoneCanRegister, fmt, rolesText } from '../utils/helpers.js';
import { PHONE } from './site.js';
import { ACTIVITIES, OFFERS, PROGRAMMES, bandText, fitsAge, fitsGrade, nextEvent } from './viva.js';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const CITIES = [...new Set(ACTIVITIES.flatMap((a) => a.venues.map((v) => v.city.split(',')[0])))].filter((c) => c !== 'To be announced');
const SAME = { pickleball: 'pickle', dancing: 'dance', dancer: 'dance', singing: 'voices', singer: 'voices', song: 'voices', photo: 'photography', cooking: 'chef', drama: 'natak', mime: 'mime', band: 'bands', hackathon: 'hackathon', coding: 'hackathon', skate: 'skating', swim: 'swimming', gym: 'gymnastics', painting: 'poster', drawing: 'poster', spelling: 'spell', film: 'film', movie: 'film', tabletennis: 'tennis' };
const PROG = { 'family fiesta': 'family', 'stars ensemble': 'stars', 'junior stars': 'junior-stars', 'junior champ': 'junior-champs', workshop: 'workshops', vivathon: 'vivathon', 'viva sports': 'sports' };
const COMMON = new Set('inter school schools tournament championship open viva group individual competition challenge champs junior state level maharashtra stars star little best festival league contest show showcase style your mind with and the for out arena campaign creation speak story'.split(' '));
const TITLES = ACTIVITIES.map((a) => ({ a, words: a.title.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && !COMMON.has(w)) }));
const list = (l) => l.slice(0, 3).map((a) => ({ a, text: `${bandText(a)}. ${feeText(a)}. From ${fmt(a.start)}.` }));
const ev = (o) => '/events' + (Object.keys(o).length ? '?' + new URLSearchParams(o) : '');

export const STARTERS = ['How do I register?', 'What is the next event?', 'Activities for Grade 5', 'Talk to someone'];

const TOPICS = [
  [/\b(human|person|someone|talk|call|phone|contact|toll|number|help ?line|enquir|inquir|email|sponsor|partner)/, () => ({ text: `You can call Viva on ${PHONE.text}, or send an enquiry and the team can reply.`, links: [['Send an enquiry', '/contact-us#enquiry'], ['Call Viva', PHONE.href]] })],
  [/\b(cancel|refund|change|edit|wrong)/, () => ({ text: `A registration cannot be changed or cancelled online yet. Call ${PHONE.text} with your booking number.`, links: [['My Bookings', '/my-bookings'], ['Call Viva', PHONE.href]] })],
  [/\b(booking|pass|receipt|registered|ticket)/, () => ({ text: 'Your passes are in My Bookings, under the account you registered with.', links: [['My Bookings', '/my-bookings']] })],
  [/\b(online|offline|virtual)\b/, () => { const n = ACTIVITIES.filter((a) => a.mode === 'online').length; return { text: n ? `${n} ${n === 1 ? 'activity is' : 'activities are'} online. The rest are held at a venue.` : 'Every activity open at present is offline, held at a venue.', links: [['View activities', ev(n ? { mode: 'online' } : {})]] }; }],
  [/\b(discount|offer|early|bird|cheaper)/, () => ({ text: OFFERS.map((o) => (o.off ? `${o.name}: ${o.off}% off, until ${o.until} days before registration closes.` : `${o.name}: full fee until registration closes.`)).join(' ') + ' The dates for each venue are on its activity page.', links: [['View activities', '/events']] })],
  [/\b(pay|payment|upi|card)/, () => ({ text: 'No payment is taken on the site at present. Your fee is shown before you register.', links: [['View activities', '/events']] })],
  [/\b(fee|fees|price|cost|charge|much)/, () => ({ text: 'Each activity has its own fee, shown on its card and page. Tell me an activity, for example “fee for chess”.', links: [['View activities', '/events']] })],
  [/\b(who can (register|join|enter)|coach|teacher|team|other school|non.?vibgyor|outside)/, () => ({ text: 'Students of every school can take part. School team sports, such as Inter-School Football, are registered by a coach or teacher. Everything else is open to any Viva account.', links: [['View activities', '/events']] })],
  [/\b(register|sign ?up|join|enrol|participate|apply|how do i)/, () => ({ text: 'Open an activity, select a venue and one or more variants, then Register. Enter the school and player details, review and register. Your pass appears in My Bookings straight away. You need a Viva account, which takes a mobile number.', links: [['View activities', '/events']] })],
  [/\b(next|upcoming|when|date|schedule|today|tomorrow|week)/, () => { const n = nextEvent(); return n ? { text: `The next event is ${n.a.title} on ${fmt(n.v.start)}${n.v.time ? `, ${n.v.time}` : ''}, at ${n.v.name}.`, acts: list([n.a]), links: [['Full schedule', '/schedule']] } : { text: 'The schedule lists every date.', links: [['Schedule', '/schedule']] }; }],
  [/\b(where|venue|city|cities|location|campus)/, () => ({ text: `Events are held in ${CITIES.length} cities. Tell me your city, for example “events in Pune”.`, links: [['Find a campus', '/contact-us']] })],
  [/\b(medal|result|winner|leader|rank|score)/, () => ({ text: 'School rankings and medals are on the LeaderBoard.', links: [['LeaderBoard', '/leaderboard']] })],
  [/\b(grand ?parent|family|parents?|mother|father)/, () => ({ text: 'Family Fiesta has events for parents and grandparents. In many solo activities, a parent can also enter together with a child.', acts: list(ACTIVITIES.filter((a) => a.programme === 'family')), links: [['Family Fiesta', ev({ programme: 'family' })]] })],
  [/\b(sports?)\b/, () => ({ text: 'Viva Sports covers team, racquet, combat and water sports.', links: [['View sports', ev({ programme: 'sports' })]] })],
  [/\b(photo|video|gallery)/, () => ({ text: 'Photos and videos are under Media.', links: [['Photos', '/photos'], ['Videos', '/videos']] })],
  [/\b(what is|about|viva|vibgyor)/, () => ({ text: 'Viva is VIBGYOR’s inter-school festival of sport, arts and ideas, open to students of every school.', links: [['About Viva', '/about-us'], ['View activities', '/events']] })],
  [/^(hi|hello|hey|namaste|good )/, () => ({ text: 'Hello. Ask me about an activity, a grade, a city, fees or how to register.', chips: STARTERS })],
  [/\b(thank|thanks|ok|okay|bye)\b/, () => ({ text: 'You’re welcome. Enjoy Viva.' })],
];

export function answer(q) {
  const t = q.toLowerCase().replace(/table tennis/g, 'tabletennis').replace(/kho[ -]kho/g, 'kho').trim();
  const g = t.match(/\b(?:grade|class|std|standard)\s*-?\s*(\d{1,2}|[ivx]+)\b/), y = t.match(/\b(\d{1,2})\s*-?\s*(?:years?|yrs?|yo)\b|\bage[ds]?\s*(\d{1,2})\b/);
  const n = g && (Number(g[1]) || ROMAN.indexOf(g[1].toUpperCase())), grade = n >= 1 && n <= 12 ? 'Grade ' + ROMAN[n] : '', age = !grade && y ? Number(y[1] || y[2]) : 0;
  const city = CITIES.find((c) => t.includes(c.toLowerCase())) || '';
  const prog = Object.entries(PROG).find(([k]) => t.includes(k))?.[1] || '';
  const words = t.replace(city.toLowerCase(), ' ').split(/[^a-z]+/).filter((w) => w.length > 2 && !COMMON.has(w)).map((w) => SAME[w] || w);
  const score = TITLES.map((x) => [x.a, words.filter((w) => x.words.some((k) => k === w || (w.length > 4 && k.length > 4 && (k.startsWith(w) || w.startsWith(k))))).reduce((t, w) => t + (/^(grand)?parents?$|^grand$/.test(w) ? 0.4 : 1), 0)]); // “parents” alone names an event, next to a sport it does not
  const top = Math.max(...score.map((x) => x[1])), named = top > 0 && !prog;
  const contact = /\b(talk|call|phone|contact|human|enquir|cancel|refund)/.test(t);
  if (!contact && (named || grade || age || city || prog)) {
    const pool = named ? score.filter((x) => x[1] === top).map((x) => x[0]) : ACTIVITIES;
    const hit = pool.filter((a) => (!prog || a.programme === prog) && (!city || a.venues.some((v) => v.city.startsWith(city + ','))) && (!grade || fitsGrade(a, grade)) && (!age || fitsAge(a, age))).sort((a, b) => a.start.localeCompare(b.start));
    const where = `${grade ? ` for ${grade}` : age ? ` for age ${age}` : ''}${city ? ` in ${city}` : ''}`;
    if (hit.length === 1) { const a = hit[0]; return { text: `${a.title}${where ? where + ' is available' : ''}. ${anyoneCanRegister(a) ? 'Any Viva account can register.' : `Registered by: ${rolesText(a).replaceAll(' / ', ' or ')}.`}`, acts: list(hit), links: [['See dates and register', '/events/' + a.id]] }; }
    const o = { ...(prog && { programme: prog }), ...(city && { city }), ...(grade && { fit: 'grade', grade }), ...(age && { fit: 'age', age }), ...(named && { q: words.find((w) => hit.length && hit.every((a) => a.title.toLowerCase().includes(w))) || '' }) };
    if (!o.q) delete o.q;
    if (hit.length) return { text: `I found ${hit.length} activities${where}${prog ? ` in ${PROGRAMMES.find((p) => p.id === prog).name}` : ''}. The soonest:`, acts: list(hit), links: [[`View all ${hit.length}`, ev(o)]] };
    if (prog === 'vivathon') return { text: 'Vivathon, the community run, is not open for registration yet.', links: [['View activities', '/events']] };
    if (named) { const o2 = { ...(city && { city }), ...(grade && { fit: 'grade', grade }), ...(age && { fit: 'age', age }) }; return { text: `That is not open${where}. The closest I have:`, acts: list(pool), links: [[`All activities${where}`, ev(o2)]] }; }
    return { text: `I could not find that${where}. Try another city, grade or activity.`, links: [['View activities', '/events']] };
  }
  const topic = TOPICS.find(([re]) => re.test(t));
  return topic ? topic[1]() : { text: 'I am not sure about that one. You can ask about an activity, a grade, a city, fees or registering, or contact the team.', links: [['Send an enquiry', '/contact-us#enquiry'], ['Call Viva', PHONE.href]], chips: STARTERS };
}
