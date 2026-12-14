// Owner control panel actions (control.html). Reached through api/stats.js, which checks the sign-in first.
// Invitations live in GitHub as invites/<slug>.json; every change here is one commit, and Vercel redeploys in about a minute.
// Codes, collaborators and switches are kept in Blob under admin/ so they change at once, with no redeploy.
import { del } from '@vercel/blob';
import { ENV, send, slugOk, cleanConfig, blobUrlOk, readInvite, istDay, readStore, writeStore } from './_lib.js';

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
    song: !!m.file, note: d.adminNote || '', ...extra,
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
  for (const k of ['orderId', 'adminNote']) { const v = data[k] ?? keep[k]; if (v) c[k] = String(v).slice(0, 300); }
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
    const price = +(body.match(/\bprice:(\d+)/) || [])[1] || (m[1].startsWith('std-') ? 49 : 199);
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
    notes: s(p.notes, 1000),
    payouts: (Array.isArray(p.payouts) ? p.payouts : []).slice(0, 300).map(x => ({ date: /^\d{4}-\d{2}-\d{2}$/.test(x.date || '') ? x.date : istDay(), amount: Math.max(0, +x.amount || 0), note: s(x.note, 200) })),
  })).filter(p => p.name);
}

/* ---------- the dispatcher ---------- */
export async function control(req, res) {
  const q = req.query || {}, body = req.method === 'POST' ? (req.body || {}) : {}, a = String(body.a || q.a || '');
  const needGh = !a.startsWith('codes') && !a.startsWith('partners') && a !== 'flags';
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
      case 'codes.save': { const c = cleanCodes(body.codes); await writeStore('codes', c); return send(res, 200, { ok: true, codes: c }); }
      case 'partners': return send(res, 200, { partners: await readStore('partners', []) });
      case 'partners.save': { const p = cleanPartners(body.partners); await writeStore('partners', p); return send(res, 200, { ok: true, partners: p }); }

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
