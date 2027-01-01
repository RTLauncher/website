import {DEV_GUIDES} from './guidesDev.ts';
import {GUIDE_CATEGORIES, type GuideCategoryId, type GuideEntry} from './guidesTypes.ts';
import {USAGE_GUIDES} from './guidesUsage.ts';

export {GUIDE_CATEGORIES};
export type {GuideAudience, GuideCategoryId, GuideCategoryMeta, GuideEntry, GuideSection} from './guidesTypes.ts';

export const ALL_GUIDES: readonly GuideEntry[] = [...USAGE_GUIDES, ...DEV_GUIDES];

export function findGuideById(id: string | null | undefined): GuideEntry | null {
  if (!id) return null;
  return ALL_GUIDES.find((g) => g.id === id) ?? null;
}

export function getCategoryMeta(id: GuideCategoryId) {
  return GUIDE_CATEGORIES.find((c) => c.id === id) ?? GUIDE_CATEGORIES[0];
}
