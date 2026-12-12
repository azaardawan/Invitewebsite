'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ActionForm, SubmitButton, type FormAction } from '@/components/admin/forms';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { EFFECT_AMOUNTS, EFFECT_KINDS, LOOK_COLOR_KEYS, LOOK_COLORS, type LookColor, type LookDesignInput } from '@/lib/site-looks';

type Upload = { id: string; url: string } | null;
export type LookFormValues = {
  id?: string;
  name: string;
  startsOn: string;
  endsOn: string;
  design: LookDesignInput;
  /** Asset id → address, for the uploads already in the look. */
  urls: Record<string, string>;
};

const box = 'w-full rounded-md border border-line bg-surface px-3 py-2 text-base';

/**
 * A website look's form (Admin → Website looks, owner 2026-12-12): name and dates, colours (each starts at the normal
 * look's and can go back to it), the two fonts, the owner's pictures, and the moving effect.
 */
export function LookForm({ action, values, submit }: { action: FormAction; values: LookFormValues; submit: string }) {
  const t = useTranslations('admin.looks');
  const d = values.design;
  const up = (id: string | undefined): Upload => (id && values.urls[id] ? { id, url: values.urls[id]! } : null);
  const [effect, setEffect] = useState<string>(d.effect?.kind ?? 'none');

  return (
    <ActionForm action={action} className="space-y-6">
      {values.id ? <input type="hidden" name="id" value={values.id} /> : null}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t('details')}</h2>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">{t('name')}</span>
          <input name="name" required maxLength={80} defaultValue={values.name} className={box} placeholder={t('namePlaceholder')} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium">{t('startsOn')}</span>
            <input name="startsOn" type="date" defaultValue={values.startsOn} className={box} />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">{t('endsOn')}</span>
            <input name="endsOn" type="date" defaultValue={values.endsOn} className={box} />
          </label>
        </div>
        <p className="text-xs text-muted">{t('datesHint')}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t('colors')}</h2>
        <p className="text-sm text-muted">{t('colorsHint')}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {LOOK_COLOR_KEYS.map((k) => (
            <ColorField key={k} name={k} label={t(`color.${k}`)} initial={d.colors?.[k] ?? LOOK_COLORS[k]} resetLabel={t('normalColor')} />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t('fonts')}</h2>
        <p className="text-sm text-muted">{t('fontsHint')}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {(['heading', 'body'] as const).map((slot) => (
            <FontField key={slot} slot={slot} initial={d.fonts?.[slot]} upload={up(d.fonts?.[slot] && 'asset' in d.fonts[slot]! ? (d.fonts[slot] as { asset: string }).asset : undefined)} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">{t('pictures')}</h2>
        <p className="text-sm text-muted">{t('picturesHint')}</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <ImageUpload name="art.logo" label={t('art.logo')} initial={up(d.art?.logo)} />
          <ImageUpload name="art.header" label={t('art.header')} initial={up(d.art?.header)} />
          <ImageUpload name="art.hero" label={t('art.hero')} initial={up(d.art?.hero)} />
          <ImageUpload name="art.heroPhone" label={t('art.heroPhone')} initial={up(d.art?.heroPhone)} />
        </div>
        <label className="block max-w-sm">
          <span className="mb-1 block text-sm font-medium">{t('art.heroMode')}</span>
          <select name="art.heroMode" defaultValue={d.art?.heroMode ?? 'behind'} className={box}>
            <option value="behind">{t('art.heroBehind')}</option>
            <option value="replace">{t('art.heroReplace')}</option>
          </select>
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <ImageUpload name="art.background" label={t('art.background')} initial={up(d.art?.background)} />
          <div className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-sm font-medium">{t('art.backgroundMode')}</span>
              <select name="art.backgroundMode" defaultValue={d.art?.backgroundMode ?? 'tile'} className={box}>
                <option value="tile">{t('art.tile')}</option>
                <option value="cover">{t('art.cover')}</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">{t('art.backgroundOpacity')}</span>
              <input name="art.backgroundOpacity" type="number" min={5} max={100} step={5} defaultValue={d.art?.backgroundOpacity ?? 100} className={box} />
            </label>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t('effect')}</h2>
        <p className="text-sm text-muted">{t('effectHint')}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium">{t('effectKind')}</span>
            <select name="effect.kind" value={effect} onChange={(e) => setEffect(e.target.value)} className={box}>
              {EFFECT_KINDS.map((k) => (
                <option key={k} value={k}>
                  {t(`effects.${k}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">{t('effectAmount')}</span>
            <select name="effect.amount" defaultValue={d.effect?.amount ?? 'some'} className={box} disabled={effect === 'none'}>
              {EFFECT_AMOUNTS.map((k) => (
                <option key={k} value={k}>
                  {t(`amounts.${k}`)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className={effect === 'picture' ? '' : 'hidden'}>
          <ImageUpload name="effect.picture" label={t('effectPicture')} initial={up(d.effect?.picture)} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="effect.phones" defaultChecked={d.effect?.phones ?? false} disabled={effect === 'none'} />
          {t('effectPhones')}
        </label>
      </section>

      <SubmitButton>{submit}</SubmitButton>
    </ActionForm>
  );
}

function ColorField({ name, label, initial, resetLabel }: { name: LookColor; label: string; initial: string; resetLabel: string }) {
  const [value, setValue] = useState(initial);
  const normal = LOOK_COLORS[name];
  return (
    <div className="flex items-center gap-3 rounded-md border border-line bg-surface px-3 py-2" data-look-color={name}>
      <input type="color" name={`color.${name}`} value={value} onChange={(e) => setValue(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-line" aria-label={label} />
      <span className="flex-1 text-sm">
        {label}
        <span className="block font-mono text-xs text-muted" dir="ltr">
          {value}
        </span>
      </span>
      {value.toLowerCase() !== normal ? (
        <button type="button" className="text-xs text-accent underline" onClick={() => setValue(normal)}>
          {resetLabel}
        </button>
      ) : null}
    </div>
  );
}

function FontField({ slot, initial, upload }: { slot: 'heading' | 'body'; initial: NonNullable<LookDesignInput['fonts']>['heading']; upload: Upload }) {
  const t = useTranslations('admin.looks');
  const [pick, setPick] = useState(initial ? ('asset' in initial ? 'upload' : initial.builtin) : 'normal');
  return (
    <div className="space-y-2">
      <label className="block">
        <span className="mb-1 block text-sm font-medium">{t(`font.${slot}`)}</span>
        <select name={`font.${slot}`} value={pick} onChange={(e) => setPick(e.target.value)} className={box}>
          <option value="normal">{t('font.normal')}</option>
          <option value="vazirmatn">Vazirmatn</option>
          <option value="noto">Noto Sans Arabic</option>
          <option value="aref">Aref Ruqaa</option>
          <option value="upload">{t('font.upload')}</option>
        </select>
      </label>
      <div className={pick === 'upload' ? '' : 'hidden'}>
        <ImageUpload kind="font" name={`fontFile.${slot}`} label={t('font.file')} initial={upload} />
        <p className="mt-1 text-xs text-muted">{t('font.fileHint')}</p>
      </div>
    </div>
  );
}
