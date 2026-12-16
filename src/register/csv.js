/* Bulk upload for coaches: same columns as the Competitions & Tournaments template. */
import { EVENT_SETS, MDM } from '../data/config.js';
import { csvHeader, csvSample, emptyRow, eventsFromText, normDob, normGender, normSize, parseCSV } from '../utils/helpers.js';

export function downloadTemplate(a, v) {
  const url = URL.createObjectURL(new Blob(['﻿' + csvHeader(v) + '\n' + csvSample(v) + '\n'], { type: 'text/csv;charset=utf-8' }));
  const l = document.createElement('a');
  l.href = url; l.download = `${a.id}-${v.id}-template.csv`; l.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Reads a CSV into rows. Returns { rows, msg } or { error }. */
export async function readCsv(file, a, v) {
  if (!/\.csv$/i.test(file.name)) return { error: 'Upload a .csv file. Download the template if you need the format.' };
  const all = parseCSV((await file.text()).replace(/^﻿/, ''));
  const h = (all[0] || []).map((x) => x.toLowerCase()), col = (re) => h.findIndex((x) => re.test(x));
  const ix = { name: col(/name/), dob: col(/birth|dob/), weight: col(/weight|kg/), cat: col(/^category$/), evcat: col(/event ?category/), fide: col(/fide/), gender: col(/gender/), gr: col(/g\.?r|enr|roll/), tshirt: col(/shirt|size/), events: col(/^events?$/) };
  if (ix.name < 0 || ix.dob < 0) return { error: 'The column names are missing. Keep the first row of the template.' };
  const data = all.slice(1), max = MDM[a.sport].max, take = data.slice(0, max ?? data.length);
  if (!take.length) return { error: 'The file has no rows to import.' };
  const cell = (r, k) => (ix[k] < 0 ? '' : String(r[ix[k]] || '').trim());
  const rows = take.map((r) => {
    const events = v.eventSet ? eventsFromText(v.eventSet, cell(r, 'events')) : [];
    return {
      ...emptyRow(), name: cell(r, 'name'), dob: normDob(cell(r, 'dob')), gr: cell(r, 'gr'), tshirt: normSize(cell(r, 'tshirt')),
      gender: v.g === 'x' ? normGender(cell(r, 'gender')) : '',
      weight: v.wsel?.find((o) => o === cell(r, 'weight').replace(/\s|kg/gi, '').replace('-', '–')) || '',
      cat: v.cats?.find((c) => c === cell(r, 'cat').toUpperCase()) || '', fide: v.fide ? cell(r, 'fide').replace(/\D/g, '').slice(0, 4) : '',
      evcat: v.evcats?.find((c) => c.toLowerCase() === cell(r, 'evcat').toLowerCase()) || '',
      events, evTypes: (v.eventSet ? EVENT_SETS[v.eventSet] : []).filter((g) => g.items.some((it) => events.includes(it.id))).map((g) => g.stroke),
    };
  });
  const skipped = data.length - take.length;
  while (max && rows.length < max) rows.push(emptyRow());
  return { rows, msg: `Imported ${take.length} from ${file.name}.${skipped ? ` ${skipped} skipped, the most allowed is ${max}.` : ''} Check the details before you continue.` };
}
