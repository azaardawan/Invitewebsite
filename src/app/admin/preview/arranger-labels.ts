import { getTranslations } from 'next-intl/server';
import type { ArrangerLabels } from '@/components/admin/AssetArranger';

/** The decoration editor's words (Admin language). */
export async function arrangerLabels(): Promise<ArrangerLabels> {
  const t = await getTranslations('admin.arranger');
  const keys = ['title', 'hint', 'none', 'selected', 'left', 'right', 'up', 'down', 'smaller', 'bigger', 'turnLeft', 'turnRight', 'reset', 'resetAll', 'save', 'saving', 'saved', 'failed', 'unsaved', 'otherSide', 'group', 'stateOne', 'stateTwo', 'legend', 'use', 'arrange', 'useHint'] as const;
  return Object.fromEntries(keys.map((k) => [k, k === 'selected' ? (t.raw(k) as string) : t(k)])) as ArrangerLabels;
}
