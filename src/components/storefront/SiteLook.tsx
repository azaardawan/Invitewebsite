import { getTranslations } from 'next-intl/server';
import { EFFECT_COUNT, effectPieces, lookCss, type LookDesignInput, type WornLook } from '@/lib/site-looks';

/**
 * A website look on the customer pages (owner, 2026-12-12; Admin → Website looks): its colours, fonts and background
 * (`lookCss`), the decoration across the top of the page, its moving effect, and while an admin previews a look a small
 * bar saying so. Nothing at all with the normal look. `receipt`: colours, fonts and background only.
 */
export async function SiteLook({ look, part = 'storefront' }: { look: WornLook | null; part?: 'storefront' | 'receipt' }) {
  if (!look) return null;
  const { urls, preview } = look;
  const d = look.design;
  const css = lookCss(d, urls);
  const header = part === 'storefront' && d.art?.header ? urls[d.art.header] : undefined;
  const t = preview ? await getTranslations('looks') : null;
  return (
    <>
      {css ? <style data-site-look={look.id} dangerouslySetInnerHTML={{ __html: css }} /> : null}
      {header ? (
        <div aria-hidden data-look-header className="pointer-events-none absolute inset-x-0 top-0 z-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- the owner's own artwork, any size */}
          <img src={header} alt="" className="mx-auto max-h-[110px] w-full object-cover object-top lg:max-h-[170px]" />
        </div>
      ) : null}
      {part === 'storefront' && d.effect && d.effect.kind !== 'none' ? <LookEffect effect={d.effect} picture={d.effect.picture ? urls[d.effect.picture] : undefined} /> : null}
      {preview && t ? (
        <div data-look-preview className="fixed inset-x-0 bottom-0 z-50 flex flex-wrap items-center justify-center gap-3 bg-plum px-4 py-2 text-sm text-white">
          <span>{t('previewing', { name: look.name })}</span>
          <a href={`/admin/looks/${look.id}/preview?end=1`} className="rounded-full bg-white px-3 py-1 font-medium text-plum">
            {t('endPreview')}
          </a>
        </div>
      ) : null}
    </>
  );
}

const SHAPE: Record<string, string> = {
  snow: 'look-fx-snow',
  petals: 'look-fx-petal',
  confetti: 'look-fx-confetti',
  stars: 'look-fx-star',
  hearts: 'look-fx-heart',
  leaves: 'look-fx-leaf',
  picture: 'look-fx-picture',
};

/**
 * The moving effect: pieces drawn by CSS alone (no script), the same on every page load. Hidden for visitors who asked
 * for less motion; on phones only when the look says so, and then half as many.
 */
function LookEffect({ effect, picture }: { effect: NonNullable<LookDesignInput['effect']>; picture?: string }) {
  if (effect.kind === 'picture' && !picture) return null;
  const pieces = effectPieces(EFFECT_COUNT[effect.amount]);
  const cls = SHAPE[effect.kind]!;
  return (
    <div aria-hidden data-look-effect={effect.kind} className={`look-fx ${effect.phones ? '' : 'look-fx-wide'}`}>
      {pieces.map((p) => (
        <span
          key={p.i}
          className={`${cls} ${p.i % 2 ? 'look-fx-odd' : ''}`}
          style={
            {
              left: `${p.left}%`,
              '--s': p.size,
              '--sway': `${p.sway}px`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              ...(effect.kind === 'stars' ? { top: `${(p.left * 7.3) % 100}%` } : {}),
            } as React.CSSProperties
          }
        >
          {effect.kind === 'picture' ? (
            // eslint-disable-next-line @next/next/no-img-element -- the owner's own small picture
            <img src={picture} alt="" />
          ) : effect.kind === 'stars' ? (
            '✦'
          ) : effect.kind === 'hearts' ? (
            '♥'
          ) : null}
        </span>
      ))}
    </div>
  );
}
