/* A venue's accounts in the admin panel (control.html → Venues → Open → Accounts): balances, day book, adding and
   changing entries, and bringing past records in from Excel, CSV or pasted rows. The server side is adminBooks in
   api/_biz.js. IIBooks.read / IIBooks.rows turn a sheet into entries and need no page. */
(() => {
const METH = { cash: 'Cash', upi: 'UPI', card: 'Card', bank: 'Bank transfer', cheque: 'Cheque', other: 'Other' };
const ACCT = { cash: 'Cash', bank: 'Bank', upi: 'UPI / wallet', card: 'Card', other: 'Other' };
const r2 = n => Math.round((+n || 0) * 100) / 100;
const pad = n => String(n).padStart(2, '0');

/* ---------- reading a sheet ---------- */
/* pasted cells (tabs) or a CSV file, with quoted cells */
function cells(text) {
  text = String(text || '').replace(/^\ufeff/, '').replace(/\r\n?/g, '\n');
  const first = text.split('\n').find(l => l.trim()) || '', sep = text.includes('\t') ? '\t' : (first.split(';').length > first.split(',').length ? ';' : ',');
  const out = []; let row = [], c = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"' && !c) q = true;
    else if (ch === sep) { row.push(c); c = ''; }
    else if (ch === '\n') { row.push(c); out.push(row); row = []; c = ''; }
    else c += ch;
  }
  if (c || row.length) { row.push(c); out.push(row); }
  return out.map(r => r.map(x => x.replace(/\s+/g, ' ').trim()));
}
/* an .xlsx file: a zip of XML, opened with the browser's own unzip. Gives [{ name, rows }] */
async function xlsx(buf) {
  const v = new DataView(buf), u8 = new Uint8Array(buf), dec = new TextDecoder();
  let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('This is not an Excel (.xlsx) file.');
  const files = {}; let p = v.getUint32(e + 16, true);
  for (let i = v.getUint16(e + 10, true); i > 0; i--) {
    const nl = v.getUint16(p + 28, true); files[dec.decode(u8.subarray(p + 46, p + 46 + nl))] = { m: v.getUint16(p + 10, true), n: v.getUint32(p + 20, true), at: v.getUint32(p + 42, true) };
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  const xml = async name => {
    const f = files[name]; if (!f) return null;
    const at = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), raw = u8.subarray(at, at + f.n);
    const t = f.m ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : dec.decode(raw);
    return new DOMParser().parseFromString(t, 'application/xml');
  };
  const all = (n, t) => [...n.getElementsByTagNameNS('*', t)], txt = n => all(n, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('');
  const wb = await xml('xl/workbook.xml'), rel = await xml('xl/_rels/workbook.xml.rels'), ss = await xml('xl/sharedStrings.xml');
  if (!wb || !rel) throw new Error('This Excel file could not be read.');
  const S = ss ? all(ss, 'si').map(txt) : [], to = Object.fromEntries(all(rel, 'Relationship').map(r => [r.getAttribute('Id'), r.getAttribute('Target')])), out = [];
  for (const sh of all(wb, 'sheet')) {
    const t = to[sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id')] || '', d = await xml(t.startsWith('/') ? t.slice(1) : 'xl/' + t);
    if (!d) continue;
    out.push({ name: sh.getAttribute('name'), rows: all(d, 'row').map(r => {
      const L = []; let k = 0;
      for (const c of all(r, 'c')) {
        const ref = (c.getAttribute('r') || '').replace(/\d/g, ''); if (ref) k = [...ref].reduce((a, x) => a * 26 + x.charCodeAt(0) - 64, 0) - 1;
        const ty = c.getAttribute('t'), val = (all(c, 'v')[0] || {}).textContent ?? ''; while (L.length < k) L.push('');
        L[k++] = String(ty === 's' ? S[+val] ?? '' : ty === 'inlineStr' ? txt(c) : val).replace(/\s+/g, ' ').trim();
      }
      return L;
    }) });
  }
  return out;
}
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
/* day first, as in India: 3/12/2026, 03-12-26, 3 Dec 2026, 2026-12-03, or Excel's own day number. '' when it is not a date */
function day(x) {
  x = String(x ?? '').trim(); let y, m, d, k;
  if (/^\d{5}(\.\d+)?$/.test(x) && +x > 36000 && +x < 60000) return new Date(Math.floor(+x - 25569) * 864e5).toISOString().slice(0, 10);
  if ((k = x.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T ].*)?$/))) [, y, m, d] = k;
  else if ((k = x.match(/^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4}|\d{2})$/))) [, d, m, y] = k;
  else if ((k = x.match(/^(\d{1,2})(?:st|nd|rd|th)?[-/. ]*([a-z]{3})[a-z]*[-/., ]*(\d{4}|\d{2})$/i))) { d = k[1]; m = MON.indexOf(k[2].toLowerCase()) + 1; y = k[3]; }
  else return '';
  if (String(y).length === 2) y = '20' + y;
  const t = new Date(Date.UTC(+y, +m - 1, +d)); return +y > 1999 && +y < 2100 && t.getUTCMonth() === +m - 1 && t.getUTCDate() === +d ? t.toISOString().slice(0, 10) : '';
}
/* 5,700.00 · ₹ 300 · Rs.145/- · (250) → a number; NaN when the cell holds something else */
function money(x) {
  x = String(x ?? '').trim(); if (!x || /^[-–—]+$/.test(x)) return 0;
  const neg = /^\(.*\)$/.test(x) || /^[-−]/.test(x), t = x.replace(/₹|rs\.?|inr/gi, '').replace(/\/-?$/, '').replace(/[(),\s−-]/g, '');
  return /^\d*\.?\d+$|^\d+\.$/.test(t) ? r2(+t) * (neg ? -1 : 1) : NaN;
}
const COL = [['date', /^(txn |transaction |voucher |bill )?date$|^day$/], ['type', /^type$|^kind$/], ['toAcc', /^to( account)?$|^transfer(red)? to$/], ['acc', /^(from )?account$|^paid from$|^from$/], ['category', /^category$|^head$|^group$/],
  ['event', /^functions?( name)?$|^events?( name)?$/], ['party', /^party( name)?$|^customer( name)?$|^name$|^vendor$|^person$/], ['method', /^method$|^mode( of payment)?$|^paid by$|^payment( mode| method)?$/], ['ref', /^ref(erence)?( no\.?)?$|^bill (no\.?|number)$|^voucher( no\.?)?$|^receipt( no\.?)?$/],
  ['what', /^particul[ae]rs?$|^details?$|^description$|^narration$|^note?s?$|^remarks?$|^items?$/], ['in', /^incomes?$|^receipts?$|^received$|^credit(s)?$|^cr\.?$|^(cash |money )?in$|^deposits?$/], ['out', /^expen[cs]es?$|^expenditure$|^payments? out$|^paid$|^debits?$|^dr\.?$|^(cash |money )?out$|^withdrawals?$|^spent$/], ['amount', /^amount$|^amt$|^total amount$/]];
function columns(rows) {
  for (let i = 0; i < Math.min(rows.length, 20); i++) {
    const at = {}; rows[i].forEach((c, k) => { const h = String(c || '').toLowerCase().replace(/[(\[].*?[)\]]|₹/g, '').replace(/\s+/g, ' ').trim(), f = COL.find(([n, re]) => at[n] === undefined && re.test(h)); if (f) at[f[0]] = k; });
    if (at.date !== undefined && (at.in !== undefined || at.out !== undefined || at.amount !== undefined)) return { at, from: i + 1 };
  }
  /* no headings: five columns are read as date, function, particulars, income, expense; four without the function */
  const w = Math.max(0, ...rows.filter(r => day(r[0])).map(r => r.length));
  return w === 5 ? { at: { date: 0, event: 1, what: 2, in: 3, out: 4 }, from: 0 } : w === 4 ? { at: { date: 0, what: 1, in: 2, out: 3 }, from: 0 } : null;
}
const GUESS = [['Cleaning', /clean|sweep/i], ['Travel', /\bt\.?a\b|travel|\bauto\b|\btaxi\b/i], ['Generator & fuel', /diesel|petrol|fuel|generator/i], ['Electricity', /electricity|kseb|current bill/i], ['Water', /\bwater\b/i], ['Staff wages', /wage|salary|kooli|coolie|labou?r/i],
  ['Decoration', /decorat|stage|flower/i], ['Catering', /cater|food/i], ['Bank charges', /bank charge/i], ['Tax', /\btax\b|\bgst\b/i], ['Rent', /\brent\b/i], ['Repairs', /repair|service|paint|plumb|electrician|hard ?ware|harrware|cable|bulb|tube|\bfan\b|block|drill|fitting/i], ['Marketing', /advert|\bboard\b|print/i]];
/* rows of cells → entries to check: { ok, date, type, category, event (expenses only), party, note, amount, acc, toAcc, method, ref, why } */
function rows(R, B) {
  const c = columns(R); if (!c) throw new Error('No date and amount columns were found. The first row should have headings such as Date, Particulars, Income, Expense.');
  const g = (r, k) => c.at[k] === undefined ? '' : String(r[c.at[k]] ?? '').trim(), cash = (B.accounts.find(a => a.type === 'cash' && !a.closed) || B.accounts[0] || {}).name || 'Cash', out = [], sums = [];
  let opening = null, last = '', skipped = 0, fn = '';
  for (const r of R.slice(c.from)) {
    if (!r.some(x => String(x || '').trim())) continue;
    const dt = g(r, 'date'), d = day(dt), what = g(r, 'what'), func = g(r, 'event');
    /* a function named on one row covers the rows under it, until the next date or function */
    if (d || func) fn = func || (d === last ? fn : '');
    let inn = money(g(r, 'in')), exp = money(g(r, 'out')); const one = money(g(r, 'amount')), tw = g(r, 'type').toLowerCase();
    const label = (what || func || (d ? '' : dt)).toLowerCase().replace(/[:.\s]+$/, '');
    if (/^(grand |sub ?|monthly )?tot[ae]l( \w+)?$|^((closing|net|cash) )?balance( c\/?[fd])?$|^closing$/.test(label)) { if (/tot[ae]l/.test(label) && (inn || exp)) sums.push([inn, exp]); skipped++; continue; }
    if (d) last = d;
    const base = { ok: true, date: d || (dt ? '' : last), party: g(r, 'party').slice(0, 80), event: '', note: what.slice(0, 200), acc: g(r, 'acc') || cash, toAcc: g(r, 'toAcc'), ref: g(r, 'ref').slice(0, 40), method: 'cash', why: '' };
    const m = g(r, 'method').toLowerCase(); if (m) base.method = /upi|gpay|google pay|phonepe|paytm/.test(m) ? 'upi' : /card/.test(m) ? 'card' : /cheque|check/.test(m) ? 'cheque' : /bank|neft|imps|rtgs|transfer/.test(m) ? 'bank' : /cash/.test(m) ? 'cash' : 'other';
    if (/^opening( balance)?( b\/?[fd])?$|^balance b\/?[fd]$|^b\/f$/.test(label)) { const v = inn || -exp || one || 0; if (!opening) { opening = { date: base.date, acc: base.acc, amount: v }; continue; } }
    let why = ''; if ([inn, exp, one].some(Number.isNaN)) { why = 'Amount not clear'; inn = inn || 0; exp = exp || 0; }
    const add = (type, a) => {
      if (type !== 'transfer' && a < 0) { type = type === 'income' ? 'expense' : 'income'; a = -a; }
      const cats = type === 'income' ? B.incomeCats : B.expenseCats, hit = type === 'expense' && GUESS.find(([, re]) => re.test(what || func));
      const x = { ...base, type, amount: Math.abs(a), category: type === 'transfer' ? '' : g(r, 'category') || (type === 'income' ? (/\badv(ance)?\b/i.test(what) ? 'Booking advance' : cats.includes('Other income') ? 'Other income' : 'Other') : hit ? hit[0] : 'Other') };
      if (type === 'expense') x.event = fn.slice(0, 80);
      x.why = why; out.push(x);
    };
    if (/^(transfer|contra)/.test(tw)) add('transfer', one || exp || inn);
    else if (c.at.amount !== undefined && !inn && !exp) add(/^(in|cr|rec)/.test(tw) ? 'income' : 'expense', one || 0);
    else if (inn || exp) { if (inn) add('income', inn); if (exp) add('expense', exp); }
    else add('expense', 0);
  }
  return { list: out, opening, skipped, sums: sums[sums.length - 1] || null };
}
const problem = (x, B) => !x.date ? 'Date?' : !(x.amount > 0) ? 'Amount?' : x.type === 'transfer' && !x.toAcc ? 'To which account?' : x.type === 'transfer' && x.toAcc.toLowerCase() === x.acc.toLowerCase() ? 'Same account' : '';

/* ---------- the tab ---------- */
let X, H, B, MONTH = '', IMP = null;
const css = `.bk .f{margin-top:10px}.bk-b{display:flex;gap:10px;flex-wrap:wrap}.bk-b>div{flex:1 1 150px;border:1px solid var(--line);border-radius:12px;padding:11px 14px}.bk-b b{display:block;font:700 19px var(--head);margin-top:3px}.bk .pos{color:var(--good)}.bk .neg{color:var(--bad)}
.bk textarea{width:100%;min-height:120px;font:13px ui-monospace,Menlo,Consolas,monospace;white-space:pre}.bk .drop{border:1.5px dashed var(--line2);border-radius:12px;padding:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0}.bk .drop.on{background:var(--accsoft)}
.bk-t input,.bk-t select{padding:6px 8px;font-size:13px;width:100%;min-width:86px}.bk-t input[type=checkbox]{width:18px;height:18px;min-width:0;accent-color:#53583e}.bk-t select{min-width:106px}.bk-t input[data-k=category]{min-width:132px}.bk-t input[data-k=acc],.bk-t input[data-k=toAcc]{min-width:112px}.bk-t td{padding:5px 4px;vertical-align:top}.bk-t tr.bad td{background:color-mix(in srgb,var(--bad) 9%,transparent)}.bk-t tr.skip{opacity:.5}.bk-t input:disabled{opacity:.35}.bk-t .w{color:var(--bad);font-size:12px}
.bk .foot{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px}
@media(max-width:700px){.bk-t td>input:not([type=checkbox]),.bk-t td>select{width:62%;min-width:0}.bk-t td[data-l=Amount]{flex-wrap:wrap}.bk-t td[data-l=Amount] .w{flex:1 0 100%}.bk-t td[data-l=Amount] .w:empty,.bk-t td.no,.bk td.nil{display:none!important}}`;
const esc = v => X.esc(v), rs = n => (n < 0 ? '−' : '') + '₹' + Math.abs(r2(n)).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const fmt = d => d ? new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '–';
const mon = m => new Date(m + '-01T00:00:00Z').toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const nm = id => (B.accounts.find(a => a.id === id) || {}).name || '–', $ = s => H.querySelector(s);
const evOf = t => { const b = t.booking && (B.events || []).find(x => x.id === t.booking); return b ? `${b.name}, ${fmt(b.date)}` : t.event || ''; };
function moves() {
  const M = B.payments.map(x => ({ date: x.date, acc: x.acc, amt: x.amount, a: 'Booking payment', b: [x.who, x.event].filter(Boolean).join(' · ') }));
  for (const t of [...B.txns].reverse()) {   // kept newest first; the day book reads oldest first
    if (t.type === 'transfer') { M.push({ date: t.date, acc: t.acc, amt: -t.amount, a: 'To ' + nm(t.toAcc), b: t.note, t, tr: 1 }, { date: t.date, acc: t.toAcc, amt: t.amount, a: 'From ' + nm(t.acc), b: t.note, t, tr: 1, second: 1 }); continue; }
    M.push({ date: t.status === 'unpaid' ? t.date : t.paidOn || t.date, acc: t.acc, amt: t.type === 'income' ? t.amount : -t.amount, a: [t.category, t.party].filter(Boolean).join(' · '), b: [evOf(t) && 'Event: ' + evOf(t), t.note].filter(Boolean).join(' · '), t, un: t.status === 'unpaid' });
  }
  return M.sort((a, b) => a.date.localeCompare(b.date));
}
const balance = (id, M) => r2((+((B.accounts.find(a => a.id === id) || {}).opening) || 0) + M.filter(m => m.acc === id && !m.un).reduce((s, m) => s + m.amt, 0));

async function open(box, x) {
  X = x; H = box; B = null; IMP = null; MONTH = '';
  if (!document.getElementById('bkCss')) { const s = document.createElement('style'); s.id = 'bkCss'; s.textContent = css; document.head.appendChild(s); }
  H.innerHTML = '<section class="card"><p class="empty">Loading their accounts…</p></section>';
  try { const j = await x.api('partner.books', { id: x.id }); if (X !== x) return; B = j.books; draw(); }
  catch (e) { if (X === x) H.innerHTML = `<section class="card"><p class="note">${x.esc(e.message)}</p></section>`; }
}
const save = async (a, body) => { const x = X, j = await x.post(a, { id: x.id, ...body }); if (X === x) { B = j.books; draw(); } };

function draw() {
  const M = moves(), ms = [...new Set([X.today().slice(0, 7), ...M.map(m => m.date.slice(0, 7))])].sort().reverse(); if (!ms.includes(MONTH)) MONTH = ms[0];
  const L = M.filter(m => m.date.startsWith(MONTH)), real = L.filter(m => !m.tr && !m.un), inn = real.reduce((s, m) => s + Math.max(0, m.amt), 0), out = real.reduce((s, m) => s + Math.max(0, -m.amt), 0);
  const tot = r2(B.accounts.reduce((s, a) => s + balance(a.id, M), 0));
  H.innerHTML = `<div class="bk"><section class="card"><h2>Cash and bank<span class="sp"><button class="btn l s" id="bkAcc">Accounts and opening balances</button></span></h2>
   <div class="bk-b">${B.accounts.filter(a => !a.closed).map(a => `<div><span class="small muted">${esc(a.name)}</span><b class="${balance(a.id, M) < 0 ? 'neg' : ''}">${rs(balance(a.id, M))}</b></div>`).join('')}<div><span class="small muted">All together</span><b>${rs(tot)}</b></div></div>
   <p class="muted small" style="margin:12px 0 0">What you add here shows in the venue's own Accounts, where they can change it too.</p></section>
   <div id="bkForm"></div>
   <section class="card"><h2>Day book<span class="sp"><button class="btn l s" id="bkImp">Import past records</button><button class="btn s" id="bkAdd">+ Add entry</button></span></h2>
   <div class="tools"><select id="bkM" aria-label="Month">${ms.map(m => `<option value="${m}" ${m === MONTH ? 'selected' : ''}>${mon(m)}</option>`).join('')}</select><span class="small"><b class="pos">${rs(inn)}</b> in · <b class="neg">${rs(out)}</b> out</span></div>
   ${L.length ? `<div class="scroll"><table class="cards"><thead><tr><th>Date</th><th>Entry</th><th>Account</th><th class="r">In</th><th class="r">Out</th><th></th></tr></thead><tbody>${L.map(m => `<tr><td data-l="Date" class="small">${fmt(m.date)}</td><td data-l="Entry"><div><b>${esc(m.a)}</b>${m.un ? ' <span class="pill p-paused">Not paid yet</span>' : ''}<div class="dim small">${esc(m.b || '')}</div></div></td><td data-l="Account" class="small">${esc(m.un ? '–' : nm(m.acc))}</td><td data-l="In" class="r pos${m.amt > 0 ? '' : ' nil'}">${m.amt > 0 ? rs(m.amt) : ''}</td><td data-l="Out" class="r neg${m.amt < 0 ? '' : ' nil'}">${m.amt < 0 ? rs(-m.amt) : ''}</td><td data-l="" class="ac">${m.t && !m.second ? `<div class="acts"><button class="btn l s" data-ed="${esc(m.t.id)}">Edit</button></div>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No entries in this month.</p>'}</section>
   ${B.imports.length ? `<section class="card"><h2>Imports</h2><table class="cards"><tbody>${B.imports.map(i => `<tr><td data-l="Import"><div><b>${esc(i.name || 'Pasted rows')}</b><div class="dim small">Added ${fmt(String(i.at).slice(0, 10))}</div></div></td><td data-l="Entries" class="small">${i.n} entries${i.from ? `, ${fmt(i.from)} to ${fmt(i.to)}` : ''}</td><td data-l="" class="ac"><div class="acts"><button class="btn d s" data-undo="${esc(i.key)}">Undo</button></div></td></tr>`).join('')}</tbody></table></section>` : ''}</div>`;
  $('#bkM').onchange = e => { MONTH = e.target.value; draw(); };
  $('#bkAdd').onclick = () => entry(); $('#bkImp').onclick = () => importer(); $('#bkAcc').onclick = () => accounts();
  H.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => entry(B.txns.find(t => t.id === b.dataset.ed)));
  H.querySelectorAll('[data-undo]').forEach(b => b.onclick = () => { const i = B.imports.find(y => y.key === b.dataset.undo); if (confirm(`Take back this import? Its ${i.n} entries are removed from ${X.name}'s accounts, with any changes made to them since.`)) X.busy(b, async () => { await save('partner.books.undo', { key: i.key }); X.toast('Import taken back.'); }); });
}
const form = html => { const f = $('#bkForm'); f.innerHTML = `<section class="card">${html}</section>`; f.scrollIntoView({ block: 'nearest' }); return f; };
const close = () => { $('#bkForm').innerHTML = ''; IMP = null; };
const opts = (sel, blank) => (blank ? `<option value="">${blank}</option>` : '') + B.accounts.filter(a => !a.closed || a.id === sel).map(a => `<option value="${esc(a.id)}" ${a.id === sel ? 'selected' : ''}>${esc(a.name)}</option>`).join('');

function entry(t) {
  const isNew = !t, x = { type: 'expense', date: X.today(), amount: '', acc: (B.accounts.find(a => a.type === 'cash' && !a.closed) || B.accounts[0]).id, toAcc: '', method: 'cash', category: '', party: '', note: '', ref: '', status: 'paid', ...t };
  const show = () => {
    const tr = x.type === 'transfer', cats = x.type === 'income' ? B.incomeCats : B.expenseCats;
    form(`<h2>${isNew ? 'New entry' : 'Edit entry'}</h2><div class="chips">${[['income', 'Income'], ['expense', 'Expense'], ['transfer', 'Transfer']].map(([k, l]) => `<button type="button" data-ty="${k}" class="${x.type === k ? 'on' : ''}">${l}</button>`).join('')}</div>
     <div class="g3"><div><label class="f" for="bkA">Amount (₹)</label><input id="bkA" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(x.amount)}"></div><div><label class="f" for="bkD">Date</label><input id="bkD" type="date" value="${esc(x.date)}"></div><div><label class="f" for="bkF">${tr ? 'From' : x.type === 'income' ? 'Into' : 'Paid from'}</label><select id="bkF">${opts(x.acc)}</select></div></div>
     ${tr ? `<label class="f" for="bkT">To</label><select id="bkT">${opts(x.toAcc, 'Choose…')}</select>` : `<div class="g3"><div><label class="f" for="bkC">${x.type === 'income' ? 'Kind of income' : 'For'}</label><input id="bkC" list="bkCs" maxlength="40" value="${esc(x.category)}"><datalist id="bkCs">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist></div><div><label class="f" for="bkP">${x.type === 'income' ? 'From whom' : 'Vendor or person'}</label><input id="bkP" maxlength="80" value="${esc(x.party)}"></div><div><label class="f" for="bkH">How</label><select id="bkH">${Object.entries(METH).map(([k, l]) => `<option value="${k}" ${k === x.method ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>`}
     ${x.type !== 'expense' ? '' : x.booking && evOf(x) ? `<p class="small muted" style="margin:12px 0 0">Event: <b>${esc(evOf(x))}</b></p>` : `<label class="f" for="bkE">Event (optional)</label><input id="bkE" list="bkEs" maxlength="80" value="${esc(x.event || '')}"><datalist id="bkEs">${[...new Set(B.txns.map(y => y.event).filter(Boolean))].map(c => `<option value="${esc(c)}">`).join('')}</datalist>`}
     <label class="f" for="bkN">Note</label><input id="bkN" maxlength="200" value="${esc(x.note)}">
     <div class="foot"><button class="btn" id="bkS">Save</button><button class="btn l" id="bkX">Cancel</button>${isNew ? '' : '<button class="btn d" id="bkDel">Delete</button>'}</div>`);
    const pull = () => { const g = (k, id) => { const e = $('#' + id); if (e) x[k] = e.value; }; g('amount', 'bkA'); g('date', 'bkD'); g('acc', 'bkF'); g('toAcc', 'bkT'); g('category', 'bkC'); g('party', 'bkP'); g('method', 'bkH'); g('note', 'bkN'); g('event', 'bkE'); };
    H.querySelectorAll('[data-ty]').forEach(b => b.onclick = () => { pull(); x.type = b.dataset.ty; if (x.type === 'transfer') x.status = 'paid'; show(); });
    $('#bkX').onclick = close;
    $('#bkS').onclick = e => { pull(); X.busy(e.target, async () => { const moved = !t || t.date !== x.date; MONTH = x.date.slice(0, 7); await save('partner.books.txn', { txn: { ...x, amount: +x.amount, paidOn: x.status === 'unpaid' ? '' : moved ? x.date : x.paidOn || x.date } }); X.toast('Saved.'); }); };
    const d = $('#bkDel'); if (d) d.onclick = e => { if (confirm('Delete this entry?')) X.busy(e.target, async () => { await save('partner.books.txn.del', { txnId: x.id }); X.toast('Deleted.'); }); };
  };
  show();
}

function accounts() {
  const L = B.accounts.map(a => ({ ...a })); let od = B.openingDate;
  const show = () => {
    form(`<h2>Accounts and opening balances</h2><table class="cards bk-t"><thead><tr><th>Name</th><th>Kind</th><th>Opening balance (₹)</th></tr></thead><tbody>${L.map((a, i) => `<tr><td data-l="Name"><input data-i="${i}" data-k="name" maxlength="40" value="${esc(a.name)}" aria-label="Name"></td><td data-l="Kind"><select data-i="${i}" data-k="type" aria-label="Kind">${Object.entries(ACCT).map(([k, l]) => `<option value="${k}" ${k === a.type ? 'selected' : ''}>${l}</option>`).join('')}</select></td><td data-l="Opening"><input data-i="${i}" data-k="opening" type="number" step="0.01" value="${a.opening || ''}" placeholder="0" aria-label="Opening balance"></td></tr>`).join('')}</tbody></table>
     <div class="foot"><button class="btn l s" id="bkNew">+ Account</button></div><label class="f" for="bkO">Opening balances are on</label><input id="bkO" type="date" value="${esc(od)}" style="max-width:200px">
     <div class="foot"><button class="btn" id="bkS">Save accounts</button><button class="btn l" id="bkX">Cancel</button></div>`);
    H.querySelectorAll('[data-i]').forEach(e => e.oninput = () => { L[+e.dataset.i][e.dataset.k] = e.dataset.k === 'opening' ? +e.value || 0 : e.value; });
    $('#bkO').onchange = e => { od = e.target.value; }; $('#bkNew').onclick = () => { L.push({ id: '', name: '', type: 'bank', opening: 0 }); show(); }; $('#bkX').onclick = close;
    $('#bkS').onclick = e => X.busy(e.target, async () => { await save('partner.books.accounts', { accounts: L, openingDate: od }); X.toast('Saved.'); });
  };
  show();
}

/* ---------- import ---------- */
function importer() {
  form(`<h2>Import past records</h2><p class="muted small" style="margin:0">Choose their Excel or CSV file, or copy the rows in Excel or Google Sheets and paste them. The usual headings are understood: Date, Function, Particulars, Income, Expense. Nothing is saved until you have checked the list.</p>
   <div class="drop" id="bkDrop"><input type="file" id="bkFile" accept=".xlsx,.csv,.tsv,.txt" hidden><button class="btn" id="bkPick">Choose file</button><span class="muted small">or drop it here (.xlsx or .csv)</span></div>
   <label class="f" for="bkTxt">Or paste rows</label><textarea id="bkTxt" spellcheck="false" placeholder="Date	Function	Particulars	Income	Expense"></textarea>
   <div class="foot"><button class="btn" id="bkRead">Check pasted rows</button><button class="btn l" id="bkX">Cancel</button><button class="btn l s" id="bkSample">Sample file</button></div><div id="bkSheets"></div>`);
  const take = async f => {
    if (!f) return;
    try {
      if (f.size > 8e6) throw new Error('This file is too big. Import one year at a time.');
      if (/\.xls$/i.test(f.name)) throw new Error('This is an old Excel file (.xls). Open it and save it as .xlsx first.');
      if (/\.xlsx$/i.test(f.name)) {
        const S = (await xlsx(await f.arrayBuffer())).filter(s => s.rows.some(r => r.some(Boolean)));
        if (!S.length) throw new Error('This file is empty.');
        if (S.length === 1) return check(S[0].rows, f.name);
        const b = $('#bkSheets'); b.innerHTML = `<label class="f">Which sheet?</label><div class="chips">${S.map((s, i) => `<button type="button" data-sh="${i}">${esc(s.name)}</button>`).join('')}</div>`;
        b.querySelectorAll('[data-sh]').forEach(k => k.onclick = () => { const s = S[+k.dataset.sh]; try { check(s.rows, `${f.name}, ${s.name}`); } catch (e) { X.toast(e.message, true); } });
      } else check(cells(await f.text()), f.name);
    } catch (e) { X.toast(e.message, true); }
  };
  $('#bkX').onclick = close; $('#bkPick').onclick = () => $('#bkFile').click(); $('#bkFile').onchange = e => { take(e.target.files[0]); e.target.value = ''; };
  const D = $('#bkDrop'); D.ondragover = e => { e.preventDefault(); D.classList.add('on'); }; D.ondragleave = () => D.classList.remove('on'); D.ondrop = e => { e.preventDefault(); D.classList.remove('on'); take(e.dataTransfer.files[0]); };
  $('#bkRead').onclick = () => { try { check(cells($('#bkTxt').value), ''); } catch (e) { X.toast(e.message, true); } };
  $('#bkSample').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeffDate,Function,Name,Particulars,Income,Expense,Type,Category,Account,To account\r\n01/12/2026,,,Opening balance,5000,,,,Cash,\r\n02/12/2026,Zayd,,Cleaning,,3400,,Cleaning,Cash,\r\n03/12/2026,,,Shop rent,8000,,,Shop rent,Bank account,\r\n04/12/2026,,,Cash put in bank,,2000,Transfer,,Cash,Bank account\r\n'], { type: 'text/csv' })); a.download = 'accounts-sample.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
}
const same = x => [x.date, x.type, r2(x.amount), String(x.note || '').toLowerCase()].join('|');
function check(R, name) {
  const g = rows(R, B); if (!g.list.length && !g.opening) throw new Error('No entries were found in it.');
  /* rows already in the accounts start unticked; two equal rows are both kept unless both are there */
  const had = {}; B.txns.forEach(t => { const k = same(t); had[k] = (had[k] || 0) + 1; });
  g.list.forEach(x => { const k = same(x); if (had[k] > 0) { had[k]--; x.ok = false; x.dup = true; } });
  const key = [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');
  const openingOk = !!g.opening && !!g.opening.date && !B.accounts.some(a => a.opening) && !B.txns.length;
  IMP = { ...g, name, key, openingOk }; review();
}
function review() {
  const I = IMP, names = () => [...new Set([...B.accounts.filter(a => !a.closed).map(a => a.name), ...I.list.flatMap(x => [x.acc, x.toAcc]), I.opening && I.opening.acc].filter(Boolean))];
  form(`<h2>Check before saving <span class="small muted">${esc(I.name || 'Pasted rows')}</span></h2>
   ${I.opening ? `<label class="sw"><input type="checkbox" id="bkOp" ${I.openingOk ? 'checked' : ''} ${I.opening.date ? '' : 'disabled'}><span class="small"><b>Opening balance ${rs(I.opening.amount)}</b> in ${esc(I.opening.acc)} on ${fmt(I.opening.date)}${B.accounts.some(a => a.opening) || B.txns.length ? '<br>These accounts already have entries or an opening balance. Tick this only if these records are the oldest ones: it replaces the opening balance.' : ''}</span></label>` : ''}
   <div class="scroll"><table class="cards bk-t"><thead><tr><th><input type="checkbox" id="bkAll" aria-label="Tick all" checked></th><th>Date</th><th>Type</th><th>For</th><th>Event</th><th>Vendor or person</th><th>Note</th><th>Amount</th><th>Account</th><th>To</th></tr></thead><tbody>${I.list.map((x, i) => `<tr data-r="${i}"><td data-l="Add"><input type="checkbox" data-k="ok" ${x.ok ? 'checked' : ''} aria-label="Add this entry"></td><td data-l="Date"><input type="date" data-k="date" value="${esc(x.date)}" aria-label="Date"></td><td data-l="Type"><select data-k="type" aria-label="Type">${[['income', 'Income'], ['expense', 'Expense'], ['transfer', 'Transfer']].map(([k, l]) => `<option value="${k}" ${k === x.type ? 'selected' : ''}>${l}</option>`).join('')}</select></td><td data-l="For"><input data-k="category" list="bkCats" maxlength="40" value="${esc(x.category)}" aria-label="For"></td><td data-l="Event"><input data-k="event" maxlength="80" value="${esc(x.event)}" aria-label="Event"></td><td data-l="Vendor or person"><input data-k="party" maxlength="80" value="${esc(x.party)}" aria-label="Vendor or person"></td><td data-l="Note"><input data-k="note" maxlength="200" value="${esc(x.note)}" aria-label="Note" style="min-width:170px"></td><td data-l="Amount"><input type="number" min="0" step="0.01" data-k="amount" value="${x.amount || ''}" aria-label="Amount"><div class="w"></div></td><td data-l="Account"><input data-k="acc" list="bkAccs" maxlength="40" value="${esc(x.acc)}" aria-label="Account"></td><td data-l="To"><input data-k="toAcc" list="bkAccs" maxlength="40" value="${esc(x.toAcc)}" aria-label="To account"></td></tr>`).join('')}</tbody></table></div>
   <datalist id="bkCats">${[...new Set([...B.expenseCats, ...B.incomeCats, 'Booking advance'])].map(c => `<option value="${esc(c)}">`).join('')}</datalist><datalist id="bkAccs"></datalist>
   <div id="bkSum" style="margin-top:12px"></div><div class="foot"><button class="btn" id="bkS"></button><button class="btn l" id="bkX">Cancel</button></div>`);
  const upd = () => {
    const L = I.list.filter(x => x.ok), bad = L.filter(x => problem(x, B)).length, sum = t => L.filter(x => x.type === t && !problem(x, B)).reduce((s, x) => s + x.amount, 0), op = I.opening && $('#bkOp').checked ? I.opening.amount : 0;
    H.querySelectorAll('[data-r]').forEach(r => { const x = I.list[+r.dataset.r], p = problem(x, B); r.className = !x.ok ? 'skip' : p ? 'bad' : ''; r.querySelector('.w').textContent = x.dup && !x.ok ? 'Already in the accounts' : p || (x.ok && x.why) || ''; for (const [k, off] of [['toAcc', x.type !== 'transfer'], ['category', x.type === 'transfer'], ['event', x.type !== 'expense']]) { const e = r.querySelector(`[data-k=${k}]`); e.disabled = off; e.parentNode.classList.toggle('no', off); } });
    const fresh = names().filter(n => !B.accounts.some(a => a.name.toLowerCase() === n.toLowerCase() || a.id === n) && L.some(x => x.acc === n || (x.type === 'transfer' && x.toAcc === n)));
    $('#bkAccs').innerHTML = names().map(n => `<option value="${esc(n)}">`).join('');
    $('#bkSum').innerHTML = `<p style="margin:0"><b class="pos">${rs(sum('income'))}</b> income · <b class="neg">${rs(sum('expense'))}</b> expense · ${rs(sum('transfer'))} moved between accounts${op ? ` · ${rs(op)} opening` : ''}</p>${I.sums ? `<p class="muted small" style="margin:6px 0 0">The totals written in their sheet: ${rs(I.sums[0] || 0)} and ${rs(I.sums[1] || 0)}.</p>` : ''}${fresh.length ? `<p class="small" style="margin:6px 0 0">New account${fresh.length > 1 ? 's' : ''} to be added: <b>${fresh.map(esc).join(', ')}</b></p>` : ''}${bad ? `<p class="small neg" style="margin:6px 0 0">${bad} marked ${bad > 1 ? 'entries need' : 'entry needs'} a date or an amount. Fill them in, or untick them to leave them out.</p>` : ''}`;
    const b = $('#bkS'), n = L.length; b.textContent = n ? `Add ${n} entr${n === 1 ? 'y' : 'ies'}` : 'Save opening balance'; b.disabled = !!bad || (!n && !(I.opening && $('#bkOp').checked));
  };
  H.querySelectorAll('[data-r] [data-k]').forEach(e => e.addEventListener('input', () => { const x = I.list[+e.closest('[data-r]').dataset.r], k = e.dataset.k; x[k] = k === 'ok' ? e.checked : k === 'amount' ? r2(e.value) : e.value.trim ? e.value.trim() : e.value; if (k === 'amount') x.why = ''; upd(); }));
  $('#bkAll').onchange = e => { I.list.forEach(x => { x.ok = e.target.checked; }); H.querySelectorAll('[data-k=ok]').forEach(c => { c.checked = e.target.checked; }); upd(); };
  if ($('#bkOp')) $('#bkOp').onchange = upd; $('#bkX').onclick = close;
  $('#bkS').onclick = e => X.busy(e.target, async () => {
    const L = I.list.filter(x => x.ok), d = L.map(x => x.date).sort(); if (d.length) MONTH = d[d.length - 1].slice(0, 7);
    await save('partner.books.import', { key: I.key, name: I.name, rows: L.map(({ ok, dup, why, ...x }) => x), opening: I.opening && $('#bkOp').checked ? I.opening : null });
    IMP = null; X.toast(L.length ? `${L.length} entries added to ${X.name}.` : 'Opening balance saved.');
  });
  upd();
}
window.IIBooks = { open, cells, rows, day, money, xlsx };
})();
