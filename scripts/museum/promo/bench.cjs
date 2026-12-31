/* eslint-disable @typescript-eslint/no-require-imports -- run by node itself */
/** What the recorder runs on: the bundle, a page that shows it, the pictures it sends. Everything stays on this computer. */
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../../..');
const pnpm = path.join(ROOT, 'node_modules/.pnpm');
const esbuild = require(path.join(pnpm, fs.readdirSync(pnpm).find((f) => /^esbuild@/.test(f)), 'node_modules/esbuild'));
const MUSEUM = path.join(ROOT, 'themes/christmas-museum/v3');

exports.bench = async ({ entry, width, height, photo, statue, scale = 1 }) => {
  const files = new Map();
  const { outputFiles } = await esbuild.build({
    entryPoints: [path.join(__dirname, entry)],
    bundle: true, write: false, format: 'esm', outdir: '/', jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' },
    nodePaths: [path.join(ROOT, 'node_modules')],
    loader: { '.module.css': 'local-css', '.webp': 'file', '.woff2': 'file', '.svg': 'file' }, assetNames: 'a/[hash]',
    plugins: [{
      name: 'museum',
      setup(b) {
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
    }],
  });
  const made = new Map(outputFiles.map((f) => [f.path, Buffer.from(f.contents)]));
  const js = [...made.keys()].find((k) => k.endsWith('.js'));
  const css = [...made.keys()].find((k) => k.endsWith('.css'));
  if (photo) files.set('/photo', photo);
  if (statue) files.set('/statue', statue);
  const extra = path.join(MUSEUM, 'assets/entrance');
  const server = http.createServer((q, r) => {
    const url = decodeURI(q.url);
    if (files.has(url)) return r.end(fs.readFileSync(files.get(url)));
    if (made.has(url)) return r.setHeader('content-type', url.endsWith('.css') ? 'text/css' : url.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'), r.end(made.get(url));
    if (url.startsWith('/entrance/')) return r.end(fs.readFileSync(path.join(extra, path.basename(url))));
    if (url.startsWith('/layers/')) return r.end(fs.readFileSync(path.join(process.env.LAYERS, path.basename(url))));
    r.setHeader('content-type', 'text/html; charset=utf-8');
    r.end(`<!doctype html><html lang="ar" dir="rtl"><head>${css ? `<link rel="stylesheet" href="${css}">` : ''}</head><body style="margin:0;overflow:hidden;background:#000"><canvas dir="ltr" style="display:block;position:absolute;inset:0;width:100%;height:100%"></canvas><div id="over"></div><script type="module" src="${js}"></script></body></html>`);
  });
  await new Promise((done) => server.listen(0, done));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  page.on('pageerror', (e) => console.error('page:', e.message));
  page.on('console', (m) => /^(error|warning)$/.test(m.type()) ? null : console.log(m.text()));
  await page.goto(`http://localhost:${server.address().port}/`);
  return { page, close: async () => { await browser.close(); server.close(); } };
};
