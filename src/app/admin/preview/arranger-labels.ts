import { getTranslations } from 'next-intl/server';
import type { ArrangerLabels } from '@/components/admin/AssetArranger';

/** The decoration editor's words (Admin language). */
export async function arrangerLabels(): Promise<ArrangerLabels> {
  const t = await getTranslations('admin.arranger');
  const keys = ['title', 'hint', 'none', 'selected', 'left', 'right', 'up', 'down', 'smaller', 'bigger', 'turnLeft', 'turnRight', 'reset', 'resetAll', 'save', 'saving', 'saved', 'failed', 'unsaved', 'otherSide', 'group', 'stateOne', 'stateTwo', 'legend', 'use', 'arrange', 'useHint', 'letters', 'lettersSmaller', 'lettersBigger', 'snapHint', 'textsLongest', 'textsUsual', 'areaLegend', 'areaMeasure', 'areaMissing', 'screenComputer', 'screenPhone', 'phoneFrame'] as const;
  return Object.fromEntries(keys.map((k) => [k, k === 'selected' ? (t.raw(k) as string) : t(k)])) as ArrangerLabels;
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

/**
 * The editor's views of the texts (owner, 2026-12-05): «Longest texts» (every text at its limit, where each text's area
 * is measured; the editor's first view) and «Usual texts» (the sample's), as links keeping the page's other choices.
 */
export function textsStates(search: Record<string, string | string[] | undefined>, longest: boolean, labels: ArrangerLabels) {
  const sp = params(search);
  const link = (usual: boolean) => {
    const u = new URLSearchParams(sp);
    if (usual) u.set('texts', 'usual');
    else u.delete('texts');
    return `?${u}`;
  };
  return [
    { label: labels.textsLongest, href: link(false), active: longest },
    { label: labels.textsUsual, href: link(true), active: !longest },
  ];
}
