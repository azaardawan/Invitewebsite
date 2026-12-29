import { publicSettings } from '@/server/settings/public';

/**
 * The ad pixels' own page (owner, 2026-12-29: Meta and TikTok pixels). The website's pages never load the pixels
 * themselves: they open this page in a hidden, sealed frame (`sandbox="allow-scripts"`: `AdPixels`, `AdPurchase`), so the
 * pixels see only this address and can never reach the page around it (TikTok's script reads the top page's address,
 * title and referrer whenever it can): never a page's form, a customer's name or phone, or a private link. A sealed frame
 * may keep no cookies or storage, so it gets stand-ins kept in memory while it is open. Only this address allows the pixels' hosts
 * (`next.config.ts`). Events come by `postMessage` from this site's pages, or once in the address for a purchase:
 * `PageView`, `ViewContent` / `InitiateCheckout` (a design's key), `Purchase` (amount in IQD, its event id).
 */
export const dynamic = 'force-dynamic';

const META = /^\d{8,20}$/;
const TIKTOK = /^[A-Z0-9]{8,32}$/;

export async function GET() {
  const { ads } = await publicSettings();
  const meta = ads.metaPixelId && META.test(ads.metaPixelId) ? ads.metaPixelId : null;
  const tiktok = ads.tiktokPixelId && TIKTOK.test(ads.tiktokPixelId) ? ads.tiktokPixelId : null;
  const script = `
(function () {
  // A sealed frame may not use cookies or storage (reading them throws): the pixels get stand-ins kept in memory.
  function memory() {
    var d = {};
    return { getItem: function (k) { return Object.prototype.hasOwnProperty.call(d, k) ? d[k] : null; }, setItem: function (k, v) { d[k] = String(v); },
      removeItem: function (k) { delete d[k]; }, clear: function () { d = {}; }, key: function (i) { return Object.keys(d)[i] || null; },
      get length() { return Object.keys(d).length; } };
  }
  ['localStorage', 'sessionStorage'].forEach(function (name) {
    try { window[name].getItem('x'); } catch (e) { try { Object.defineProperty(window, name, { value: memory(), configurable: true }); } catch (e2) {} }
  });
  try { void document.cookie; } catch (e) {
    var jar = {};
    try {
      Object.defineProperty(document, 'cookie', { configurable: true,
        get: function () { return Object.keys(jar).map(function (k) { return k + '=' + jar[k]; }).join('; '); },
        set: function (v) { var kv = String(v).split(';')[0], i = kv.indexOf('='); if (i > 0) jar[kv.slice(0, i).trim()] = kv.slice(i + 1).trim(); } });
    } catch (e2) {}
  }
  var META = ${JSON.stringify(meta)}, TIKTOK = ${JSON.stringify(tiktok)};
  if (META) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    // No automatic events or form reading, and no page view of its own on address changes.
    fbq.disablePushState = true;
    fbq('set', 'autoConfig', false, META);
    fbq('init', META);
  }
  if (TIKTOK) {
    !function (w, d, t) {
      w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
      ttq.load(TIKTOK);
    }(window, document, 'ttq');
  }
  var KEY = /^[a-z0-9][a-z0-9-]{0,79}$/, ID = /^[a-f0-9]{8,64}$/;
  // Only these events, and only these values, ever leave: nothing else a page might put in a message.
  function send(event, design, value, id) {
    design = typeof design === 'string' && KEY.test(design) ? design : null;
    var meta = design ? { content_ids: [design], content_type: 'product' } : {};
    var tt = design ? { contents: [{ content_id: design, content_type: 'product' }], content_type: 'product' } : {};
    if (event === 'Purchase') {
      if (!(typeof value === 'number' && value >= 0 && Math.floor(value) === value) || !(typeof id === 'string' && ID.test(id))) return;
      meta.value = value; meta.currency = 'IQD'; tt.value = value; tt.currency = 'IQD';
      if (window.fbq) fbq('track', 'Purchase', meta, { eventID: id });
      if (window.ttq) ttq.track('CompletePayment', tt, { event_id: id });
    } else if (event === 'PageView') {
      if (window.fbq) fbq('track', 'PageView');
      if (window.ttq) ttq.page();
    } else if (event === 'ViewContent' || event === 'InitiateCheckout') {
      if (!design) return;
      if (window.fbq) fbq('track', event, meta);
      if (window.ttq) ttq.track(event, tt);
    }
  }
  var q = new URLSearchParams(location.search);
  if (q.get('purchase') === '1') {
    send('Purchase', q.get('design'), Number(q.get('value')), q.get('id'));
    return;
  }
  // Only from the page that opened this frame (only this site's pages may: frame-ancestors 'self').
  addEventListener('message', function (e) {
    if (e.source !== parent) return;
    var m = e.data;
    if (m && m.bahjaAd === 1) send(m.event, m.design);
  });
  // Sealed, this frame has no origin of its own to name: the message says only that it is ready.
  parent.postMessage({ bahjaAdReady: 1 }, '*');
})();`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>.</title></head><body><script>${script}</script></body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
}
