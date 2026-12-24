/* WhatsApp and other apps read a page's picture before showing its link, without running the page. When one of them asks for a
   couple's address and the couple has a Save the Date picture (share-card.js, kept as `share` in invites/<slug>.json), this answers
   with that picture, their names, date and venue. Everyone else gets the site as usual. */
export const config = { matcher: ['/', '/index.html'] };
const BOT = /whatsapp|facebookexternalhit|facebot|twitterbot|telegrambot|slackbot|linkedinbot|discordbot|skypeuripreview|pinterest|viber|snapchat/i;
const OK = u => typeof u === 'string' && /^https:\/\/[a-z0-9.-]+\.public\.blob\.vercel-storage\.com\/[^\s"'<>]+$/.test(u);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const next = () => new Response(null, { headers: { 'x-middleware-next': '1' } });
export default async function middleware(request) {
  try {
    if (!BOT.test(request.headers.get('user-agent') || '')) return next();
    const url = new URL(request.url), m = /^([a-z0-9-]+)\.inshallahinvites\.com$/i.exec(url.hostname);
    const slug = (m && m[1].toLowerCase() !== 'www' ? m[1] : url.searchParams.get('i') || '').toLowerCase();
    if (!/^[a-z0-9-]{2,40}$/.test(slug)) return next();
    const r = await fetch(new URL(`/invites/${slug}.json`, url.origin));
    if (!r.ok) return next();
    const c = await r.json();
    if (!c.share || !OK(c.share.wide)) return next();
    const g = c.groom || {}, b = c.solo ? {} : c.bride || {}, v = c.venue || {}, one = x => x.short || String(x.name || '').split(' ')[0];
    const who = [one(g), one(b)].filter(Boolean).join(' & '), D = new Date(((c.event || {}).date || '') + 'T00:00:00Z');
    const when = isNaN(D) ? '' : D.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    const title = esc(`${who} · Save the Date`), desc = esc([when, v.name, v.place].filter(Boolean).join(' · ')), link = esc(`https://${slug}.inshallahinvites.com/`), img = esc(c.share.wide);
    return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><meta name="robots" content="noindex"><meta name="description" content="${desc}"><meta property="og:type" content="website"><meta property="og:url" content="${link}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${img}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"></head><body><a href="${link}">${title}</a></body></html>`,
      { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-robots-tag': 'noindex' } });
  } catch { return next(); }
}
