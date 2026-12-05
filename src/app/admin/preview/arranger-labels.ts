import { getTranslations } from 'next-intl/server';
import type { ArrangerLabels } from '@/components/admin/AssetArranger';

/** The decoration editor's words (Admin language). */
export async function arrangerLabels(): Promise<ArrangerLabels> {
  const t = await getTranslations('admin.arranger');
  const keys = ['title', 'hint', 'none', 'selected', 'left', 'right', 'up', 'down', 'smaller', 'bigger', 'turnLeft', 'turnRight', 'reset', 'resetAll', 'save', 'saving', 'saved', 'failed', 'unsaved', 'otherSide', 'group', 'stateOne', 'stateTwo', 'legend', 'use', 'arrange', 'useHint', 'letters', 'lettersSmaller', 'lettersBigger', 'snapHint', 'textsLongest', 'textsUsual', 'areaLegend', 'areaMeasure', 'areaMissing'] as const;
  return Object.fromEntries(keys.map((k) => [k, k === 'selected' ? (t.raw(k) as string) : t(k)])) as ArrangerLabels;
}

/** The same editor moving the pieces of one invitation only (Admin → the invitation → Move pieces on this invitation). */
export async function ownArrangerLabels(): Promise<ArrangerLabels> {
  const t = await getTranslations('admin.arranger');
  return { ...(await arrangerLabels()), title: t('ownTitle'), saved: t('ownSaved') };
}

/**
 * The editor's views of the texts (owner, 2026-12-05): «Longest texts» (every text at its limit, where each text's area
 * is measured; the editor's first view) and «Usual texts» (the sample's), as links keeping the page's other choices.
 */
export function textsStates(search: Record<string, string | string[] | undefined>, longest: boolean, labels: ArrangerLabels) {
  const sp = new URLSearchParams(Object.entries(search).flatMap(([k, v]) => (typeof v === 'string' ? [[k, v]] : [])));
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
