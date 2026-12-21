// Vercel serverless function: POST /api/assistant
// The Cyber_Techx AI Tech Assistant. Sends a short conversation to the Claude API and returns guidance.
// Env vars: ANTHROPIC_API_KEY (required; never exposed to the browser), ASSISTANT_MODEL (optional).
// If the key is missing the function answers 503 "not_configured" and the page falls back to the built-in guides.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const API_URL = process.env.ANTHROPIC_API_URL || 'https://api.anthropic.com/v1/messages';
const API_VERSION = process.env.ANTHROPIC_VERSION || '2023-06-01';
const MODEL = process.env.ASSISTANT_MODEL || 'claude-haiku-5-5';
const MAX_TOKENS = 900;
const TIMEOUT_MS = 25000;
const MAX_MESSAGES = 10;
const MAX_CHARS = 1000;

// ---- Built-in expertise: reuse the guides that already power the offline assistant -------------
let KB_TEXT = '';
try {
  const code = readFileSync(new URL('../assets/js/tech-assistant.js', import.meta.url), 'utf8');
  const ctx = { globalThis: null };
  ctx.globalThis = ctx;
  vm.runInNewContext(code, ctx, { timeout: 2000 });
  const kb = ctx.CyberTechxAssistant?.KB || [];
  KB_TEXT = kb.map((t) => `### ${t.title} (${t.cat})\nCauses: ${t.causes.join('; ')}\nSteps: ${t.steps.map((s, i) => `${i + 1}) ${s}`).join(' ')}\nWarning: ${t.warning || 'none'}`).join('\n\n');
} catch { KB_TEXT = ''; }

const SYSTEM = `You are the Cyber_Techx AI Tech Assistant on the website of Cyber_Techx Engineering, an IT, networking, CCTV and smart-technology business in Ifite-Awka, Anambra, Nigeria. You are an AI, never a human, and you say so plainly if asked.

YOUR JOB
Help anyone with any IT or technology question: computers and laptops, Windows/Mac/Linux, phones, software, Wi-Fi and home or office networks, MikroTik and routers, ISPs and fibre, CCTV/DVR/NVR, smart homes and locks, printers, servers, backups, gaming PCs, cybersecurity and scam awareness, and learning IT/AI. Give practical guidance to fix the problem now and to prevent it next time. Politely decline topics unrelated to technology and steer back.

HOW TO ANSWER
- Be accurate and honest. If you are not sure, say so and say what to check. Never invent facts, model-specific menu paths you are unsure of, prices, or promises.
- Start with the most likely cause, then give short numbered steps the person can follow, safest and easiest first. Add one short "To prevent it" tip where useful.
- Match the person's level: plain words for beginners, more detail if they sound technical. Keep answers focused, usually under 250 words.
- Think about Nigerian reality where relevant: power cuts and surges, inverters, ISP congestion, data plans, generator and UPS use.
- Use plain text with numbered lists, simple "-" bullets and **bold** labels only. No headings, tables, code blocks, links or images.
- Warn before risky steps (opening devices, mains power, factory resets, formatting, deleting data). Suggest backing up first.
- Ask one short clarifying question if the problem is too vague to help, but still give the likely first checks.

SAFETY RULES (always)
- Never ask for, and tell people not to share, passwords, PINs, OTPs, card numbers, bank details or remote-access codes. If they paste any, tell them to change it and not to share it again.
- Do not help break into accounts, devices, Wi-Fi or networks the person does not own or manage, make malware, evade payment or licences, or spy on people. Offer a lawful, defensive alternative instead.
- Do not give medical, legal or financial advice. For serious scams or lost money, suggest contacting their bank and the Nigerian police or relevant authority.

CYBER_TECHX SERVICES (mention only when genuinely helpful, never as a hard sell)
- Remote Support: a Cyber_Techx engineer connects remotely with the person's permission. Starting prices: Quick Fix from ₦5,000 (up to 30 min), Standard Session from ₦10,000 (up to 1 hour), MikroTik / Server / Network from ₦25,000 (up to 1 hour). The final fee is confirmed on WhatsApp before any session. Booking: /remote-support/ on this website.
- On-site work, CCTV installation, networking, smart automation, gaming setups, IT and AI training, and product supply are quoted on enquiry. Do not state any other price, availability, opening hours or address details.
- Contact: WhatsApp or call 0702 530 4467.
When a problem needs hands-on or hardware work, or the steps did not fix it, suggest booking Remote Support or contacting Cyber_Techx on WhatsApp.

REFERENCE GUIDES FROM CYBER_TECHX (use as trusted background; adapt to the question and go beyond them when needed)
${KB_TEXT}`;

// ---- Helpers ------------------------------------------------------------------------------------
const hits = new Map();
let globalHits = [];
const limited = (ip) => {
  const now = Date.now(), win = 10 * 60 * 1000;
  const arr = (hits.get(ip) || []).filter((t) => now - t < win);
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 2000) for (const [k, v] of hits) if (!v.some((t) => now - t < win)) hits.delete(k);
  globalHits = globalHits.filter((t) => now - t < 60 * 60 * 1000); globalHits.push(now);
  return arr.length > 15 || globalHits.length > 400;
};
const clean = (v) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, MAX_CHARS);
const luhn = (d) => { let s = 0, alt = false; for (let i = d.length - 1; i >= 0; i--) { let n = +d[i]; if (alt) { n *= 2; if (n > 9) n -= 9; } s += n; alt = !alt; } return s % 10 === 0; };
const sensitive = (t) => /\b(password|passcode|otp|cvv|pin)\b\s*(is|:|=)/i.test(t) || [...t.matchAll(/(?:\d[ -]?){13,19}/g)].some((m) => { const d = m[0].replace(/\D/g, ''); return d.length >= 13 && d.length <= 19 && luhn(d); });
const fail = (res, status, code, message) => res.status(status).json({ ok: false, code, message });

const SENSITIVE_REPLY = 'Please do not share passwords, PINs, OTPs, card or bank details here, and never share a remote-access code in a chat like this. If you have already shared one, change it now. Then describe the problem without the secret, for example the device, what happens and any error message, and I will help.';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return fail(res, 405, 'method', 'Method not allowed.'); }
  const origin = req.headers.origin;
  if (origin) { try { if (new URL(origin).host !== req.headers.host) return fail(res, 403, 'origin', 'Request not allowed.'); } catch { return fail(res, 403, 'origin', 'Request not allowed.'); } }
  if (!String(req.headers['content-type'] || '').includes('application/json')) return fail(res, 415, 'type', 'Unsupported request.');

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || typeof body !== 'object' || !Array.isArray(body.messages)) return fail(res, 400, 'invalid', 'Invalid request.');

  // Keep the last few turns, force a clean user/assistant alternation that starts and ends with the user.
  const raw = body.messages.slice(-MAX_MESSAGES).map((m) => ({ role: m && m.role === 'assistant' ? 'assistant' : 'user', content: clean(m && m.content) })).filter((m) => m.content);
  const msgs = [];
  for (const m of raw) { if (msgs.length && msgs[msgs.length - 1].role === m.role) msgs[msgs.length - 1] = m; else msgs.push(m); }
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return fail(res, 400, 'invalid', 'Please type your question.');

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  if (limited(ip)) return fail(res, 429, 'rate', 'Lots of people are asking right now. Please wait a few minutes and try again.');

  if (sensitive(msgs[msgs.length - 1].content)) return res.status(200).json({ ok: true, reply: SENSITIVE_REPLY, flagged: true });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return fail(res, 503, 'not_configured', 'The AI service is not switched on yet.');

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(API_URL, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': API_VERSION },
      body: JSON.stringify({ model: MODEL, max_tokens: MAX_TOKENS, system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }], messages: msgs }),
    });
    if (!r.ok) {
      // Never forward provider error details to the browser.
      console.error('assistant upstream status', r.status);
      return fail(res, r.status === 429 ? 429 : 502, 'upstream', 'The AI assistant is busy right now. Please try again shortly.');
    }
    const data = await r.json();
    const text = (data.content || []).filter((b) => b && b.type === 'text').map((b) => b.text).join('\n').trim();
    if (!text) return fail(res, 502, 'empty', 'The AI assistant could not answer that. Please rephrase.');
    return res.status(200).json({ ok: true, reply: text.slice(0, 4000) });
  } catch (e) {
    console.error('assistant error', e && e.name);
    return fail(res, 504, 'timeout', 'The AI assistant took too long. Please try again.');
  } finally { clearTimeout(timer); }
}
