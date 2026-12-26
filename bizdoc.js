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
  /* the lines of an invoice with a discount: the price before it, what is taken off, and what is left (without GST on a tax invoice) */
  function lines(b, T, G) {
    const net = G ? T.taxable : T.total, d = b.invoice.disc, off = d && d.amt > 0 ? r2(G ? d.amt * 100 / (100 + T.rate) : d.amt) : 0;
    return { net, off, gross: r2(net + off), label: off ? `Discount${d.t === 'p' ? ` (${d.v}%)` : ''}` : '' };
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
 ${opt && opt.bar ? `<div class="bar">${opt.pdf ? `<button type="button" onclick="__pdf(this)">Download PDF</button>` : ''}<button type="button" onclick="print()" ${opt.pdf ? 'style="background:#fff;color:#25261f;border:1px solid #ccc"' : ''}>Print</button></div>` : ''}
 <div class="hd"><div><h1>${esc(g.legalName || S.venueName)}</h1><div class="m">${esc([S.address, S.city].filter(Boolean).join(', '))}${S.phone ? '<br>' + esc(S.phone) : ''}${S.email ? ' · ' + esc(S.email) : ''}${g.on && g.gstin ? `<br><b>GSTIN ${esc(g.gstin)}</b>${g.state ? ' · ' + esc(g.state) : ''}` : ''}</div></div><div class="tt">${esc(title)}</div></div>${body}
 <div class="sig">For ${esc(g.legalName || S.venueName)}<br><br><br><span class="m">Authorised signatory</span></div>${opt && opt.print ? '<script>setTimeout(()=>print(),350)<\/script>' : ''}</body></html>`;
  }

  function invoice(b, S, opt) {
    const T = taxOf(b), g = S.gst || {}, I = b.invoice, G = I.gst && T.rate > 0, paid = paidOf(b), multi = (S.spaces || []).length > 1, title = G ? 'Tax invoice' : 'Invoice', N = lines(b, T, G);
    return page(title, `<div class="two"><div class="box"><b>Bill to</b><br>${esc(b.customer.name)}${b.bill && b.bill.address ? '<br>' + esc(b.bill.address) : ''}${b.customer.phone ? '<br>' + esc(b.customer.phone) : ''}${b.bill && b.bill.gstin ? `<br>GSTIN ${esc(b.bill.gstin)}` : ''}</div><div class="box"><b>Invoice no.</b> ${esc(I.no)}<br><b>Date</b> ${fmt(I.date)}${I.revised ? `<br><b>Revised</b> ${fmt(I.revised)}` : ''}${G ? `<br><b>Place of supply</b> ${esc(b.bill && b.bill.inter ? 'Outside ' + (g.state || 'the state') : (g.state || 'Within the state'))}` : ''}</div></div>
 <table><tr><th>Description</th>${G ? '<th>SAC</th>' : ''}<th class="r">Amount</th></tr><tr><td>${esc(b.event || 'Event')} · venue hire${multi ? ' (' + esc(b.space) + ')' : ''}<br><span class="m">${fmt(b.date, { weekday: 'long' })} · ${esc(sesL(S, b.session))} (${esc(sesT(S, b.session))})${b.guests ? ' · ' + b.guests + ' guests' : ''}</span></td>${G ? `<td>${esc(g.sac || '')}</td>` : ''}<td class="r">${rs2(N.gross)}</td></tr>
 ${N.off ? `<tr><td ${G ? 'colspan="2"' : ''}>${N.label}</td><td class="r">−${rs2(N.off)}</td></tr>${G ? `<tr><td colspan="2">Taxable value</td><td class="r">${rs2(N.net)}</td></tr>` : ''}` : ''}
 ${G ? (T.igst ? `<tr><td colspan="2" class="r">IGST ${T.rate}%</td><td class="r">${rs2(T.igst)}</td></tr>` : `<tr><td colspan="2" class="r">CGST ${T.rate / 2}%</td><td class="r">${rs2(T.cgst)}</td></tr><tr><td colspan="2" class="r">SGST ${T.rate / 2}%</td><td class="r">${rs2(T.sgst)}</td></tr>`) : ''}
 <tr class="tot"><td ${G ? 'colspan="2"' : ''}>Total</td><td class="r">${rs2(T.total)}</td></tr><tr><td ${G ? 'colspan="2"' : ''}>Received</td><td class="r">${rs2(paid)}</td></tr><tr class="tot"><td ${G ? 'colspan="2"' : ''}>Balance due</td><td class="r">${rs2(Math.max(0, T.total - paid))}</td></tr></table>
 <p><b>Amount in words:</b> ${esc(words(T.total))}</p>${S.invNote ? `<p class="m">${esc(S.invNote)}</p>` : ''}`, S, opt);
  }

  /* ---------- the same invoice as a real PDF file (to send on WhatsApp), drawn with jsPDF ---------- */
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('The PDF maker could not load. Check your connection and try again.')); document.head.appendChild(s); });
  async function pdf(b, S) {
    if (!window.jspdf) await load('/vendor/jspdf.umd.min.js');
    if (!window.INV_FONT) await load('/vendor/invoice-font.js');
    const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
    doc.addFileToVFS('r.ttf', INV_FONT.r); doc.addFont('r.ttf', 'R', 'normal');
    doc.addFileToVFS('b.ttf', INV_FONT.b); doc.addFont('b.ttf', 'R', 'bold');
    const T = taxOf(b), g = S.gst || {}, I = b.invoice, G = I.gst && T.rate > 0, paid = paidOf(b), multi = (S.spaces || []).length > 1, title = G ? 'TAX INVOICE' : 'INVOICE', N = lines(b, T, G);
    const L = 18, R = 192, W = R - L, ink = [37, 38, 31], mute = [107, 106, 98], line = [221, 221, 221];
    const font = (w, sz, c) => { doc.setFont('R', w); doc.setFontSize(sz); doc.setTextColor(...(c || ink)); };
    let y = 22;
    /* header */
    font('bold', 17); const nm = doc.splitTextToSize(g.legalName || S.venueName || '', W - 52); doc.text(nm, L, y);
    font('bold', 12); doc.text(title, R, y, { align: 'right' });
    y += nm.length * 7;
    font('normal', 9.5, mute);
    const hd = [[S.address, S.city].filter(Boolean).join(', '), [S.phone, S.email].filter(Boolean).join(' · ')].filter(Boolean);
    hd.forEach(t => { const w = doc.splitTextToSize(t, W - 52); doc.text(w, L, y); y += w.length * 4.6; });
    if (g.on && g.gstin) { font('bold', 9.5); doc.text(`GSTIN ${g.gstin}${g.state ? ' · ' + g.state : ''}`, L, y); y += 4.6; }
    y += 1.5; doc.setDrawColor(...ink); doc.setLineWidth(0.6); doc.line(L, y, R, y); y += 7;
    /* bill to and invoice details */
    const bw = (W - 6) / 2, left = [], right = [];
    left.push(['b', 'Bill to'], ['n', b.customer.name || '']);
    if (b.bill && b.bill.address) doc.splitTextToSize(b.bill.address, bw - 8).forEach(t => left.push(['n', t]));
    if (b.customer.phone) left.push(['n', b.customer.phone]);
    if (b.bill && b.bill.gstin) left.push(['n', 'GSTIN ' + b.bill.gstin]);
    right.push(['kv', 'Invoice no.', I.no], ['kv', 'Date', fmt(I.date)]);
    if (I.revised) right.push(['kv', 'Revised', fmt(I.revised)]);
    if (G) right.push(['kv', 'Place of supply', b.bill && b.bill.inter ? 'Outside ' + (g.state || 'the state') : (g.state || 'Within the state')]);
    const bh = Math.max(left.length, right.length) * 5 + 6;
    doc.setDrawColor(...line); doc.setLineWidth(0.3); doc.roundedRect(L, y, bw, bh, 2, 2); doc.roundedRect(L + bw + 6, y, bw, bh, 2, 2);
    left.forEach((r, i) => { font(r[0] === 'b' ? 'bold' : 'normal', 10); doc.text(r[1], L + 4, y + 6 + i * 5); });
    right.forEach((r, i) => { font('bold', 10); doc.text(r[1], L + bw + 10, y + 6 + i * 5); const kw = doc.getTextWidth(r[1] + ' '); font('normal', 10); doc.text(String(r[2]), L + bw + 10 + kw, y + 6 + i * 5); });
    y += bh + 7;
    /* the table */
    const cA = R - 3, cS = R - 42;
    doc.setFillColor(242, 241, 237); doc.rect(L, y, W, 7.5, 'F'); font('bold', 9);
    doc.text('Description', L + 3, y + 5); if (G) doc.text('SAC', cS, y + 5); doc.text('Amount', cA, y + 5, { align: 'right' }); y += 7.5;
    const d1 = doc.splitTextToSize(`${b.event || 'Event'} · venue hire${multi ? ' (' + b.space + ')' : ''}`, (G ? cS - 6 : cA - 30) - L);
    const d2 = doc.splitTextToSize(`${fmt(b.date, { weekday: 'long' })} · ${sesL(S, b.session)} (${sesT(S, b.session)})${b.guests ? ' · ' + b.guests + ' guests' : ''}`, (G ? cS - 6 : cA - 30) - L);
    font('normal', 10); doc.text(d1, L + 3, y + 5.5); font('normal', 9, mute); doc.text(d2, L + 3, y + 5.5 + d1.length * 4.8);
    font('normal', 10); if (G) doc.text(g.sac || '', cS, y + 5.5); doc.text(rs2(N.gross), cA, y + 5.5, { align: 'right' });
    y += 5.5 + (d1.length + d2.length) * 4.8 + 1.5;
    const row = (label, val, bold) => { doc.setDrawColor(...line); doc.line(L, y, R, y); font(bold ? 'bold' : 'normal', 10); doc.text(label, G && !bold && /GST/.test(label) ? cA - 40 : L + 3, y + 5.5, G && /GST/.test(label) && !bold ? { align: 'right' } : undefined); doc.text(val, cA, y + 5.5, { align: 'right' }); y += 8; };
    if (N.off) { row(N.label, '−' + rs2(N.off)); if (G) row('Taxable value', rs2(N.net)); }
    if (G) { if (T.igst) row(`IGST ${T.rate}%`, rs2(T.igst)); else { row(`CGST ${T.rate / 2}%`, rs2(T.cgst)); row(`SGST ${T.rate / 2}%`, rs2(T.sgst)); } }
    row('Total', rs2(T.total), true); row('Received', rs2(paid)); row('Balance due', rs2(Math.max(0, T.total - paid)), true);
    doc.setDrawColor(...line); doc.line(L, y, R, y); y += 8;
    /* words, note and signatory */
    font('bold', 10); doc.text('Amount in words:', L, y); const aw = doc.getTextWidth('Amount in words: '); font('normal', 10);
    const wl = doc.splitTextToSize(words(T.total), W - aw); doc.text(wl, L + aw, y); y += wl.length * 5 + 3;
    if (S.invNote) { font('normal', 9.5, mute); const nl = doc.splitTextToSize(S.invNote, W); doc.text(nl, L, y); y += nl.length * 4.6 + 3; }
    y = Math.max(y + 14, 0); if (y > 270) { doc.addPage(); y = 30; }
    font('normal', 10); doc.text(`For ${g.legalName || S.venueName}`, R, y, { align: 'right' });
    font('normal', 9.5, mute); doc.text('Authorised signatory', R, y + 16, { align: 'right' });
    doc.setProperties({ title: `${G ? 'Tax invoice' : 'Invoice'} ${I.no}`, author: g.legalName || S.venueName, creator: g.legalName || S.venueName });
    return doc.output('blob');
  }
  const pdfName = b => `${b.invoice && b.invoice.gst && taxOf(b).rate > 0 ? 'Tax invoice' : 'Invoice'} ${String(b.invoice.no).replace(/[^A-Za-z0-9-]+/g, '-')}.pdf`;

  window.BIZDOC = { invoice, pdf, pdfName, title: b => (b.invoice && b.invoice.gst && taxOf(b).rate > 0 ? 'Tax invoice' : 'Invoice') };
})();
