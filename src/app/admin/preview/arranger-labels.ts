import { getTranslations } from 'next-intl/server';
import type { ArrangerLabels } from '@/components/admin/AssetArranger';
import { ARRANGE_LANGS, LANG_ORDER, MAIN_LANG, parseSlot, type AssetEdits } from '@/lib/asset-edits';

/** The decoration editor's words (Admin language). */
export async function arrangerLabels(): Promise<ArrangerLabels> {
  const t = await getTranslations('admin.arranger');
<<<<<<< HEAD
  const keys = ['title', 'hint', 'none', 'selected', 'left', 'right', 'up', 'down', 'smaller', 'bigger', 'turnLeft', 'turnRight', 'reset', 'resetAll', 'hideEditor', 'showEditor', 'save', 'saving', 'saved', 'failed', 'unsaved', 'otherSide', 'hidePiece', 'showPiece', 'hiddenMark', 'group', 'stateOne', 'stateTwo', 'legend', 'use', 'arrange', 'useHint', 'letters', 'lettersSmaller', 'lettersBigger', 'snapHint', 'textsLongest', 'textsUsual', 'areaLegend', 'areaMeasure', 'areaMissing', 'screenComputer', 'screenPhone', 'phoneFrame', 'langMain', 'langFollows', 'langOwn', 'langSeparate', 'frame', 'frameRight', 'frameCenter', 'frameLeft', 'frameTop', 'frameMiddle', 'frameBottom', 'frameReset', 'frameHint', 'attach', 'attachPick', 'attached', 'detach', 'attachHint'] as const;
=======
  const keys = ['title', 'hint', 'none', 'selected', 'left', 'right', 'up', 'down', 'smaller', 'bigger', 'turnLeft', 'turnRight', 'reset', 'resetAll', 'hideEditor', 'showEditor', 'save', 'saving', 'saved', 'failed', 'unsaved', 'otherSide', 'group', 'stateOne', 'stateTwo', 'legend', 'use', 'arrange', 'useHint', 'letters', 'lettersSmaller', 'lettersBigger', 'snapHint', 'areaLegend', 'liveHint', 'screenComputer', 'screenPhone', 'phoneFrame', 'langEn', 'langAr', 'langCkb', 'langBdn', 'frame', 'frameRight', 'frameCenter', 'frameLeft', 'frameTop', 'frameMiddle', 'frameBottom', 'frameReset', 'frameHint', 'attach', 'attachPick', 'attached', 'detach', 'attachHint'] as const;
>>>>>>> origin/main
  return Object.fromEntries(keys.map((k) => [k, k === 'selected' || k === 'attachPick' || k === 'attached' ? (t.raw(k) as string) : t(k)])) as ArrangerLabels;
}

/** The same editor moving the pieces of one invitation only (Admin → the invitation → Move pieces on this invitation). */
export async function ownArrangerLabels(): Promise<ArrangerLabels> {
  const t = await getTranslations('admin.arranger');
  return { ...(await arrangerLabels()), title: t('ownTitle'), saved: t('ownSaved') };
}

/** The page's choices, without `framed` (the links are followed on the page around the phone frame). */
function params(search: Record<string, string | string[] | undefined>) {
  const sp = new URLSearchParams(Object.entries(search).flatMap(([k, v]) => (typeof v === 'string' ? [[k, v]] : [])));
  sp.delete('framed');
  return sp;
}

/** The online invitation's two arrangements (owner, 2026-12-08): for computers, and for phones. */
export function screenStates(search: Record<string, string | string[] | undefined>, phone: boolean, labels: ArrangerLabels) {
  const link = (toPhone: boolean) => {
    const u = params(search);
    if (toPhone) u.set('screen', 'phone');
    else u.delete('screen');
    return `?${u}`;
  };
  return [
    { label: labels.screenComputer, href: link(false), active: !phone },
    { label: labels.screenPhone, href: link(true), active: phone },
  ];
}

/** The languages' names on the switch (in their own words). */
const LANG_NAMES: Record<string, string> = { ar: 'العربية', en: 'English', ckb: 'سۆرانی', bdn: 'بادینی' };

/**
 * The arrangement's languages (owner, 2026-12-19): a hierarchy, English → Arabic → Sorani → Badini; a change applies to
 * its language and those below it, piece by piece. `own`: the languages below English with pieces of their own here
 * (marked ✎). `path(l)`: this page in language `l`. Also the line saying what a change here reaches.
 */
export function langStates(
  path: (l: string) => string,
  search: Record<string, string | string[] | undefined>,
  current: string,
  own: string[],
  labels: ArrangerLabels,
) {
  const q = params(search).toString();
  const states = LANG_ORDER.map((l) => ({ label: `${LANG_NAMES[l]}${l !== 'en' && own.includes(l) ? ' ✎' : ''}`, href: `${path(l)}${q ? `?${q}` : ''}`, active: l === current }));
  const note = { en: labels.langEn, ar: labels.langAr, ckb: labels.langCkb, bdn: labels.langBdn }[current as (typeof ARRANGE_LANGS)[number]] ?? labels.langAr;
  return { states, note };
}

/** The languages with pieces of their own on these surfaces (`surfaces(name)`; Arabic's are under the plain keys). */
export function ownLangs(edits: AssetEdits, surfaces: (name: string) => boolean): string[] {
  return [
    ...new Set(
      Object.entries(edits).flatMap(([k, pieces]) => {
        const at = parseSlot(k);
        return at && surfaces(at.surface) && Object.keys(pieces).length ? [at.lang ?? MAIN_LANG] : [];
      }),
    ),
  ];
}
