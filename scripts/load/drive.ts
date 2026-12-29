/**
 * Load test driver (owner, 2026-12-29), against a TEST COPY of the site (`next start` on a local database named …load…,
 * made by `setup.ts`), never the live one. Each simulated customer, from their own address: opens the design page and
 * their order page, uploads their photos one by one (as the order form sends them: JPEG, 2400 px long side), places and
 * pays the order (the same services the form's action and the payment webhook call), opens the receipt and, for a
 * wedding, downloads the printable card PDF. WAVE customers start at the same moment. Prints a JSON summary.
 */
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { closeDb, db } from '../../src/server/db/client';
import { createOrder } from '../../src/server/orders/checkout';
import { markOrderPaid } from '../../src/server/orders/payment';

const url = process.env.DATABASE_URL ?? '';
if (!/localhost|127\.0\.0\.1/.test(url) || !/load/.test(url)) throw new Error('Load tests run on a local test copy only.');
const BASE = process.env.BASE ?? 'http://localhost:3200';
const WAVE = Number(process.env.WAVE ?? 10);
const SKIP = Number(process.env.SKIP ?? 0);
type Customer = { kind: string; theme: string; photos: number; previewToken: string };
const all = JSON.parse(readFileSync(process.env.CUSTOMERS_FILE!, 'utf8')) as Customer[];
// Half couples, half weddings, in turn.
const couples = all.filter((c) => c.kind === 'couple'), weddings = all.filter((c) => c.kind === 'wedding');
const mixed = couples.flatMap((c, i) => [c, weddings[i]!]).filter(Boolean);
const wave = mixed.slice(SKIP, SKIP + WAVE);
if (wave.length < WAVE) throw new Error(`only ${wave.length} customers left; run setup.ts with more`);

// Phone photos as the browser sends them: 2400 × 1800 JPEG at 90 %, with detail (≈1 MB), six different ones.
const photos = await Promise.all(
  Array.from({ length: 6 }, async (_, i) => {
    const noise = await sharp({ create: { width: 600, height: 450, channels: 3, background: '#808080', noise: { type: 'gaussian', mean: 120 + i * 10, sigma: 60 } } }).png().toBuffer();
    return sharp(noise).resize(2400, 1800).blur(1.2).jpeg({ quality: 90 }).toBuffer();
  }),
);

type Step = { step: string; ms: number; status: number };
const steps: Step[] = [];
const failures: string[] = [];

async function timed(step: string, run: () => Promise<number>) {
  const t0 = performance.now();
  let status = 0;
  try {
    status = await run();
  } catch (e) {
    status = -1;
    failures.push(`${step}: ${(e as Error).message.slice(0, 160)}`);
  }
  steps.push({ step, ms: performance.now() - t0, status });
  if (status !== 200 && status !== -1) failures.push(`${step}: HTTP ${status}`);
  return status;
}

async function get(path: string, ip: string) {
  const res = await fetch(BASE + path, { headers: { 'x-forwarded-for': ip, 'user-agent': 'load-test' } });
  await res.arrayBuffer();
  return res.status;
}

async function customer(c: Customer, n: number) {
  const ip = `10.${(n >> 16) & 255}.${(n >> 8) & 255}.${n & 255}`;
  const t0 = performance.now();
  await timed('design page', () => get(`/en/themes/${c.theme}`, ip));
  await timed('order page', () => get(`/en/order/${c.previewToken}`, ip));
  for (let i = 0; i < c.photos; i++) {
    await timed('photo upload', async () => {
      const form = new FormData();
      form.set('file', new Blob([new Uint8Array(photos[i % photos.length]!)], { type: 'image/jpeg' }), `photo-${i}.jpg`);
      const res = await fetch(`${BASE}/p/${c.previewToken}/photos/${i}`, { method: 'POST', body: form, headers: { 'x-forwarded-for': ip } });
      const body = await res.text();
      if (res.status !== 200) failures.push(`photo: ${body.slice(0, 100)}`);
      return res.status;
    });
  }
  let receipt = '';
  await timed('order + payment', async () => {
    const ctx = { ipHash: `load-${n}`, userAgent: 'load-test' };
    const o = await createOrder(db(), { previewToken: c.previewToken, customer: { name: 'Load Test', phone: `0770${String(1000000 + n).slice(-7)}`, email: `load${n}@bahja.test` }, acceptedTerms: true, idempotencyKey: `load-${n}-${c.previewToken.slice(0, 12)}` }, ctx);
    await markOrderPaid(db(), o.orderId, { kind: 'WAYL' });
    receipt = o.receiptToken;
    return 200;
  });
  if (!receipt) return { kind: c.kind, ms: performance.now() - t0, ok: false };
  await timed('receipt page', () => get(`/r/${receipt}`, ip));
  if (c.kind === 'wedding') await timed('card PDF', () => get(`/r/${receipt}/card`, ip));
  return { kind: c.kind, ms: performance.now() - t0, ok: true };
}

const q = (xs: number[], p: number) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? Math.round(s[Math.min(s.length - 1, Math.floor(p * s.length))]!) : 0;
};

try {
  const t0 = performance.now();
  const done = await Promise.all(wave.map((c, i) => customer(c, SKIP + i + 1)));
  const wall = performance.now() - t0;
  const byStep: Record<string, { n: number; failed: number; p50: number; p95: number; max: number }> = {};
  for (const name of [...new Set(steps.map((s) => s.step))]) {
    const s = steps.filter((x) => x.step === name);
    byStep[name] = { n: s.length, failed: s.filter((x) => x.status !== 200).length, p50: q(s.map((x) => x.ms), 0.5), p95: q(s.map((x) => x.ms), 0.95), max: q(s.map((x) => x.ms), 1) };
  }
  console.log(
    JSON.stringify({
      customers: WAVE,
      seconds: Math.round(wall / 100) / 10,
      finished: done.filter((d) => d.ok).length,
      customerSeconds: { p50: q(done.map((d) => d.ms), 0.5) / 1000, p95: q(done.map((d) => d.ms), 0.95) / 1000, max: q(done.map((d) => d.ms), 1) / 1000 },
      steps: byStep,
      failures: [...new Set(failures)].slice(0, 8),
    }),
  );
} finally {
  await closeDb();
}
