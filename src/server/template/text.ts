import 'server-only';
import { and, eq } from 'drizzle-orm';
import { invitationNames } from '@/catalog/fields';
import type { DbOrTx } from '@/server/db/client';
import { invitations, themePalettes, themeVersions } from '@/server/db/schema';
import { recordAudit } from '@/server/audit/audit';
import { fieldDefs } from '@/server/orders/common';
import { validateFieldValues, type FieldError } from '@/server/orders/validation';
import { setPhotoText } from '@/server/photos/photos';
import { cleanLongText } from '@/lib/long-text';
import { isLocale } from '@/i18n/config';
import { slugFromNames } from '@/lib/ids';
import { LONG_TEXT_MAX, wordingStart, type ThemeManifest } from '@/theme-sdk/manifest';

type InvitationRow = typeof invitations.$inferSelect;

export class TemplateTextError extends Error {
  constructor(public readonly code: 'unknownKey' | FieldError) {
    super(code);
  }
}

/** A key the template editor saves: a field, a wording line, or a photo's title or words. */
const KEY = /^(?:field:([a-z][a-z0-9_]*)|wording:([a-z][a-zA-Z0-9]*)|photo:(\d{1,2}):(title|caption)|(palette)|(music)|(language))$/;

/**
 * One text of a template design (manifest `editor: 'template'`), typed by the customer in place: `field:<key>` (a
 * field of their package, checked like on the order form but allowed to be empty until checkout), `wording:<key>` (one
 * of the design's lines; empty brings back its default), `photo:<n>:title|caption`, `palette` (a colour set's id,
 * '' for the design's own colours; packages with colour choice), or `music` ('on' or 'off': packages with background
 * music, whose customers may choose none). Returns what is now shown
 * (cleaned, or the line's default). TemplateTextError for a key the design does not have or a text that is refused.
 */
export async function setTemplateText(
  db: DbOrTx,
  inv: InvitationRow,
  key: string,
  value: string,
  now = new Date(),
  opts: { published?: boolean } = {},
): Promise<string> {
  const m = KEY.exec(key);
  if (!m || value.length > LONG_TEXT_MAX * 2) throw new TemplateTextError(m ? 'tooLong' : 'unknownKey');
  const [, field, line, photo, part, palette, music, language] = m;
  if (line === undefined && value.length > 2000) throw new TemplateTextError('tooLong');
  // Only template designs are filled in place. Any other design changes its texts through the order form (before
  // checkout) or the counted self-edit (after publishing), never through this endpoint.
  const [version] = await db.select({ manifest: themeVersions.manifest }).from(themeVersions).where(eq(themeVersions.id, inv.themeVersionId));
  const manifest = version?.manifest as ThemeManifest | undefined;
  if (manifest?.editor !== 'template') throw new TemplateTextError('unknownKey');
  // After publishing, every change is audited in its own transaction (the key only: the customer's words stay out of the log).
  const audit = (tx: DbOrTx) =>
    opts.published
      ? recordAudit(tx, { actorType: 'CUSTOMER', actorAdminId: null, action: 'invitation.text_changed', objectType: 'invitation', objectId: inv.id, after: { key } })
      : Promise.resolve();

  // The colour set (packages with colour choice): one of the design's sets on offer, or '' for the design's own colours.
  if (palette !== undefined) {
    if (!inv.featureKeys.includes('color_choice')) throw new TemplateTextError('unknownKey');
    const id = value.trim();
    let colors: Record<string, string> | null = null;
    if (id) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) throw new TemplateTextError('invalidChoice');
      const [p] = await db
        .select({ colors: themePalettes.colors })
        .from(themePalettes)
        .where(and(eq(themePalettes.id, id), eq(themePalettes.themeId, inv.themeId), eq(themePalettes.status, 'ACTIVE')));
      // Only the package's own colour sets (none chosen in Admin = all).
      if (!p || (inv.paletteIds?.length && !inv.paletteIds.includes(id))) throw new TemplateTextError('invalidChoice');
      colors = p.colors;
    }
    return db.transaction(async (tx) => {
      await tx.update(invitations).set({ colors }).where(eq(invitations.id, inv.id));
      await audit(tx);
      return id;
    });
  }

  // Background music or none (packages with music): the customer may turn it off, whatever the package.
  if (music !== undefined) {
    if (!inv.featureKeys.includes('music')) throw new TemplateTextError('unknownKey');
    if (value !== 'on' && value !== 'off') throw new TemplateTextError('invalidChoice');
    return db.transaction(async (tx) => {
      await tx.update(invitations).set({ musicOff: value === 'off' }).where(eq(invitations.id, inv.id));
      await audit(tx);
      return value;
    });
  }

  // The language of the design (guided designs ask for it in their form), until it is ordered.
  if (language !== undefined) {
    if (!manifest.guide || opts.published || inv.status !== 'DRAFT') throw new TemplateTextError('unknownKey');
    if (!isLocale(value)) throw new TemplateTextError('invalidChoice');
    await db.update(invitations).set({ locale: value }).where(eq(invitations.id, inv.id));
    return value;
  }

  if (photo !== undefined) {
    return db.transaction(async (tx) => {
      await setPhotoText(tx, inv.id, Number(photo), { [part!]: value });
      await audit(tx);
      return value.trim();
    });
  }

  return db.transaction(async (tx) => {
    const [locked] = await tx.select().from(invitations).where(eq(invitations.id, inv.id)).for('update');
    if (!locked) throw new TemplateTextError('unknownKey');
    if (field !== undefined) {
      if (!locked.fieldKeys.includes(field)) throw new TemplateTextError('unknownKey');
      // Empty is allowed while the customer is still filling the design; a published one keeps its required fields.
      const result = validateFieldValues({ [field]: value }, [field], await fieldDefs(tx, [field], locked.themeVersionId), now, { partial: !opts.published, stored: locked.fieldValues });
      if (!result.ok) throw new TemplateTextError(result.errors[field] ?? 'invalidText');
      const values = { ...locked.fieldValues };
      if (result.values[field]) values[field] = result.values[field];
      else delete values[field];
      await tx
        .update(invitations)
        .set({ fieldValues: values, ...(locked.status === 'DRAFT' ? { slug: slugFromNames(invitationNames(values)) } : {}) })
        .where(eq(invitations.id, locked.id));
      await audit(tx);
      return result.values[field] ?? '';
    }
    const def = manifest.wording?.find((w) => w.key === line);
    if (!def) throw new TemplateTextError('unknownKey');
    const text = def.multiline ? cleanLongText(value) : value.normalize('NFC').replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim();
    if (text.length > def.maxLength) throw new TemplateTextError('tooLong');
    const offered = [def.ar, ...Object.values(def.versions ?? {}), ...(def.options ?? [])];
    if (text && def.custom === false && !offered.includes(text)) throw new TemplateTextError('invalidChoice');
    const wording = { ...(locked.wording ?? {}) };
    if (text) wording[def.key] = text;
    else delete wording[def.key];
    await tx.update(invitations).set({ wording }).where(eq(invitations.id, locked.id));
    await audit(tx);
    return text || wordingStart(def, locked.locale);
  });
}
