// Owner control panel actions (control.html). Reached through api/stats.js, which checks the sign-in first.
// Invitations live in GitHub as invites/<slug>.json; every change here is one commit, and Vercel redeploys in about a minute.
// Codes, collaborators and switches are kept in Blob under admin/ so they change at once, with no redeploy.
import { del } from '@vercel/blob';
import crypto from 'node:crypto';
import { list } from '@vercel/blob';
import { ENV, send, slugOk, cleanConfig, blobUrlOk, readInvite, istDay, readStore, writeStore, ledgerOf, priceFor, PERMS, permsOf, loginsOf, mail, esc } from './_lib.js';
import { hashPass, hashOk, passOk, setAdminPass, makeToken } from './_admin.js';
import { publicKey, subscribe, notifyAdmin, notifyPartner } from './_push.js';
import { bizControl, planOf, cardsUsed, BIZ_TYPES, adminPage, adminBooks, pageOf, takeInbox, takeJoins, SERVICES, adminPlan } from './_biz.js';
import { stayControl, staySummary } from './_stay.js';

/* ---------- GitHub ---------- */
const ghApi = (path, init = {}) => fetch(`https://api.github.com/repos/${ENV.ghRepo}/${path}`, {
  ...init,
  headers: { Authorization: `Bearer ${ENV.ghToken}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(init.headers || {}) },
});
async function ghJson(path, init) {
  const r = await ghApi(path, init), t = await r.text();
  if (!r.ok) { const e = new Error(`GitHub ${r.status}: ${t.slice(0, 200)}`); e.status = r.status; throw e; }
  return t ? JSON.parse(t) : {};
}
async function head() {
  const ref = await ghJson(`git/ref/heads/${encodeURIComponent(ENV.ghBranch)}`);
  const c = await ghJson(`git/commits/${ref.object.sha}`);
  return { sha: ref.object.sha, tree: c.tree.sha };
}
async function textAt(path) {
  const j = await ghJson(`contents/${path}?ref=${encodeURIComponent(ENV.ghBranch)}`);
  return Buffer.from(j.content || '', 'base64').toString('utf8');
}
/* one commit with several files written (content) or removed (content: null) */
async function commit(changes, message) {
  for (let i = 0; i < 3; i++) {
    const h = await head();
    const tree = await ghJson('git/trees', { method: 'POST', body: JSON.stringify({
      base_tree: h.tree,
      tree: changes.map(c => c.content == null ? { path: c.path, mode: '100644', type: 'blob', sha: null } : { path: c.path, mode: '100644', type: 'blob', content: c.content }),
    }) });
    const cm = await ghJson('git/commits', { method: 'POST', body: JSON.stringify({ message, tree: tree.sha, parents: [h.sha] }) });
    const r = await ghApi(`git/refs/heads/${encodeURIComponent(ENV.ghBranch)}`, { method: 'PATCH', body: JSON.stringify({ sha: cm.sha }) });
    if (r.ok) return cm.sha;
    if (r.status !== 422 && r.status !== 409) throw new Error('GitHub update failed: ' + r.status);
  }
  throw new Error('The site changed while saving. Please try again.');
}
const inviteJson = d => JSON.stringify(d, null, 2) + '\n';

/* ---------- invitations ---------- */
const DAY = 864e5, iso = t => new Date(t).toISOString().slice(0, 10);
const isDemo = s => /^(demo|test)-/.test(s);
function statusOf(d, slug) {
  if (isDemo(slug)) return 'demo';
  if (d.pausedUntil) return 'paused';
  if (d.activeUntil && d.activeUntil < istDay()) return 'expired';
  return 'live';
}
function summary(slug, d, extra = {}) {
  const g = d.groom || {}, b = d.bride || {}, e = d.event || {}, m = d.music || {};
  return {
    slug, status: statusOf(d, slug), template: d.template || 'letter',
    couple: [g.short || g.name, b.short || b.name].filter(Boolean).join(' & '),
    groom: g.name || '', bride: b.name || '', event: e.label || '', date: e.date || '', venue: (d.venue || {}).name || '',
    from: d.activeFrom || '', until: d.activeUntil || '', pausedUntil: d.pausedUntil || '', orderId: d.orderId || '',
    song: !!m.file, note: d.adminNote || '', partner: d.partner || '', ...extra,
  };
}
async function listInvites() {
  const items = await ghJson(`contents/invites?ref=${encodeURIComponent(ENV.ghBranch)}`);
  const files = items.filter(f => f.type === 'file' && f.name.endsWith('.json'));
  const dirs = new Set(items.filter(f => f.type === 'dir').map(f => f.name));
  const out = await Promise.all(files.map(async f => {
    const slug = f.name.slice(0, -5);
    try {
      const blob = await ghJson(`git/blobs/${f.sha}`);
      const d = JSON.parse(Buffer.from(blob.content || '', 'base64').toString('utf8'));
      return summary(slug, d, { folder: dirs.has(slug), size: f.size });
    } catch { return { slug, status: 'broken', couple: '', template: '', size: f.size }; }
  }));
  return out.sort((a, b) => (b.from || '').localeCompare(a.from || '') || a.slug.localeCompare(b.slug));
}
async function mustRead(slug) {
  if (!/^[a-z0-9-]{2,40}$/.test(String(slug))) throw Object.assign(new Error('That address is not valid.'), { code: 400 });
  const d = await readInvite(slug);
  if (!d) throw Object.assign(new Error(`No invitation at ${slug}.`), { code: 404 });
  return d;
}
/* the admin may set the dates and a private note; everything else passes the same check as a customer's design */
function adminClean(data, keep = {}) {
  const c = cleanConfig(data);
  if (!c) throw Object.assign(new Error('That invitation file could not be read (bad JSON or too large).'), { code: 400 });
  const re = /^\d{4}-\d{2}-\d{2}$/;
  for (const k of ['activeFrom', 'activeUntil', 'pausedUntil']) { const v = data[k] ?? keep[k]; if (re.test(String(v || ''))) c[k] = v; }
  for (const k of ['orderId', 'adminNote', 'partner']) { const v = data[k] ?? keep[k]; if (v) c[k] = String(v).slice(0, 300); }
  return c;
}
/* Blob files the invitation uses (song, photos), for removal with it */
function mediaOf(d) {
  const out = [];
  const walk = v => { if (typeof v === 'string') { if (blobUrlOk(v)) out.push(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(d);
  return [...new Set(out)];
}
async function folderFiles(slug) {
  try { return (await ghJson(`contents/invites/${slug}?ref=${encodeURIComponent(ENV.ghBranch)}`)).filter(f => f.type === 'file').map(f => f.path); }
  catch (e) { if (e.status === 404) return []; throw e; }
}

/* ---------- site settings (site.js) and template visibility (templates.js) ---------- */
const SITE_KEYS = { whatsapp: 'str', email: 'str', instagram: 'str', upiId: 'str', upiName: 'str', paymentLink: 'str', autoPay: 'bool', notice: 'str', ordersOpen: 'bool' };
const valRe = '("(?:[^"\\\\]|\\\\.)*"|true|false|-?\\d+(?:\\.\\d+)?)';
function readSite(txt) {
  const o = {};
  for (const k of Object.keys(SITE_KEYS)) { const m = txt.match(new RegExp(`\\n\\s*${k}:\\s*${valRe}`)); if (m) o[k] = JSON.parse(m[1]); }
  if (!('ordersOpen' in o)) o.ordersOpen = true;
  if (!('notice' in o)) o.notice = '';
  return o;
}
function writeSite(txt, vals) {
  for (const [k, kind] of Object.entries(SITE_KEYS)) {
    if (!(k in vals)) continue;
    let v = vals[k];
    v = kind === 'bool' ? !!v : String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').slice(0, 300);
    if (k === 'whatsapp') v = v.replace(/\D/g, '');
    const re = new RegExp(`(\\n\\s*${k}:\\s*)${valRe}`);
    if (re.test(txt)) txt = txt.replace(re, (_, a) => a + JSON.stringify(v));
    else txt = txt.replace(/\n\s*currency:/, m => `\n  ${k}: ${JSON.stringify(v)},${m}`);
  }
  return txt;
}
function readTemplates(txt) {
  const out = [], re = /\{id:"([a-z0-9-]+)"([\s\S]*?)enabled:(true|false)/g;
  let m;
  while ((m = re.exec(txt))) {
    const body = m[2], pick = k => (body.match(new RegExp(`\\b${k}:"([^"]*)"`)) || [])[1] || '';
    const price = +(body.match(/\bprice:\s*(\d+)/) || [])[1] || 199;
    out.push({ id: m[1], name: pick('name'), mood: pick('mood'), thumb: pick('thumb'), price, std: m[1].startsWith('std-'), enabled: m[3] === 'true' });
  }
  return out;
}
function setTemplates(txt, ids, on) {
  const want = new Set(ids);
  return txt.replace(/\{id:"([a-z0-9-]+)"([\s\S]*?)enabled:(true|false)/g, (all, id, body) => want.has(id) ? `{id:"${id}"${body}enabled:${on ? 'true' : 'false'}` : all);
}

/* ---------- codes (merged with DISCOUNT_CODES in _lib.js) and collaborators ---------- */
function cleanCodes(raw) {
  const out = {};
  for (const [k0, c] of Object.entries(raw || {})) {
    const k = String(k0).trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 30);
    if (!k || !c || typeof c !== 'object') continue;
    const o = {};
    if (+c.pct > 0) o.pct = Math.min(100, Math.round(+c.pct)); else if (+c.off > 0) o.off = Math.round(+c.off);
    if (!o.pct && !o.off) continue;
    if (+c.max > 0) o.max = Math.round(+c.max);
    if (/^\d{4}-\d{2}-\d{2}$/.test(c.until || '')) o.until = c.until;
    if (Array.isArray(c.tpl) && c.tpl.length) o.tpl = c.tpl.map(String).filter(t => /^[a-z0-9-]{2,40}$/.test(t)).slice(0, 200);
    if (c.partner) o.partner = String(c.partner).replace(/[^\w-]/g, '').slice(0, 40);
    if (c.disabled) o.disabled = true;
    if (c.note) o.note = String(c.note).slice(0, 200);
    out[k] = o;
  }
  return out;
}
function cleanPartners(raw) {
  const s = (v, n = 120) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  return (Array.isArray(raw) ? raw : []).slice(0, 500).map(p => ({
    id: s(p.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, '') || Math.random().toString(36).slice(2, 10),
    name: s(p.name), handle: s(p.handle, 60).replace(/^@/, ''), platform: s(p.platform, 30), followers: s(p.followers, 20),
    phone: s(p.phone, 20), email: s(p.email), city: s(p.city, 60),
    status: ['prospect', 'contacted', 'active', 'paused', 'ended'].includes(p.status) ? p.status : 'prospect',
    commType: p.commType === 'flat' ? 'flat' : 'pct', commValue: Math.max(0, Math.min(100000, +p.commValue || 0)),
    since: /^\d{4}-\d{2}-\d{2}$/.test(p.since || '') ? p.since : '',
    perms: Object.fromEntries(Object.keys(PERMS).map(k => [k, p.perms && k in p.perms ? !!p.perms[k] : PERMS[k]])), codeMaxPct: Math.max(1, Math.min(100, Math.round(+p.codeMaxPct || 10))),
    loginOn: !!p.loginOn, discountPct: Math.max(0, Math.min(100, Math.round(+p.discountPct || 0))), freePages: Math.max(0, Math.min(1000, Math.round(+p.freePages || 0))),
    passHash: typeof p.passHash === 'string' && p.passHash.startsWith('scrypt$') ? p.passHash : '',
    notes: s(p.notes, 1000),
    kind: ['business', 'stay'].includes(p.kind) ? p.kind : 'creator', bizType: BIZ_TYPES[p.bizType] ? p.bizType : '',
    trialEnd: /^\d{4}-\d{2}-\d{2}$/.test(p.trialEnd || '') ? p.trialEnd : '', cardsPerMonth: Math.max(0, Math.min(1000, Math.round(+p.cardsPerMonth || 0))),
    planOverride: ['free', 'pay'].includes(p.planOverride) ? p.planOverride : '',
    ...(/^\d{4}-\d{2}-\d{2}$/.test(p.paidUntil || '') ? { paidUntil: p.paidUntil } : {}), ...(Array.isArray(p.planPays) && p.planPays.length ? { planPays: p.planPays } : {}),
    ...(p.sub && typeof p.sub === 'object' && p.sub.id ? { sub: p.sub } : {}),
    payouts: (Array.isArray(p.payouts) ? p.payouts : []).slice(0, 300).map(x => ({ date: /^\d{4}-\d{2}-\d{2}$/.test(x.date || '') ? x.date : istDay(), amount: Math.max(0, +x.amount || 0), note: s(x.note, 200) })),
  })).filter(p => p.name);
}

/* 8 random characters with a capital, a small letter and a number; no look-alikes (0/O, 1/l/I) */
function newPass() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ', a = 'abcdefghijkmnopqrstuvwxyz', n = '23456789', all8 = A + a + n, pick = s => s[crypto.randomInt(s.length)];
  const ch = [pick(A), pick(a), pick(n), ...Array.from({ length: 5 }, () => pick(all8))];
  for (let i = ch.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [ch[i], ch[j]] = [ch[j], ch[i]]; }
  return ch.join('');
}
const safePartner = p => { const { passHash, ...rest } = p; return { ...rest, hasLogin: !!passHash, ...(['business', 'stay'].includes(p.kind) ? { plan: planOf(p) } : {}) }; };
/* every recorded use of the collaborator's codes (codes/<CODE>/...), with the amount when it was recorded */
async function codeUsesFor(id) {
  const codes = Object.entries(await readStore('codes', {})).filter(([, c]) => c.partner === id).map(([k]) => k);
  const out = [];
  for (const code of codes) {
    const { blobs } = await list({ prefix: `codes/${code}/`, limit: 1000 });
    const got = await Promise.all(blobs.slice(0, 500).map(b => fetch(b.url).then(r => r.ok ? r.json() : {}).catch(() => ({}))));
    blobs.slice(0, 500).forEach((b, i) => { const d = got[i] || {}; out.push({ code, at: d.at || b.uploadedAt, slug: d.slug || '', tpl: d.tpl || '', amount: +d.amount || 0, free: String(d.ref || '').startsWith('code-') }); });
  }
  return out.sort((a, b) => String(b.at).localeCompare(String(a.at)));
}

/* ---------- a collaborator's own dashboard (partner.html), signed in with their own account ---------- */
export async function partnerControl(req, res, p) {
  const a = String((req.query || {}).a || (req.body || {}).a || 'me'), body = req.method === 'POST' ? (req.body || {}) : {}, perm = permsOf(p);
  const no = () => send(res, 403, { error: 'Your account does not have this option. Please contact us.' });
  try {
    if (a === 'stay' || a.startsWith('stay.') || (p.kind === 'stay' && a.startsWith('sub.'))) return await stayControl(req, res, p, a, body);
    if (a === 'biz' || a.startsWith('biz.') || a.startsWith('sub.')) return await bizControl(req, res, p, a, body);
    if (a === 'activity') { if (!perm.activity) return no(); return send(res, 200, { logins: (await loginsOf(p.id)).map(({ ua, ...x }) => x) }); }
    if (a === 'password') {
      if (!perm.password) return no();
      const all = await readStore('partners', []), me = all.find(x => x.id === p.id);
      if (!hashOk(String(body.old || ''), me.passHash)) return send(res, 400, { error: 'Your current password is not right.' });
      const nw = String(body.new || '');
      if (nw.length < 8) return send(res, 400, { error: 'Use at least 8 characters for the new password.' });
      me.passHash = hashPass(nw); await writeStore('partners', all);
      return send(res, 200, { ok: true });
    }
    if (a === 'code.create' || a === 'code.toggle') {
      if (!perm.codes) return no();
      const all = await readStore('codes', {}), env = (() => { try { return Object.keys(JSON.parse(process.env.DISCOUNT_CODES || '{}')).map(k => k.toUpperCase()); } catch { return []; } })();
      const k = String(body.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 30);
      if (a === 'code.toggle') {
        if (!all[k] || all[k].partner !== p.id) return send(res, 404, { error: 'That is not one of your codes.' });
        if (all[k].disabled) delete all[k].disabled; else all[k].disabled = true;
        await writeStore('codes', all); return send(res, 200, { ok: true });
      }
      const pct = Math.round(+body.pct || 0), max = p.codeMaxPct || 10, mine = Object.values(all).filter(c => c.partner === p.id).length;
      if (k.length < 4) return send(res, 400, { error: 'Use at least 4 letters or numbers for the code.' });
      if (all[k] || env.includes(k)) return send(res, 409, { error: 'That code is taken. Try another.' });
      if (pct < 1 || pct > max) return send(res, 400, { error: `Choose a discount from 1% to ${max}%.` });
      if (mine >= 20) return send(res, 400, { error: 'You have 20 codes already. Switch one off or ask us.' });
      all[k] = { pct, partner: p.id, by: 'partner', note: `made by ${p.name}`, ...(+body.max > 0 ? { max: Math.round(+body.max) } : {}), ...(/^\d{4}-\d{2}-\d{2}$/.test(body.until || '') ? { until: body.until } : {}) };
      await writeStore('codes', all); return send(res, 200, { ok: true, code: k });
    }
    if (a === 'domain.request') {
      if (!perm.domains) return no();
      const slug = String(body.slug || ''), d = await readInvite(slug).catch(() => null);
      if (!d || d.partner !== p.id) return send(res, 404, { error: 'That page is not one of yours.' });
      const all = await readStore('requests', []);
      if (all.some(r => r.slug === slug && r.status === 'pending')) return send(res, 409, { error: 'You have already asked for this page to be removed.' });
      const r = { rid: crypto.randomBytes(6).toString('hex'), pid: p.id, name: p.name, slug, kind: 'delete', reason: String(body.reason || '').slice(0, 300), at: new Date().toISOString(), status: 'pending' };
      all.unshift(r); await writeStore('requests', all.slice(0, 500));
      await notifyAdmin({ title: 'Removal request', body: `${p.name} asks to remove ${slug}.${ENV.domain}${r.reason ? ' · ' + r.reason.slice(0, 80) : ''}`, url: '/control.html#requests', tag: `req-${r.rid}` });
      if (ENV.ownerEmail) await mail(ENV.ownerEmail, `Removal request: ${slug}`, `<p><b>${esc(p.name)}</b> asks to remove <b>${esc(slug)}.${esc(ENV.domain)}</b>.</p><p>Reason: ${esc(r.reason || '-')}</p><p>Approve or reject it in the admin panel: https://${esc(ENV.domain)}/control.html#requests</p>`).catch(() => {});
      return send(res, 200, { ok: true, request: r });
    }
    if (a === 'push.key') return send(res, 200, { key: await publicKey() });
    if (a === 'push.sub') { if (!(await subscribe(p.id, body.sub, body.on !== false))) return send(res, 400, { error: 'This browser did not give a usable subscription.' }); return send(res, 200, { ok: true }); }
    if (a === 'push.test') { const n = await notifyPartner(p.id, { title: 'Notifications are on', body: 'You will hear from us here when your pages go live, your codes are used and your requests are answered.', tag: 'test' }); return send(res, 200, { ok: true, sent: n }); }
    if (a !== 'me') return send(res, 400, { error: 'Unknown action.' });
    const [ledger, invites, uses, codesAll] = await Promise.all([ledgerOf(p.id), ENV.ghToken ? listInvites().catch(() => []) : [], codeUsesFor(p.id), readStore('codes', {})]);
    const usedFree = ledger.filter(e => e.free).length;
    const commission = uses.reduce((s, u) => s + (p.commType === 'flat' ? (u.free ? 0 : p.commValue) : u.amount * p.commValue / 100), 0);
    const paidOut = (p.payouts || []).reduce((s, x) => s + (+x.amount || 0), 0);
    return send(res, 200, {
      me: { id: p.id, name: p.name, handle: p.handle, status: p.status, since: p.since, kind: ['business', 'stay'].includes(p.kind) ? p.kind : 'creator' }, perms: perm, codeMaxPct: p.codeMaxPct || 10,
      requests: (await readStore('requests', [])).filter(r => r.pid === p.id).slice(0, 50),
      deal: { discountPct: p.discountPct || 0, freePages: p.freePages || 0, freeLeft: Math.max(0, (p.freePages || 0) - usedFree), commType: p.commType, commValue: p.commValue,
        sample: [['letter', 'The Letter'], ['garden', 'Swaying Garden'], ['std-cotton', 'Save the Date']].map(([t, n]) => { const b = priceFor(t); return { name: n, base: b, price: Math.max(0, b - Math.round(b * (p.discountPct || 0) / 100)) }; }) },
      codes: Object.entries(codesAll).filter(([, c]) => c.partner === p.id && (!c.disabled || c.by === 'partner')).map(([k, c]) => ({ code: k, pct: c.pct || 0, off: c.off || 0, until: c.until || '', max: c.max || 0, on: !c.disabled, mine: c.by === 'partner', used: uses.filter(u => u.code === k).length })),
      referral: `https://${ENV.domain}/?ref=${p.id}`,
      ledger, pages: invites.filter(i => i.partner === p.id).map(i => ({ slug: i.slug, couple: i.couple, template: i.template, until: i.until, status: i.status, date: i.date })),
      uses: perm.sales ? uses.map(u => ({ code: u.code, at: u.at, amount: u.amount, free: u.free })) : [],
      money: perm.sales ? { commission: Math.round(commission), paidOut, due: Math.max(0, Math.round(commission - paidOut)), payouts: p.payouts || [] } : null,
      domain: ENV.domain,
    });
  } catch (e) { console.error('partner me', String(e.message || e).slice(0, 300)); return send(res, e.code === 503 ? 503 : 500, { error: e.code === 503 ? e.message : 'Could not load your account just now.' }); }
}

/* ---------- the dispatcher ---------- */
/* partners.save and codes.save send the names the browser had loaded (had) */
const RELOAD = 'Please reload this page first, then save again.';
export async function control(req, res) {
  const q = req.query || {}, body = req.method === 'POST' ? (req.body || {}) : {}, a = String(body.a || q.a || '');
  const needGh = !a.startsWith('codes') && !a.startsWith('partner') && !a.startsWith('admin') && !a.startsWith('push') && a !== 'flags';
  if (needGh && (!ENV.ghToken || !ENV.ghRepo)) return send(res, 503, { error: 'GITHUB_TOKEN and GITHUB_REPO are not set in Vercel.' });
  try {
    switch (a) {
      case 'invites': return send(res, 200, { invites: await listInvites(), domain: ENV.domain, today: istDay() });
      case 'invite': { const d = await mustRead(q.slug || body.slug); return send(res, 200, { slug: q.slug || body.slug, data: d, media: mediaOf(d) }); }

      case 'invite.save': {
        const { slug, data, isNew } = body;
        if (isNew ? !slugOk(slug) : !/^[a-z0-9-]{2,40}$/.test(String(slug))) return send(res, 400, { error: 'Address must be 3 to 40 lowercase letters, numbers or hyphens, and not a reserved word.' });
        const have = await readInvite(slug);
        if (isNew && have) return send(res, 409, { error: `${slug} is already taken.` });
        if (!isNew && !have) return send(res, 404, { error: `No invitation at ${slug}.` });
        const c = adminClean(data || {}, have || {});
        if (isNew && !c.activeFrom) c.activeFrom = istDay();
        if (isNew && !c.activeUntil) c.activeUntil = iso(Date.now() + ENV.days * DAY);
        await commit([{ path: `invites/${slug}.json`, content: inviteJson(c) }], `${isNew ? 'Add' : 'Edit'} invitation ${slug} (admin)`);
        return send(res, 200, { ok: true, invite: summary(slug, c) });
      }
      case 'invite.extend': {
        const d = await mustRead(body.slug);
        const days = Math.max(1, Math.min(3650, +body.days || ENV.days));
        const today = istDay(), base = body.until && /^\d{4}-\d{2}-\d{2}$/.test(body.until) ? null : ((d.pausedUntil || d.activeUntil || today) > today ? (d.pausedUntil || d.activeUntil) : today);
        const until = body.until && /^\d{4}-\d{2}-\d{2}$/.test(body.until) ? body.until : iso(Date.parse(base + 'T00:00:00Z') + days * DAY);
        if (d.pausedUntil) d.pausedUntil = until; else d.activeUntil = until;
        await commit([{ path: `invites/${body.slug}.json`, content: inviteJson(d) }], `Invitation ${body.slug} live until ${until} (admin)`);
        return send(res, 200, { ok: true, invite: summary(body.slug, d) });
      }
      case 'invite.pause': case 'invite.resume': {
        const d = await mustRead(body.slug);
        if (a === 'invite.pause') { if (!d.pausedUntil) { d.pausedUntil = d.activeUntil || iso(Date.now() + ENV.days * DAY); d.activeUntil = iso(Date.now() - 2 * DAY); } }
        else if (d.pausedUntil) { d.activeUntil = d.pausedUntil; delete d.pausedUntil; }
        await commit([{ path: `invites/${body.slug}.json`, content: inviteJson(d) }], `${a === 'invite.pause' ? 'Pause' : 'Resume'} invitation ${body.slug} (admin)`);
        return send(res, 200, { ok: true, invite: summary(body.slug, d) });
      }
      case 'invite.rename': {
        const { slug, to } = body;
        if (!slugOk(to)) return send(res, 400, { error: 'The new address must be 3 to 40 lowercase letters, numbers or hyphens, and not a reserved word.' });
        const d = await mustRead(slug);
        if (await readInvite(to)) return send(res, 409, { error: `${to} is already taken.` });
        const extra = await folderFiles(slug);
        if (extra.length) return send(res, 400, { error: 'This invitation has its own song folder in the repository; move it by hand.' });
        await commit([{ path: `invites/${to}.json`, content: inviteJson(d) }, { path: `invites/${slug}.json`, content: null }], `Move invitation ${slug} to ${to} (admin)`);
        return send(res, 200, { ok: true, invite: summary(to, d) });
      }
      case 'invite.delete': {
        const slugs = [...new Set((Array.isArray(body.slugs) ? body.slugs : [body.slug]).map(String))].filter(s => /^[a-z0-9-]{2,40}$/.test(s)).slice(0, 200);
        if (!slugs.length) return send(res, 400, { error: 'Choose at least one invitation.' });
        const changes = [], media = [], gone = [];
        for (const s of slugs) {
          const d = await readInvite(s);
          if (!d) continue;
          gone.push(s); changes.push({ path: `invites/${s}.json`, content: null });
          for (const p of await folderFiles(s)) changes.push({ path: p, content: null });
          if (body.media) media.push(...mediaOf(d));
        }
        if (!changes.length) return send(res, 404, { error: 'None of those invitations exist any more.' });
        await commit(changes, gone.length === 1 ? `Remove invitation ${gone[0]} (admin)` : `Remove ${gone.length} invitations (admin)`);
        let removedMedia = 0;
        if (media.length) { try { await del(media); removedMedia = media.length; } catch (e) { console.error('media delete', String(e.message || e).slice(0, 200)); } }
        return send(res, 200, { ok: true, removed: gone, removedMedia });
      }

      case 'site': {
        const [s, t] = await Promise.all([textAt('site.js'), textAt('templates.js')]);
        return send(res, 200, { settings: readSite(s), templates: readTemplates(t) });
      }
      case 'site.save': {
        const before = await textAt('site.js'), after = writeSite(before, body.settings || {});
        if (after !== before) await commit([{ path: 'site.js', content: after }], 'Site settings (admin)');
        const vals = readSite(after);
        await writeStore('flags', { ordersOpen: vals.ordersOpen !== false, at: new Date().toISOString() });
        return send(res, 200, { ok: true, settings: vals, changed: after !== before });
      }
      case 'templates.set': {
        const ids = (Array.isArray(body.ids) ? body.ids : []).map(String).filter(x => /^[a-z0-9-]{2,40}$/.test(x));
        if (!ids.length) return send(res, 400, { error: 'Choose at least one template.' });
        const before = await textAt('templates.js'), after = setTemplates(before, ids, !!body.enabled);
        if (after !== before) await commit([{ path: 'templates.js', content: after }], `${body.enabled ? 'Show' : 'Hide'} ${ids.length === 1 ? ids[0] : ids.length + ' templates'} (admin)`);
        return send(res, 200, { ok: true, templates: readTemplates(after) });
      }

      case 'codes': {
        let env = {}; try { env = JSON.parse(process.env.DISCOUNT_CODES || '{}'); } catch {}
        return send(res, 200, { codes: await readStore('codes', {}), env: Object.keys(env).map(k => k.toUpperCase()) });
      }
      case 'codes.save': {
        if (!Array.isArray(body.had)) return send(res, 409, { error: RELOAD });
        const had = new Set(body.had.map(String)), now = await readStore('codes', {}), c = cleanCodes(body.codes);
        for (const k in now) if (!had.has(k) && !c[k]) c[k] = now[k];
        await writeStore('codes', c); return send(res, 200, { ok: true, codes: c }); }
      case 'partners': return send(res, 200, { partners: (await readStore('partners', [])).map(safePartner) });
      case 'partners.save': {
        /* the browser never sees password hashes: keep each collaborator's from the stored copy */
        if (!Array.isArray(body.had)) return send(res, 409, { error: RELOAD });
        const now = await readStore('partners', []), had = new Set(body.had.map(String)), old = Object.fromEntries(now.map(p => [p.id, p]));
        const p = cleanPartners((Array.isArray(body.partners) ? body.partners : []).map(x => ({ ...x, passHash: (old[x.id] || {}).passHash || '', sub: (old[x.id] || {}).sub,
          /* payments and Payment needed are changed only by partner.plan */
          paidUntil: (old[x.id] || {}).paidUntil, planPays: (old[x.id] || {}).planPays, planOverride: x.planOverride === 'free' ? 'free' : (old[x.id] || {}).planOverride === 'pay' ? 'pay' : '' })));
        /* an account this browser never loaded is kept as it is: only what was on its list can be removed */
        for (const x of now) if (!had.has(x.id) && !p.some(y => y.id === x.id)) p.push(x);
        await writeStore('partners', p);
        return send(res, 200, { ok: true, partners: p.map(safePartner) });
      }
      case 'partner.password': {
        const all = await readStore('partners', []), p = all.find(x => x.id === body.id);
        if (!p) return send(res, 404, { error: 'No such collaborator.' });
        const pw = newPass();
        p.passHash = hashPass(pw); p.loginOn = true;
        await writeStore('partners', all);
        return send(res, 200, { ok: true, password: pw, partner: safePartner(p) });
      }
      case 'partner.plan': { const p = await adminPlan(body.id, body); return send(res, 200, { ok: true, partner: safePartner(p), plan: planOf(p) }); }
      case 'partner.detail': {
        const p = (await readStore('partners', [])).find(x => x.id === (q.id || body.id));
        if (!p) return send(res, 404, { error: 'No such collaborator.' });
        const [ledger, invites, uses, logins, reqs] = await Promise.all([ledgerOf(p.id), ENV.ghToken ? listInvites().catch(() => []) : [], codeUsesFor(p.id), loginsOf(p.id), readStore('requests', [])]);
        let biz = null;
        if (p.kind === 'business') {
          const d = await takeInbox(p).catch(() => null), month = istDay().slice(0, 7), today = istDay();
          const B = d ? d.bookings.filter(b => b.status !== 'cancelled') : [];
          biz = { plan: planOf(p), cardsUsed: await cardsUsed(p, ledger), venue: d ? d.settings.venueName : '', spaces: d ? d.settings.spaces.length : 0,
            bookings: B.filter(b => b.status !== 'blocked').length, upcoming: B.filter(b => b.date >= today && b.status !== 'blocked').length,
            collectedMonth: B.reduce((s2, b) => s2 + (b.payments || []).filter(x => String(x.date).startsWith(month)).reduce((t, x) => t + (x.kind === 'refund' ? -x.amount : x.amount), 0), 0),
            publicUrl: `https://${ENV.domain}/venue.html?v=${p.id}`, page: d ? pageOf(p, d) : null, types: BIZ_TYPES };
        }
        return send(res, 200, { partner: safePartner(p), ledger, pages: invites.filter(i => i.partner === p.id), uses, logins, requests: reqs.filter(r => r.pid === p.id), biz, stay: p.kind === 'stay' ? await staySummary(p).catch(() => ({ plan: planOf(p), props: null })) : null });
      }
      case 'partner.page': case 'partner.page.photo': case 'partner.page.photo.del': case 'partner.page.first': case 'partner.page.logo': case 'partner.page.review': {
        const p = (await readStore('partners', [])).find(x => x.id === body.id);
        if (!p || p.kind !== 'business') return send(res, 404, { error: 'No such business.' });
        return send(res, 200, { ok: true, page: await adminPage(p, a, body) });
      }
      case 'partner.books': case 'partner.books.txn': case 'partner.books.txn.del': case 'partner.books.accounts': case 'partner.books.import': case 'partner.books.undo': {
        if (a !== 'partner.books' && req.method !== 'POST') return send(res, 405, { error: 'Unknown action.' });
        const p = (await readStore('partners', [])).find(x => x.id === (body.id || q.id));
        if (!p || p.kind !== 'business') return send(res, 404, { error: 'No such business.' });
        return send(res, 200, { ok: true, books: await adminBooks(p, a, body) });
      }
      /* wedding services that filled in join.html */
      case 'joins': return send(res, 200, { joins: await takeJoins(), services: SERVICES });
      case 'join.set': {
        const all = await takeJoins(), j = all.find(x => x.id === body.id);
        if (!j || j.status === 'invited') return send(res, 404, { error: 'That form is not in the list any more.' });
        if (body.status === 'deleted') all.splice(all.indexOf(j), 1); else j.status = body.status === 'declined' ? 'declined' : 'new';
        await writeStore('joins', all);
        return send(res, 200, { ok: true, joins: all });
      }
      /* their account, made from the form: a collaborator, or a business with the calendar and accounts */
      case 'join.invite': {
        const joins = await takeJoins(), j = joins.find(x => x.id === body.id);
        if (!j || j.status === 'invited') return send(res, 404, { error: 'That form is not in the list any more.' });
        const all = await readStore('partners', []), biz = body.kind === 'business', stay = body.kind === 'stay', what = j.other || SERVICES[j.service];
        const base = j.name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 34) || 'partner';
        let id = base; for (let n = 2; all.some(x => x.id === id); n++) id = `${base}-${n}`;
        const today = istDay(), pw = newPass();
        const [p] = cleanPartners([{ id, name: j.name, handle: j.insta, platform: what, phone: j.phone, email: j.email, city: j.city, status: 'active', commType: 'pct', commValue: 10, since: today, loginOn: true,
          notes: [what, j.contact && `Contact: ${j.contact}`, j.website, j.about].filter(Boolean).join(' · '), kind: biz ? 'business' : stay ? 'stay' : 'creator', bizType: biz ? (j.service === 'hall' ? 'auditorium' : j.service === 'planner' ? 'events' : 'team') : '',
          ...(biz || stay ? { trialEnd: istDay(Date.now() + 30 * 864e5), cardsPerMonth: biz ? 10 : 0, planOverride: body.pay ? 'pay' : '' } : {}) }]);
        p.passHash = hashPass(pw); all.push(p); await writeStore('partners', all);
        j.status = 'invited'; j.pid = id; j.invitedAt = new Date().toISOString(); await writeStore('joins', joins);
        return send(res, 200, { ok: true, password: pw, partner: safePartner(p), contact: j.contact, joins });
      }
      case 'admin.password': {
        if (!(await passOk(String(body.current || '')))) { await new Promise(r => setTimeout(r, 900)); return send(res, 400, { error: 'Your current password is not right.' }); }
        const nw = String(body.new || '');
        if (nw.length < 10) return send(res, 400, { error: 'Use at least 10 characters for the new password.' });
        if (nw === String(body.current)) return send(res, 400, { error: 'The new password is the same as the old one.' });
        await setAdminPass(nw, !!body.signOut);
        return send(res, 200, { ok: true, token: makeToken() });
      }
      case 'push.key': return send(res, 200, { key: await publicKey() });
      case 'push.sub': if (!(await subscribe('admin', body.sub, body.on !== false))) return send(res, 400, { error: 'This browser did not give a usable subscription.' }); return send(res, 200, { ok: true });
      case 'push.test': return send(res, 200, { ok: true, sent: await notifyAdmin({ title: 'Notifications are on', body: 'New orders and collaborator requests will show up here.', tag: 'test' }) });
      case 'requests': return send(res, 200, { requests: await readStore('requests', []) });
      case 'request.decide': {
        const all = await readStore('requests', []), r = all.find(x => x.rid === body.rid);
        if (!r || r.status !== 'pending') return send(res, 404, { error: 'That request is no longer waiting.' });
        let removed = false;
        if (body.approve) {
          const d = await readInvite(r.slug);
          if (d) {
            const changes = [{ path: `invites/${r.slug}.json`, content: null }, ...(await folderFiles(r.slug)).map(path => ({ path, content: null }))];
            await commit(changes, `Remove invitation ${r.slug} (collaborator request approved)`);
            if (body.media) { const m = mediaOf(d); if (m.length) await del(m).catch(() => {}); }
            removed = true;
          }
        }
        r.status = body.approve ? 'approved' : 'rejected'; r.decidedAt = new Date().toISOString(); r.answer = String(body.answer || '').slice(0, 300);
        await writeStore('requests', all);
        await notifyPartner(r.pid, { title: body.approve ? 'Removal approved' : 'Removal request answered', body: `${r.slug}.${ENV.domain}${body.approve ? ' has been taken down.' : ' stays live.'}${r.answer ? ' ' + r.answer.slice(0, 100) : ''}`, tag: `req-${r.rid}` });
        return send(res, 200, { ok: true, request: r, removed });
      }

      case 'activity': {
        const cs = await ghJson(`commits?sha=${encodeURIComponent(ENV.ghBranch)}&per_page=40`);
        return send(res, 200, { commits: cs.map(c => ({ sha: c.sha.slice(0, 7), msg: (c.commit.message || '').split('\n')[0], at: c.commit.author && c.commit.author.date, url: c.html_url })) });
      }
      default: return send(res, 400, { error: 'Unknown action.' });
    }
  } catch (e) {
    console.error('control', a, String(e.message || e).slice(0, 300));
    return send(res, e.code || 500, { error: e.code ? e.message : 'Could not finish that: ' + String(e.message || e).slice(0, 200) });
  }
}
