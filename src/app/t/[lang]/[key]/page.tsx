import { assetEditsFor } from '@/server/catalog/asset-edits';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { inCustomerView } from '@/server/storefront/customer-view';
import { z } from 'zod';
import { db } from '@/server/db/client';
import { sections, themes } from '@/server/db/schema';
import { resolveSample } from '@/server/invitation/preview';
import { invitationMessages } from '@/server/invitation/theme-props';
import { isLocale } from '@/i18n/config';
import { manifestByCodeRef } from '@/theme-registry';
import { InvitationView } from '@/components/invitation/InvitationView';

const query = z.object({
  pkg: z.uuid().optional(),
  names: z.enum(['short', 'long']).optional(),
  /** Which occasion's wording, for a design sold in several. */
  occasion: z.string().max(40).optional(),
});

/**
 * Public sample of a theme on sale, filled with sample names, embedded on the
 * storefront theme page. Only the current version of ACTIVE themes; the
 * guest form never stores anything here.
 */
export default async function PublicThemeSample({ params, searchParams }: PageProps<'/t/[lang]/[key]'>) {
  await connection();
  const { lang, key } = await params;
  if (!isLocale(lang)) notFound();
  const [live] = await db()
    .select({ id: themes.id })
    .from(themes)
    .innerJoin(sections, eq(sections.id, themes.sectionId))
    .where(and(eq(themes.key, key), eq(themes.status, 'ACTIVE'), eq(sections.status, 'ACTIVE')));
  // The owner in customer view of this design (Admin → the design → Go to customer view) sees it before it is on sale.
  if (!live && !(await inCustomerView(key))) notFound();
  const q = query.safeParse(await searchParams);
  const first = await resolveSample(db(), { themeKey: key, locale: lang, packageId: q.data?.pkg, names: q.data?.names, occasion: q.data?.occasion });
  if (!first || !manifestByCodeRef(first.version.codeRef)) notFound();
  // A design may show its sample in its own language and with Kurdish names (manifest `sample`); English stays English.
  const wanted = first.manifest.sample;
  const locale = wanted?.locale && lang !== 'en' ? wanted.locale : lang;
  const sample =
    locale !== lang || wanted?.names === 'kurdish'
      ? ((await resolveSample(db(), { themeKey: key, locale, packageId: q.data?.pkg, names: q.data?.names, occasion: q.data?.occasion, kurdishNames: wanted?.names === 'kurdish' })) ?? first)
      : first;
  const msgs = invitationMessages(locale);
  return (
    <InvitationView
      codeRef={sample.version.codeRef}
      assetEdits={await assetEditsFor(sample.version.codeRef)}
      props={sample.props}
      ribbon={msgs.sampleRibbon}
      errorText={{ message: msgs.renderError, retry: msgs.retry }}
    />
  );
}
