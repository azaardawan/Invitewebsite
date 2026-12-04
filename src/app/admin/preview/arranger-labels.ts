import { getTranslations } from 'next-intl/server';
import type { ArrangerLabels } from '@/components/admin/AssetArranger';

/** The decoration editor's words (Admin language). */
export async function arrangerLabels(): Promise<ArrangerLabels> {
  const t = await getTranslations('admin.arranger');
  const keys = ['title', 'hint', 'none', 'selected', 'left', 'right', 'up', 'down', 'smaller', 'bigger', 'turnLeft', 'turnRight', 'reset', 'resetAll', 'save', 'saving', 'saved', 'failed', 'unsaved', 'otherSide', 'group', 'stateOne', 'stateTwo', 'legend', 'use', 'arrange', 'useHint', 'namesShort', 'namesLong', 'letters', 'lettersSmaller', 'lettersBigger', 'snapHint'] as const;
  return Object.fromEntries(keys.map((k) => [k, k === 'selected' ? (t.raw(k) as string) : t(k)])) as ArrangerLabels;
}

/** The same editor moving the pieces of one invitation only (Admin → the invitation → Move pieces on this invitation). */
export async function ownArrangerLabels(): Promise<ArrangerLabels> {
  const t = await getTranslations('admin.arranger');
  return { ...(await arrangerLabels()), title: t('ownTitle'), saved: t('ownSaved') };
}
