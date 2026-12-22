/* The tax invoice of a venue booking, as one HTML page.
   Used by business.html (print or share) and invoice.html (the link the customer gets on WhatsApp),
   so both always show the same invoice. BIZDOC.invoice(booking, settings, {print}) returns the whole page. */
(function () {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const r2 = n => Math.round((n || 0) * 100) / 100;
  const rs2 = n => (n < 0 ? '−' : '') + '₹' + Math.abs(r2(n)).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const fmt = (d, o) => d ? new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', Object.assign({ day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }, o || {})) : '–';
  const paidOf = b => (b.payments || []).reduce((s, x) => s + (x.kind === 'refund' ? -x.amount : x.amount), 0);
  function taxOf(b) {
    const I = b.invoice, r = +((I && I.rate) ?? b.tax) || 0, T = +(I && I.total != null ? I.total : b.total) || 0, tx = r2(T * 100 / (100 + r)), g = r2(T - tx),
      inter = I && I.inter != null ? !!I.inter : !!(b.bill && b.bill.inter);
    return { rate: r, total: T, taxable: tx, gst: g, cgst: inter ? 0 : r2(g / 2), sgst: inter ? 0 : r2(g - r2(g / 2)), igst: inter ? g : 0 };
  }
  function words(n) {
    const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'],
      b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const two = v => v < 20 ? a[v] : b[Math.floor(v / 10)] + (v % 10 ? ' ' + a[v % 10] : '');
    const three = v => (v >= 100 ? a[Math.floor(v / 100)] + ' Hundred' + (v % 100 ? ' ' : '') : '') + (v % 100 ? two(v % 100) : '');
    let v = Math.floor(Math.abs(n || 0)), p = Math.round((Math.abs(n || 0) - v) * 100), s = '';
    for (const [d, w] of [[1e7, 'Crore'], [1e5, 'Lakh'], [1e3, 'Thousand']]) if (v >= d) { s += (s ? ' ' : '') + (d === 1e7 ? words(Math.floor(v / d)).replace(/ Rupees.*$/, '') : two(Math.floor(v / d))) + ' ' + w; v %= d; }
    if (v) s += (s ? ' ' : '') + three(v);
    return `${s || 'Zero'} Rupees${p ? ' and ' + two(p) + ' Paise' : ''} Only`;
  }
  const sesL = (S, k) => k === 'full' ? 'Full day' : ((S.sessions || {})[k] || {}).label || k;
  const sesT = (S, k) => { const se = S.sessions || {}; try { return k === 'full' ? `${se.am.from}–${se.pm.to}` : `${se[k].from}–${se[k].to}`; } catch (e) { return ''; } };

  function page(title, body, S, opt) {
    const g = S.gst || {};
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(title)} · ${esc(g.legalName || S.venueName)}</title><style>body{font:13.5px/1.5 "Helvetica Neue",Arial,sans-serif;color:#25261f;max-width:760px;margin:34px auto;padding:0 22px;background:#fff}h1{font:800 21px Montserrat,Arial;margin:0}.m{color:#6b6a62}.hd{display:flex;justify-content:space-between;gap:20px;border-bottom:2px solid #25261f;padding-bottom:12px;margin-bottom:16px}.tt{font:800 15px Montserrat,Arial;letter-spacing:.06em;text-transform:uppercase;text-align:right}table{width:100%;border-collapse:collapse;margin-top:14px}td,th{padding:7px 8px;border-bottom:1px solid #ddd;text-align:left;vertical-align:top}th{background:#f2f1ed;font-size:12px}.r{text-align:right}.tot td{font-weight:700}.two{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:6px}.box{border:1px solid #ddd;border-radius:8px;padding:10px 12px}.sig{margin-top:46px;text-align:right}.bar{display:flex;gap:10px;justify-content:flex-end;margin:0 0 18px}.bar button{font:600 13px Montserrat,Arial;border:0;border-radius:10px;padding:10px 16px;background:#53583E;color:#fff;cursor:pointer}@media (max-width:560px){body{margin:18px auto;padding:0 14px}.two{grid-template-columns:1fr}.hd{flex-direction:column;gap:8px}.tt{text-align:left}}@media print{body{margin:0 auto}.bar{display:none}}</style></head><body>
 ${opt && opt.bar ? `<div class="bar"><button type="button" onclick="print()">Download PDF or print</button></div>` : ''}
 <div class="hd"><div><h1>${esc(g.legalName || S.venueName)}</h1><div class="m">${esc([S.address, S.city].filter(Boolean).join(', '))}${S.phone ? '<br>' + esc(S.phone) : ''}${S.email ? ' · ' + esc(S.email) : ''}${g.on && g.gstin ? `<br><b>GSTIN ${esc(g.gstin)}</b>${g.state ? ' · ' + esc(g.state) : ''}` : ''}</div></div><div class="tt">${esc(title)}</div></div>${body}
 <div class="sig">For ${esc(g.legalName || S.venueName)}<br><br><br><span class="m">Authorised signatory</span></div>${opt && opt.print ? '<script>setTimeout(()=>print(),350)<\/script>' : ''}</body></html>`;
  }

  function invoice(b, S, opt) {
    const T = taxOf(b), g = S.gst || {}, I = b.invoice, G = I.gst && T.rate > 0, paid = paidOf(b), multi = (S.spaces || []).length > 1, title = G ? 'Tax invoice' : 'Invoice';
    return page(title, `<div class="two"><div class="box"><b>Bill to</b><br>${esc(b.customer.name)}${b.bill && b.bill.address ? '<br>' + esc(b.bill.address) : ''}${b.customer.phone ? '<br>' + esc(b.customer.phone) : ''}${b.bill && b.bill.gstin ? `<br>GSTIN ${esc(b.bill.gstin)}` : ''}</div><div class="box"><b>Invoice no.</b> ${esc(I.no)}<br><b>Date</b> ${fmt(I.date)}${G ? `<br><b>Place of supply</b> ${esc(b.bill && b.bill.inter ? 'Outside ' + (g.state || 'the state') : (g.state || 'Within the state'))}` : ''}</div></div>
 <table><tr><th>Description</th>${G ? '<th>SAC</th>' : ''}<th class="r">Amount</th></tr><tr><td>${esc(b.event || 'Event')} · venue hire${multi ? ' (' + esc(b.space) + ')' : ''}<br><span class="m">${fmt(b.date, { weekday: 'long' })} · ${esc(sesL(S, b.session))} (${esc(sesT(S, b.session))})${b.guests ? ' · ' + b.guests + ' guests' : ''}</span></td>${G ? `<td>${esc(g.sac || '')}</td>` : ''}<td class="r">${rs2(G ? T.taxable : T.total)}</td></tr>
 ${G ? (T.igst ? `<tr><td colspan="2" class="r">IGST ${T.rate}%</td><td class="r">${rs2(T.igst)}</td></tr>` : `<tr><td colspan="2" class="r">CGST ${T.rate / 2}%</td><td class="r">${rs2(T.cgst)}</td></tr><tr><td colspan="2" class="r">SGST ${T.rate / 2}%</td><td class="r">${rs2(T.sgst)}</td></tr>`) : ''}
 <tr class="tot"><td ${G ? 'colspan="2"' : ''}>Total</td><td class="r">${rs2(T.total)}</td></tr><tr><td ${G ? 'colspan="2"' : ''}>Received</td><td class="r">${rs2(paid)}</td></tr><tr class="tot"><td ${G ? 'colspan="2"' : ''}>Balance due</td><td class="r">${rs2(Math.max(0, T.total - paid))}</td></tr></table>
 <p><b>Amount in words:</b> ${esc(words(T.total))}</p>${S.invNote ? `<p class="m">${esc(S.invNote)}</p>` : ''}`, S, opt);
  }

  window.BIZDOC = { invoice, title: b => (b.invoice && b.invoice.gst && taxOf(b).rate > 0 ? 'Tax invoice' : 'Invoice') };
})();
