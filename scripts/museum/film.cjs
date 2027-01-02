/* eslint-disable @typescript-eslint/no-require-imports -- run by node itself */
/**
 * An MP4 of a room of the museum for two (#35), 1920 x 1080: the couple walking in it and its cinematic moment.
 * The owner wants one with every finished room (2026-12-24).
 *
 *   node scripts/museum/film.cjs <room> <file.mp4> [photo for the painting] [key=value of the looks ...]
 *
 * form=<name>: one picture of it for the customer's form, `<name>.png` beside the file named (film.ts, `keep`).
 *
 * Drawn one picture at a time, so it is smooth however slow the computer is.
 */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '../..');
const pnpm = path.join(ROOT, 'node_modules/.pnpm');
const esbuild = require(path.join(pnpm, fs.readdirSync(pnpm).find((f) => /^esbuild@/.test(f)), 'node_modules/esbuild'));
const [, , room, out, ...rest] = process.argv;
const look = Object.fromEntries(rest.filter((a) => /^\w+=/.test(a)).map((a) => a.split('=')));
const photo = rest.find((a) => !/^\w+=/.test(a));
// SIZE=480x270 for a quick look first.
// MUSEUM=christmas-museum/v4 films another edition of the museum.
const museum = process.env.MUSEUM ?? 'museum-for-two/v7';
const [width, height] = (process.env.SIZE ?? '1920x1080').split('x').map(Number);

(async () => {
  const files = new Map();
  const { outputFiles } = await esbuild.build({
    entryPoints: [path.join(__dirname, 'film.ts')],
    bundle: true,
    write: false,
    format: 'esm',
    nodePaths: [path.join(ROOT, 'node_modules')],
    plugins: [
      {
        name: 'museum',
        setup(b) {
          b.onResolve({ filter: /themes\/museum-for-two\/v\d+\// }, (a) => ({ path: path.join(ROOT, 'themes', museum, `${a.path.split(/museum-for-two\/v\d+\//)[1]}.ts`) }));
          b.onResolve({ filter: /^@\// }, (a) => b.resolve(`./src/${a.path.slice(2)}`, { resolveDir: ROOT, kind: a.kind }));
          b.onLoad({ filter: /themes\/[\w-]*museum[\w-]*\/v\d+\/.*\.tsx?$/ }, (a) => ({
            loader: a.path.endsWith('x') ? 'tsx' : 'ts',
            contents: fs.readFileSync(a.path, 'utf8').replace(/new URL\('([^']+)', import\.meta\.url\)\.href/g, (_, u) => {
              const file = path.resolve(path.dirname(a.path), u);
              const name = `/f/${path.relative(ROOT, file)}`;
              files.set(name, file);
              return JSON.stringify(name);
            }),
          }));
        },
      },
    ],
  });
  if (photo) files.set('/photo', photo);
  const server = http.createServer((q, r) => {
    const file = files.get(q.url);
    if (file) return r.end(fs.readFileSync(file));
    if (q.url === '/film.js') return r.setHeader('content-type', 'text/javascript'), r.end(outputFiles[0].text);
    r.setHeader('content-type', 'text/html');
    r.end(`<body style="margin:0"><canvas style="display:block;width:${width}px;height:${height}px"></canvas><script type="module" src="/film.js"></script>`);
  });
  await new Promise((done) => server.listen(0, done));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (e) => console.error(e));
  const raw = `${out}.part.mp4`;
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '16', '-preset', 'veryfast', '-threads', '1', '-pix_fmt', 'yuv420p', raw], { stdio: ['pipe', 'inherit', 'inherit'] });
  let n = 0;
  await page.exposeFunction('frame', async (jpeg) => {
    if (process.env.STOP && n >= Number(process.env.STOP)) throw new Error(`stopped after ${n}`);
    if (++n % 90 === 0) console.log(`${n / 30}s`);
    if (!ff.stdin.write(Buffer.from(jpeg, 'base64'))) await new Promise((done) => ff.stdin.once('drain', done));
  });
  await page.exposeFunction('keep', (name, png) => fs.writeFileSync(path.join(path.dirname(out), `${name}.png`), Buffer.from(png, 'base64')));
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.waitForFunction(() => window.film);
  const seconds = await page
    .evaluate(([r, o]) => window.film(r, o), [Number(room), { width, height, photo: Boolean(photo), look }])
    .catch((e) => (console.error(e.message.split('\n')[0]), n / 30));
  ff.stdin.end();
  await new Promise((done) => ff.once('close', done));
  await browser.close();
  server.close();
  if (look.form) return fs.rmSync(raw, { force: true });
  await new Promise((done) =>
    spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, ...(look.few ? [] : ['-vf', `fade=in:0:15,fade=out:st=${(seconds - 0.6).toFixed(2)}:d=0.6`]), '-c:v', 'libx264', '-crf', '24', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: 'inherit' }).once('close', done),
  );
  fs.unlinkSync(raw);
  console.log(`${out}: ${seconds.toFixed(1)}s, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`);
})();
