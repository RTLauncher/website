import {DEV_ESSAYS} from './devEssays.ts';
import {ALL_GUIDES, GUIDE_CATEGORIES} from './guides.ts';
import {WIKI_ARTICLES} from './wikiArticles.ts';
import {WIKI_CATEGORIES, type WikiTable} from './wikiTypes.ts';

export type ForumAudience = 'player' | 'developer';

export interface ForumCategory {
  id: string;
  label: string;
  audience: ForumAudience;
  description: string;
  count: number;
}

export interface ForumPostSection {
  heading: string;
  paragraphs: string[];
  steps?: string[];
  table?: WikiTable;
  code?: {
    label: string;
    content: string;
  };
}

export interface ForumThread {
  id: string;
  index: number;
  categoryId: string;
  categoryLabel: string;
  audience: ForumAudience;
  title: string;
  summary: string;
  sections: ForumPostSection[];
  readMinutes: number;
  pinned?: boolean;
  relatedIds: string[];
}

function estimateReadMinutes(sections: ForumPostSection[], summary: string): number {
  const words = [
    summary,
    ...sections.flatMap((s) => [
      s.heading,
      ...s.paragraphs,
      ...(s.steps ?? []),
      ...(s.table ? s.table.rows.flat() : []),
    ]),
  ]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

const PINNED_IDS = new Set(['overview', 'install-apk', 'updates-and-troubleshooting']);

const rawThreads: Omit<ForumThread, 'index' | 'relatedIds'>[] = [
  ...WIKI_ARTICLES.map((article) => {
    const catMeta = WIKI_CATEGORIES.find((c) => c.id === article.category);
    const sections: ForumPostSection[] = article.sections.map((s) => ({
      heading: s.heading,
      paragraphs: s.paragraphs,
      steps: s.steps,
      table: s.table,
      code: s.code,
    }));
    return {
      id: article.id,
      categoryId: `player-${article.category}`,
      categoryLabel: catMeta?.label ?? article.category,
      audience: 'player' as const,
      title: article.title,
      summary: article.summary,
      sections,
      readMinutes: estimateReadMinutes(sections, article.summary),
      pinned: PINNED_IDS.has(article.id),
    };
  }),
  ...ALL_GUIDES.map((guide) => {
    const catMeta = GUIDE_CATEGORIES.find((c) => c.id === guide.category);
    const baseSections: ForumPostSection[] = guide.sections.map((s, idx) => ({
      heading: s.heading,
      paragraphs: [s.body],
      code: idx === guide.sections.length - 1 ? guide.code : undefined,
    }));
    const extraSections: ForumPostSection[] = (DEV_ESSAYS[guide.id] ?? []).map((ext) => ({
      heading: ext.heading,
      paragraphs: ext.paragraphs,
    }));
    const sections: ForumPostSection[] = [...baseSections, ...extraSections];
    return {
      id: guide.id,
      categoryId: `dev-${guide.category}`,
      categoryLabel: catMeta?.label ?? guide.category,
      audience: 'developer' as const,
      title: guide.title,
      summary: guide.summary,
      sections,
      readMinutes: estimateReadMinutes(sections, guide.summary),
    };
  }),
];

export const FORUM_THREADS: readonly ForumThread[] = rawThreads.map((t, i) => {
  const siblings = rawThreads
    .filter((other) => other.categoryId === t.categoryId && other.id !== t.id)
    .slice(0, 3)
    .map((other) => other.id);
  return {
    ...t,
    index: i + 1,
    relatedIds: siblings,
  };
});

export const FORUM_CATEGORIES: readonly ForumCategory[] = [
  ...WIKI_CATEGORIES.map((c) => ({
    id: `player-${c.id}`,
    label: c.label,
    audience: 'player' as const,
    description: c.description,
    count: FORUM_THREADS.filter((t) => t.categoryId === `player-${c.id}`).length,
  })),
  ...GUIDE_CATEGORIES.map((c) => ({
    id: `dev-${c.id}`,
    label: c.label,
    audience: 'developer' as const,
    description: c.description,
    count: FORUM_THREADS.filter((t) => t.categoryId === `dev-${c.id}`).length,
  })),
];

export function findForumThread(id: string | null | undefined): ForumThread | null {
  if (!id) return null;
  return FORUM_THREADS.find((t) => t.id === id) ?? null;
}
