/* Receives the enquiry form and passes it on to the address in ENQUIRY_WEBHOOK_URL (set in Vercel, never in the code).
 * The README explains how to connect a Google Sheet. Until it is set, the form tells the visitor to call instead. */
const TEXT = { name: 60, email: 120, role: 40, topic: 60, message: 1000 };
/* A leading = + - or @ would run as a formula in a spreadsheet. */
const safe = (v) => (/^[=+\-@\t\r]/.test(v) ? "'" + v : v);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, code: 'method' });
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  if (b.website) return res.status(200).json({ ok: true }); // hidden field, only bots fill it in
  const out = Object.fromEntries(Object.entries(TEXT).map(([k, max]) => [k, String(b[k] ?? '').trim().slice(0, max)]));
  const phone = String(b.phone ?? '');
  if (out.name.length < 2 || !/^[6-9]\d{9}$/.test(phone) || !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(out.email) || out.message.length < 10) return res.status(400).json({ ok: false, code: 'invalid' });
  const to = process.env.ENQUIRY_WEBHOOK_URL;
  if (!to) return res.status(503).json({ ok: false, code: 'not_connected' });
  try {
    const r = await fetch(to, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(Object.entries(out).map(([k, v]) => [k, safe(v)])), phone, receivedAt: new Date().toISOString() }), signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(String(r.status));
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('Enquiry could not be passed on:', e.message);
    return res.status(502).json({ ok: false, code: 'failed' });
  }
}
