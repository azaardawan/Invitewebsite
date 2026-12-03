import 'server-only';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { and, asc, desc, eq, isNotNull } from 'drizzle-orm';
import sharp from 'sharp';
import type { DbOrTx } from '@/server/db/client';
import { guestResponses, invitations, orders, subsections, themePalettes, themeVersions, themes, sections } from '@/server/db/schema';
import { env } from '@/server/env';
import { recordAudit } from '@/server/audit/audit';
import { packagesWithShape } from '@/server/catalog/themes';
import { themeOccasions } from '@/server/catalog/occasions';
import { boardOffered } from '@/server/board/data';
import { photoSpec, setPhoto, setPhotoText, PHOTO_TEXT_LIMITS } from '@/server/photos/photos';
import { setVideo, videoPlacesOf } from '@/server/video/video';
import { customMusicIncluded, setCustomSong } from '@/server/music/custom';
import { newDeviceToken, deviceHashOf, newUploadToken, uploadGuestPhoto } from '@/server/guest-photos/service';
import { sampleValues } from '@/server/invitation/theme-props';
import { invitationPath } from '@/lib/ids';
import { BASE_CAP, DEFAULT_PER_GUEST } from '@/catalog/guest-photos';
import { BOTTLE_SIZE_KEYS, DEFAULT_BOTTLE_SIZE } from '@/catalog/products';
import { EVENT_KIND_SECTIONS, EVENT_NAME_MAX } from '@/catalog/occasion-wording';
import { INITIALS_MAX, STANDARD_FIELDS } from '@/catalog/fields';
import { MAIN_CARD, shapeFeature } from '@/catalog/features';
import { cardBackLimits, themeTextLimit } from '@/catalog/text-limits';
import { SHORT_NAMES, TEST_WORDS, testWishes, textOfLength, textUpTo, type TestLevel } from '@/catalog/test-orders';
import { sampleSignature } from '@/components/board/samples';
import { themeNumber } from '@/theme-registry';
import { ATTACHED_PHOTO_PLACE } from '@/theme-sdk/places';
import type { ThemeManifest } from '@/theme-sdk/manifest';
import type { Locale } from '@/i18n/config';
import { CARD_BACK_LIMITS, type OrderExtras } from './extras';
import { fieldDefs, OrderError } from './common';
import { createDraft } from './drafts';
import { createOrder } from './checkout';
import { markOrderPaid } from './payment';
import { receiptTokenFor } from './tokens';
import { randomToken } from '@/lib/crypto';

/**
 * The owner's test orders (owner, 2026-12-03; src/catalog/test-orders.ts): Admin → the design → Test orders makes a
 * real order of the design's biggest package, with all its add-ons, filled at a level (small / medium / max) in a
 * language, and pays it as a test, so the owner opens the invitation and the receipt (cards, keepsake, board, posters,
 * collages…) exactly as a customer would, unwatermarked. The order goes through the customer's own steps (draft,
 * checkout, payment); it is marked (`orders.test_level`), takes no invoice number from the year's series, sends nothing
 * and is counted nowhere.
 */

const NAME_KEYS = new Set(['person_1_name', 'person_2_name', 'baby_name', 'mother_name', 'father_name', 'person_1_family', 'person_2_family']);
const SAMPLE_PHOTOS = Array.from({ length: 6 }, (_, i) => path.join(process.cwd(), 'public/samples/photos', `photo-${i + 1}.webp`));

export type TestOrderResult = { orderId: string; receiptToken: string; path: string; invitationId: string };
export class TestOrderError extends Error {
  constructor(public readonly code: 'notInBuild' | 'noPackage' | 'failed') {
    super(code);
  }
}

/** The design's biggest package: the dearest one on sale, else the dearest one at all; ties go to the most features. */
export async function biggestPackage(db: DbOrTx, themeId: string) {
  const all = await packagesWithShape(db, themeId);
  const score = (p: (typeof all)[number]) => [p.status === 'ACTIVE' ? 1 : 0, p.priceIqd, p.featureKeys.length, p.fieldKeys.length] as const;
  return (
    [...all].sort((a, b) => {
      const x = score(a);
      const y = score(b);
      for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return y[i]! - x[i]!;
      return 0;
    })[0] ?? null
  );
}

type Defs = Awaited<ReturnType<typeof fieldDefs>>;

/** The customer's details at a level, for the package's fields. */
export function testValues(level: TestLevel, locale: Locale, fieldKeys: readonly string[], defs: Defs, opts: { seed: number; girl: boolean }): Record<string, string> {
  const words = TEST_WORDS[locale];
  const sentence = words.text.split(' ');
  const sample = sampleValues(locale, 'short', { seed: opts.seed, babyGender: opts.girl ? 'girl' : 'boy' });
  const short = SHORT_NAMES[locale];
  const out: Record<string, string> = {};
  for (const key of fieldKeys) {
    const def = defs.get(key);
    const type = def?.type ?? STANDARD_FIELDS[key as keyof typeof STANDARD_FIELDS]?.type ?? 'text';
    const cap = def?.maxLength ?? (type === 'longtext' ? 500 : 80);
    if (level === 'small' && def?.optional) continue;
    switch (type) {
      case 'text':
      case 'longtext': {
        if (level === 'max') out[key] = textOfLength(NAME_KEYS.has(key) ? words.names : sentence, cap);
        else if (level === 'medium') out[key] = sample[key] && sample[key]!.length <= cap ? sample[key]! : textUpTo(NAME_KEYS.has(key) ? words.names : sentence, Math.min(cap, type === 'longtext' ? 120 : 30));
        else {
          const name =
            key === 'baby_name' ? (opts.girl ? short.girl : short.boy) : key === 'person_2_name' || key === 'mother_name' ? short.woman : key.endsWith('_name') || key.endsWith('_family') ? short.man : null;
          out[key] = (name ?? (key === 'venue_name' ? short.place : words.tiny)).slice(0, cap);
        }
        break;
      }
      case 'initials': {
        const letters = (s: string, n: number) => Array.from(s).slice(0, n).join('');
        const n = level === 'max' ? INITIALS_MAX : 1;
        out[key] = `${letters(words.names[0]!, n)}|${letters(words.names[1]!, n)}`;
        break;
      }
      case 'choice':
        out[key] = key === 'baby_gender' ? (opts.girl ? 'girl' : 'boy') : (STANDARD_FIELDS[key as keyof typeof STANDARD_FIELDS] as { options?: readonly string[] })?.options?.[0] ?? '';
        break;
      case 'phone':
        out[key] = '07701234567';
        break;
      default:
        // Dates, the time and the map link: the sample's (always valid).
        if (sample[key]) out[key] = sample[key]!;
    }
  }
  return out;
}

/** A drawn signature as the order form sends it (a PNG data URL). */
async function signaturePng(seed: number) {
  // Strokes are x, y, time triples.
  const s = sampleSignature(seed);
  const d = s.s
    .map((st) => {
      const pts: string[] = [];
      for (let k = 0; k + 1 < st.length; k += 3) pts.push(`${st[k]} ${st[k + 1]}`);
      return `M${pts.join(' L')}`;
    })
    .join(' ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${s.w * 2}" height="${s.h * 2}" viewBox="0 0 ${s.w} ${s.h}"><path d="${d}" fill="none" stroke="#1d1d1f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `data:image/png;base64,${(await sharp(Buffer.from(svg)).png().toBuffer()).toString('base64')}`;
}

/** Every add-on choice of the order form, at a level. */
async function testExtras(db: DbOrTx, level: TestLevel, locale: Locale, ctx: { themeId: string; themeKey: string; featureKeys: readonly string[]; manifest: ThemeManifest; sectionKey: string | null; paletteIds: string[] | null }) {
  const has = (f: string) => ctx.featureKeys.includes(f);
  const words = TEST_WORDS[locale];
  const sentence = words.text.split(' ');
  const extras: OrderExtras = {};
  if (has('print_card')) {
    const limits = cardBackLimits(ctx.themeKey, CARD_BACK_LIMITS);
    if (level === 'max') extras.cardBack = { title: textOfLength(sentence, limits.title), message: textOfLength(sentence, limits.message) };
    else if (level === 'medium') extras.cardBack = { title: textUpTo(sentence, Math.min(20, limits.title)), message: textUpTo(sentence, Math.min(110, limits.message)) };
    const shapes = (ctx.manifest.print?.shapes ?? []).map((s) => s.key).filter((k) => { const f = shapeFeature(k); return f && has(f); });
    if (shapes.length) extras.cardChoices = level === 'max' ? [MAIN_CARD, ...shapes] : [MAIN_CARD];
  }
  if (has('signature') && level !== 'small') {
    extras.signature = await signaturePng(3);
    extras.signature2 = level === 'max' ? await signaturePng(8) : 'none';
  }
  if (has('color_choice')) {
    const palettes = await db.select({ id: themePalettes.id }).from(themePalettes).where(and(eq(themePalettes.themeId, ctx.themeId), eq(themePalettes.status, 'ACTIVE'))).orderBy(asc(themePalettes.sortOrder));
    const offered = palettes.filter((p) => !ctx.paletteIds?.length || ctx.paletteIds.includes(p.id));
    extras.paletteId = level === 'small' || !offered.length ? '' : level === 'max' ? offered[offered.length - 1]!.id : offered[0]!.id;
  }
  if (has('sticker')) extras.stickerShape = level === 'max' ? 'both' : 'round';
  if (has('bottle_label')) extras.bottleSize = level === 'max' ? BOTTLE_SIZE_KEYS[BOTTLE_SIZE_KEYS.length - 1]! : DEFAULT_BOTTLE_SIZE;
  const lines = ctx.manifest.wording ?? [];
  if (lines.length && level !== 'medium') {
    extras.wording = {};
    for (const l of lines) {
      if (l.custom === false) {
        if (level === 'max' && l.options?.length) extras.wording[l.key] = { choice: `opt:${l.options.length - 1}`, text: '' };
        continue;
      }
      const cap = themeTextLimit(ctx.themeKey, `wording.${l.key}`, l.maxLength);
      extras.wording[l.key] = { choice: 'custom', text: level === 'max' ? textOfLength(sentence, cap) : words.tiny.slice(0, cap) };
    }
  }
  if (ctx.manifest.switches?.length && level !== 'medium') extras.switches = Object.fromEntries(ctx.manifest.switches.map((s) => [s.key, level === 'max']));
  if (level === 'max' && (EVENT_KIND_SECTIONS as readonly string[]).includes(ctx.sectionKey ?? '')) extras.eventKind = 'custom';
  if (extras.eventKind) extras.eventName = textOfLength(sentence, EVENT_NAME_MAX);
  return extras;
}

/** Runs ffmpeg (made-up sample media only). */
function ffmpeg(args: string[]) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(env().FFMPEG_PATH ?? 'ffmpeg', ['-hide_banner', '-loglevel', 'error', ...args], { stdio: 'ignore' });
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg ${code}`))));
  });
}

/** Photos, videos, the customer's song, photo texts and poster texts of a test order. */
async function fillMedia(db: DbOrTx, invitationId: string, level: TestLevel, locale: Locale, manifest: ThemeManifest) {
  const load = async () => (await db.select().from(invitations).where(eq(invitations.id, invitationId)))[0]!;
  let inv = await load();
  const sentence = TEST_WORDS[locale].text.split(' ');
  const spec = await photoSpec(db, inv);
  const places: number[] = [];
  if (spec) {
    const count = level === 'max' ? spec.max : level === 'medium' ? Math.min(spec.max, Math.max(spec.min, Math.ceil(spec.max / 2 / spec.set) * spec.set)) : Math.min(spec.max, Math.max(spec.min, 1));
    for (let i = 0; i < count; i++) places.push(i);
    if (level === 'max') for (let i = 0; i < spec.attached; i++) places.push(ATTACHED_PHOTO_PLACE + i);
  }
  const files = await Promise.all(SAMPLE_PHOTOS.map((f) => readFile(f)));
  for (const [n, place] of places.entries()) {
    await setPhoto(db, inv, place, files[n % files.length]!);
    if (manifest.editor === 'template' && place < 50 && level !== 'small') {
      await setPhotoText(db, inv.id, place, level === 'max' ? { title: textOfLength(sentence, PHOTO_TEXT_LIMITS.title), caption: textOfLength(sentence, PHOTO_TEXT_LIMITS.caption) } : { title: textUpTo(sentence, 18) });
    }
  }
  inv = await load();
  const work = await mkdtemp(path.join(tmpdir(), 'bahja-test-'));
  try {
    const videos = level === 'small' ? 0 : level === 'medium' ? Math.min(1, await videoPlacesOf(db, inv)) : await videoPlacesOf(db, inv);
    if (videos) {
      const clip = path.join(work, 'clip.mp4');
      await ffmpeg(['-f', 'lavfi', '-i', 'testsrc2=size=720x1280:rate=24', '-f', 'lavfi', '-i', 'sine=frequency=330', '-t', '6', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', '-y', clip]);
      for (let place = 0; place < videos; place++) await setVideo(db, await load(), clip, work, place);
    }
    if (customMusicIncluded(inv) && level !== 'small') {
      const song = path.join(work, 'song.mp3');
      await ffmpeg(['-f', 'lavfi', '-i', 'sine=frequency=440:duration=20', '-ac', '2', '-y', song]);
      await setCustomSong(db, await load(), song);
    }
  } finally {
    await rm(work, { recursive: true, force: true });
  }
  // The posters' own words (the posters the package sells): each at its most, or left to the page's texts.
  const posters = manifest.posters;
  if (posters && level === 'max') {
    const sold = (o: 'landscape' | 'portrait') => inv.featureKeys.includes('couple_poster') || inv.featureKeys.includes(`couple_poster_${o}`);
    const choices: Record<string, { texts: Record<string, string> }> = {};
    for (const o of ['landscape', 'portrait'] as const) {
      if (!sold(o)) continue;
      choices[o] = { texts: Object.fromEntries(posters.texts.filter((t) => t.on.includes(o)).map((t) => [t.key, textOfLength(sentence, t.maxLength)])) };
    }
    await db.update(invitations).set({ posterChoices: choices }).where(eq(invitations.id, inv.id));
  }
}

/** Makes a test order of the design at a level, in a language, and pays it. Audited. */
export async function makeTestOrder(db: DbOrTx, input: { themeId: string; level: TestLevel; locale: Locale }, admin: { adminId: string; ipHash: string | null }, now = new Date()): Promise<TestOrderResult> {
  const [row] = await db
    .select({ theme: themes, version: themeVersions, sectionKey: sections.key, groupKey: subsections.key })
    .from(themes)
    .innerJoin(themeVersions, eq(themeVersions.id, themes.currentVersionId))
    .leftJoin(sections, eq(sections.id, themes.sectionId))
    .leftJoin(subsections, eq(subsections.id, themes.subsectionId))
    .where(eq(themes.id, input.themeId));
  if (!row?.version.inBuild || row.theme.status === 'ARCHIVED') throw new TestOrderError('notInBuild');
  const pkg = await biggestPackage(db, row.theme.id);
  if (!pkg) throw new TestOrderError('noPackage');
  const manifest = row.version.manifest as ThemeManifest;
  const { level, locale } = input;
  const occasions = await themeOccasions(db, row.theme.id, row.theme.sectionId);
  const occasion = occasions.length > 1 ? (occasions.includes(row.sectionKey ?? '') ? row.sectionKey! : occasions[0]) : undefined;
  const defs = await fieldDefs(db, pkg.fieldKeys, row.version.id);
  const values = testValues(level, locale, pkg.fieldKeys, defs, { seed: themeNumber(row.theme.key) ?? 0, girl: row.groupKey === 'girl' });
  const extras = await testExtras(db, level, locale, { themeId: row.theme.id, themeKey: row.theme.key, featureKeys: pkg.featureKeys, manifest, sectionKey: occasion ?? row.sectionKey, paletteIds: pkg.paletteIds });
  const ctx = { ipHash: null, userAgent: 'bahja-test-order' };
  const draft = await createDraft(db, { themeKey: row.theme.key, packageId: pkg.id, locale, values, extras, occasion }, ctx, now, { test: true });

  // The add-ons the owner switches on in Settings, on for a test whatever Settings say (their prices are Settings').
  const addOns: Partial<typeof invitations.$inferInsert> = {};
  if (level !== 'small') Object.assign(addOns, { guestPhotosCap: BASE_CAP, guestPhotosPerGuest: DEFAULT_PER_GUEST, guestPhotosToken: newUploadToken() });
  if (level !== 'small' && pkg.featureKeys.includes('congratulations') && (await boardOffered(db, row.theme.id, occasion ?? row.sectionKey))) addOns.signatureBoard = true;
  if (Object.keys(addOns).length) await db.update(invitations).set(addOns).where(eq(invitations.id, draft.invitationId));

  await fillMedia(db, draft.invitationId, level, locale, manifest);

  const order = await createOrder(
    db,
    { previewToken: draft.previewToken, customer: { name: `Bahja test (${level})`, phone: '07700000000', email: 'test@bahja.app' }, acceptedTerms: true, idempotencyKey: randomToken(18) },
    ctx,
    now,
    { test: level },
  );
  await markOrderPaid(db, order.orderId, { kind: 'TEST', adminId: admin.adminId }, now);

  const inv = (await db.select().from(invitations).where(eq(invitations.id, draft.invitationId)))[0]!;
  // Guests: their replies and messages (signed, but every third), a minute apart so their order is fixed.
  if (inv.featureKeys.includes('rsvp')) {
    const withMessage = inv.featureKeys.includes('congratulations');
    const newborn = (occasion ?? row.sectionKey) === 'newborn';
    const wishes = testWishes(locale, level);
    const start = now.getTime() - wishes.length * 60_000;
    for (const [i, w] of wishes.entries()) {
      await db.insert(guestResponses).values({
        invitationId: inv.id,
        guestName: w.name,
        attendance: newborn && withMessage ? null : i % 5 === 4 ? 'NOT_ATTENDING' : 'ATTENDING',
        partySize: newborn ? 1 : (i % 4) + 1,
        message: withMessage ? w.message : null,
        signature: withMessage && i % 3 !== 2 ? sampleSignature(i + 1) : null,
        clientTokenHash: randomToken(16),
        createdAt: new Date(start + i * 60_000),
      });
    }
  }
  // Guests' shared photos (guest photo sharing): a few guests' pictures.
  if (inv.guestPhotosCap) {
    const files = await Promise.all(SAMPLE_PHOTOS.map((f) => readFile(f)));
    const names = testWishes(locale, 'medium').slice(0, level === 'max' ? 4 : 2).map((w) => w.name);
    for (const [g, name] of names.entries()) {
      const deviceHash = deviceHashOf(newDeviceToken());
      for (let k = 0; k < (level === 'max' ? 3 : 1); k++) await uploadGuestPhoto(db, inv, { deviceHash, name, bytes: files[(g + k) % files.length]! }, now).catch(() => null);
    }
  }

  await recordAudit(db, {
    actorType: 'ADMIN',
    actorAdminId: admin.adminId,
    action: 'order.test_made',
    objectType: 'theme',
    objectId: row.theme.id,
    after: { orderId: order.orderId, level, locale, package: pkg.id, version: row.version.version },
    ipHash: admin.ipHash,
  });
  return { orderId: order.orderId, receiptToken: order.receiptToken, path: invitationPath(inv.slug, inv.publicId), invitationId: inv.id };
}

/** The design's newest test order per level and language, with its links. */
export async function testOrdersOf(db: DbOrTx, themeId: string) {
  const rows = await db
    .select({ order: orders, slug: invitations.slug, publicId: invitations.publicId, locale: invitations.locale, version: themeVersions.version })
    .from(orders)
    .innerJoin(invitations, eq(invitations.id, orders.invitationId))
    .innerJoin(themeVersions, eq(themeVersions.id, invitations.themeVersionId))
    .where(and(eq(invitations.themeId, themeId), isNotNull(orders.testLevel), eq(orders.status, 'PAID')))
    .orderBy(desc(orders.createdAt));
  const out = new Map<string, { orderId: string; invitationId: string; level: TestLevel; locale: Locale; createdAt: Date; version: number; receiptToken: string; path: string }>();
  for (const r of rows) {
    const key = `${r.order.testLevel}:${r.locale}`;
    if (out.has(key)) continue;
    out.set(key, { orderId: r.order.id, invitationId: r.order.invitationId, level: r.order.testLevel as TestLevel, locale: r.locale, createdAt: r.order.createdAt, version: r.version, receiptToken: receiptTokenFor(r.order), path: invitationPath(r.slug, r.publicId) });
  }
  return out;
}

export { OrderError };
