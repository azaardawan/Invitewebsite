/* eslint-disable @typescript-eslint/no-require-imports -- run by node itself */
/**
 * The New Year promo's clips, from the museum itself (docs in README.md):
 *   LAYERS=<layers folder> node scripts/museum/promo/promo.cjs <clip> <out.mp4> [--photo p.jpg] [--jobs 3] [--draft]
 *   … <clip> <folder> --stills 8      a few pictures, small, to look at a shot
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { bench } = require('./bench.cjs');

const [clip, out, ...rest] = process.argv.slice(2);
const flag = (name, or) => (rest.includes(name) ? (rest[rest.indexOf(name) + 1] ?? true) : or);
const stills = Number(flag('--stills', 0));
const draft = rest.includes('--draft') || (stills && !rest.includes('--full'));
const photo = flag('--photo');
/** A customer's own statue (a prepared .glb), its size and turn, in its own colours: --statue s.glb --size 1.1 --turn 90 --colours */
const statue = flag('--statue');
const own = statue ? { src: '/statue', size: Number(flag('--size', 1)), turn: Number(flag('--turn', 0)), colours: rest.includes('--colours') } : null;
/** Drawn larger than shown, for smooth edges. */
const over = draft ? 0.5 : Number(flag('--over', 2));
const [width, height] = [1080 * over, 1920 * over];

(async () => {
  const dir = stills ? out : fs.mkdtempSync(path.join(process.env.TMP_FRAMES ?? os.tmpdir(), 'promo-'));
  fs.mkdirSync(dir, { recursive: true });
  const shoot = async (from, to, every) => {
    const { page, close } = await bench({ entry: 'record.ts', width: 360, height: 640, scale: 3, photo, statue });
    await page.exposeFunction('frame', (i, b) => fs.writeFileSync(path.join(dir, `${String(i).padStart(5, '0')}.jpg`), Buffer.from(b, 'base64')));
    // The ticket alone, on nothing.
    await page.exposeFunction('screen', (i) => page.screenshot({ path: path.join(dir, `${String(i).padStart(5, '0')}.png`), omitBackground: true }).then(() => {}));
    await page.waitForFunction(() => window.start);
    const { all, ticket } = await page.evaluate((c) => window.about(c), clip);
    if (ticket) await page.addStyleTag({ content: 'html, body { background: transparent !important } canvas { visibility: hidden }' });
    await page.evaluate((o) => window.start(o), { clip, width, height, own, from, to: Math.min(to ?? all, all), every: every ?? Math.max(1, Math.floor(all / stills)) });
    await close();
  };
  if (stills) return shoot(0, undefined, undefined);
  const first = await bench({ entry: 'record.ts', width: 360, height: 640 });
  await first.page.waitForFunction(() => window.start);
  const { all, ticket } = await first.page.evaluate((c) => window.about(c), clip);
  await first.close();
  const jobs = Number(flag('--jobs', 3));
  const started = Date.now();
  await Promise.all(Array.from({ length: jobs }, (_, k) => shoot(Math.round((k * all) / jobs), Math.round(((k + 1) * all) / jobs), 1)));
  const got = fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).length;
  if (got !== all) throw new Error(`${got} pictures of ${all}`);
  const from = (kind) => ['-framerate', '60', '-i', path.join(dir, `%05d.${kind}`)];
  const small = '[0]scale=1080:1920:flags=lanczos+accurate_rnd:in_range=pc:out_range=pc,format=gbrp';
  const last = 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd,format=yuv420p,setsar=1';
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...from('jpg'), ...(ticket ? from('png') : []),
    '-filter_complex', ticket ? `${small}[a];[1]format=gbrap[b];[a][b]overlay=format=gbrp,${last}` : `${small},${last}`, '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', draft ? '22' : '12',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', '-an', out], { stdio: 'inherit' });
  if (!rest.includes('--keep')) fs.rmSync(dir, { recursive: true });
  console.log(`${out}: ${all} pictures, ${Math.round((Date.now() - started) / 1000)} s`);
  process.exit(r.status);
})().catch((e) => { console.error(e); process.exit(1); });
