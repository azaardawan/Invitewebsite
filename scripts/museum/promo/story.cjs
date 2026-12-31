/* eslint-disable @typescript-eslint/no-require-imports -- run by node itself */
/** The couple's keepsakes on one Instagram story: node scripts/museum/promo/story.cjs <out.png> */
const { bench } = require('./bench.cjs');

(async () => {
  const { page, close } = await bench({ entry: 'story.ts', width: 1080, height: 1920, scale: 2 });
  await page.waitForFunction(() => window.story);
  await page.evaluate(() => window.story());
  await page.screenshot({ path: process.argv[2] });
  await close();
})().catch((e) => { console.error(e); process.exit(1); });
