/* eslint-disable @typescript-eslint/no-require-imports -- run by node itself */
/** node scripts/museum/promo/survey.cjs <out.jpg prefix> '<json: { room, cams, js, photo, order }>' */
const fs = require('node:fs');
const { bench } = require('./bench.cjs');
(async () => {
  const o = { width: 540, height: 960, ...JSON.parse(process.argv[3]) };
  const { page, close } = await bench({ entry: 'survey.ts', ...o });
  let n = 0;
  await page.exposeFunction('frame', (b) => fs.writeFileSync(`${process.argv[2]}${n++}.jpg`, Buffer.from(b, 'base64')));
  await page.waitForFunction(() => window.start);
  await page.evaluate((x) => window.start({ ...x, photo: Boolean(x.photo) }), o).catch((e) => console.error(e.message));
  await close();
})();
