// Visitors only browsing (owner, 2026-12-29), on the TEST COPY: CONCURRENCY visitors each loading pages back to back for
// SECONDS; prints pages per second and response times. Pages: the home page and the two designs' pages, in turn.
const BASE = process.env.BASE ?? 'http://localhost:3200';
const C = Number(process.env.CONCURRENCY ?? 50), SECONDS = Number(process.env.SECONDS ?? 20);
const pages = (process.env.PAGES ?? '/en,/en/themes/bahjaflix,/en/themes/erbil-hewler,/').split(',');
const times = [], fails = [];
const end = Date.now() + SECONDS * 1000;
await Promise.all(Array.from({ length: C }, async (_, v) => {
  let i = v;
  while (Date.now() < end) {
    const t0 = performance.now();
    try {
      const res = await fetch(BASE + pages[i++ % pages.length], { headers: { 'x-forwarded-for': `10.9.${v >> 8}.${v & 255}`, 'accept-language': 'en' } });
      await res.arrayBuffer();
      if (res.status !== 200) fails.push(res.status);
    } catch (e) { fails.push(String(e.message).slice(0, 40)); }
    times.push(performance.now() - t0);
  }
}));
times.sort((a, b) => a - b);
const q = (p) => Math.round(times[Math.min(times.length - 1, Math.floor(p * times.length))]);
console.log(JSON.stringify({ visitors: C, pagesPerSecond: Math.round(times.length / SECONDS * 10) / 10, p50: q(0.5), p95: q(0.95), max: q(1), failed: fails.length, sample: [...new Set(fails)].slice(0, 3) }));
