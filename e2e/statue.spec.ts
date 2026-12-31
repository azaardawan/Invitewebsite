import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { E2E_DATABASE_URL, signInAsNewOwner } from './helpers';

const script = <T>(name: string): T =>
  JSON.parse(
    execFileSync('pnpm', ['-s', 'exec', 'tsx', '--conditions=react-server', '--env-file-if-exists=.env', `e2e/scripts/${name}.ts`], { env: { ...process.env, DATABASE_URL: E2E_DATABASE_URL } })
      .toString()
      .trim()
      .split('\n')
      .at(-1)!,
  ) as T;

/** A statue made for one customer (owner, 2026-12-31): uploaded in Admin on their invitation, sized there, shown in their museum. */
test('the owner replaces the statue of one museum, sets its size, and can go back to the usual one', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'stateful flow runs once');
  test.setTimeout(180_000);
  await signInAsNewOwner(page);
  script('make-museum-for-two-order');
  const { invitationId } = script<{ invitationId: string }>('make-paid-museum-order');
  const errors: string[] = [];
  // #418 was on every published invitation's Admin page before this card (seen on demo-minimal, which has no statue).
  page.on('pageerror', (e) => !e.message.includes('#418') && errors.push(e.message));
  await page.goto(`/admin/invitations/${invitationId}`);
  const box = page.locator('[data-slot=statue]');
  await expect(box).toHaveAttribute('data-statue', 'usual');
  const file = box.locator('input[type=file]');

  // An iPhone greys out every model when the types are named.
  await expect(file).not.toHaveAttribute('accept');
  await file.setInputFiles({ name: 'wrong.glb', mimeType: 'model/gltf-binary', buffer: Buffer.from('not a model at all, sorry') });
  await expect(box.getByRole('alert')).toContainText('لا نستطيع قراءة هذا الملف');

  // STATUE_FILE: another model, to look at.
  const own = process.env.STATUE_FILE;
  const buffer = own && existsSync(own) ? readFileSync(own) : Buffer.from('v 0 0 0\nv 40 0 0\nv 0 170 0\nv 0 0 40\nf 1 3 2\nf 1 2 4\nf 1 4 3\nf 2 3 4\n');
  await file.setInputFiles({ name: own ? 'statue.glb' : 'statue.obj', mimeType: 'application/octet-stream', buffer });
  await expect(box).toHaveAttribute('data-statue', 'own', { timeout: 60_000 });
  await expect(box.locator('input[name=size]')).toHaveValue('1');
  await box.locator('input[name=size]').fill('1.1');
  await box.locator('input[name=turn]').fill('20');
  // Marble to start with; the file's own colours only when it has them (the plain test model has none).
  await expect(box.locator('input[value=marble]')).toBeChecked();
  if (own) await box.locator('input[value=own]').check();
  else await expect(box.locator('input[value=own]')).toBeDisabled();
  await box.getByRole('button', { name: 'احفظ', exact: true }).click();
  await expect(box.getByText('حُفظ')).toBeVisible();
  await page.waitForTimeout(1500);
  if (process.env.STATUE_SHOT) await box.locator('..').screenshot({ path: process.env.STATUE_SHOT });
  await page.reload();
  await expect(box.locator('input[name=size]')).toHaveValue('1.1');

  const link = (await box.getByRole('link').getAttribute('href'))!;
  const src = (await (await page.request.get(link)).text()).match(/\/media\/statues\/[0-9a-f-]+\.glb/)?.[0];
  expect(src).toBeTruthy();
  const model = await page.request.get(src!);
  expect([model.status(), model.headers()['content-type']]).toEqual([200, 'model/gltf-binary']);

  // Something else in place of the dinosaur (room 4), the same way; the statue stays.
  const beast = page.locator('[data-slot=beast]');
  await beast.locator('input[type=file]').setInputFiles({ name: 'duck.obj', mimeType: 'application/octet-stream', buffer });
  await expect(beast).toHaveAttribute('data-statue', 'own', { timeout: 60_000 });
  await page.waitForTimeout(1500);
  if (process.env.STATUE_SHOT) await beast.locator('..').screenshot({ path: process.env.STATUE_SHOT.replace('.png', '-beast.png') });
  expect(new Set((await (await page.request.get(link)).text()).match(/\/media\/statues\/[0-9a-f-]+\.glb/g)).size).toBe(2);
  page.once('dialog', (d) => void d.accept());
  await beast.getByRole('button', { name: 'العودة إلى الديناصور' }).click();
  await expect(beast).toHaveAttribute('data-statue', 'usual');
  // The huge duck and back, one press each, nothing uploaded.
  await expect(beast.getByRole('radio', { name: 'الديناصور' })).toBeChecked();
  await beast.getByRole('radio', { name: 'البطة الضخمة' }).click();
  await expect(beast).toHaveAttribute('data-statue', 'own', { timeout: 60_000 });
  await expect(beast.getByRole('radio', { name: 'البطة الضخمة' })).toBeChecked();
  await expect(beast.locator('input[name=size]')).toHaveValue('1.2');
  await page.waitForTimeout(1500);
  if (process.env.STATUE_SHOT) await beast.locator('..').screenshot({ path: process.env.STATUE_SHOT.replace('.png', '-duck.png') });
  await beast.getByRole('radio', { name: 'الديناصور' }).click();
  await expect(beast).toHaveAttribute('data-statue', 'usual');

  page.once('dialog', (d) => void d.accept());
  await box.getByRole('button', { name: 'العودة إلى التمثال المعتاد' }).click();
  await expect(box).toHaveAttribute('data-statue', 'usual');
  expect((await (await page.request.get(link)).text()).includes('/media/statues/')).toBe(false);
  expect(errors).toEqual([]);
});
