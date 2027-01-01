export type WikiCategoryId =
  | 'start'
  | 'accounts'
  | 'worlds'
  | 'touch-controls'
  | 'controllers'
  | 'visuals-mods'
  | 'updates-fixes';

export interface WikiTable {
  headers: string[];
  rows: string[][];
}

export interface WikiSection {
  heading: string;
  paragraphs: string[];
  steps?: string[];
  table?: WikiTable;
  code?: {
    label: string;
    content: string;
  };
}

export interface WikiArticle {
  id: string;
  category: WikiCategoryId;
  title: string;
  summary: string;
  sections: WikiSection[];
}

export interface WikiCategoryMeta {
  id: WikiCategoryId;
  label: string;
  description: string;
}

export const WIKI_CATEGORIES: readonly WikiCategoryMeta[] = [
  {
    id: 'start',
    label: 'Getting Started',
    description: 'Download, ABI selection, first-time setup, hardware minimums, and storage layout.',
  },
  {
    id: 'accounts',
    label: 'Accounts & Profiles',
    description: 'Microsoft device login, Ely.by, offline profiles, and switching accounts in-game.',
  },
  {
    id: 'worlds',
    label: 'Worlds & Multiplayer',
    description: 'Singleplayer saves, PC-to-Android transfers, backups, and joining 26.3 servers.',
  },
  {
    id: 'touch-controls',
    label: 'Touch Controls',
    description: 'Control Editor, JSON layout format, joysticks, Aim mode, Quick Keys, and custom icons.',
  },
  {
    id: 'controllers',
    label: 'Controllers & Menus',
    description: 'Gamepads, Bindings screen, Radial Menu, Safe Zone, virtual mouse, and Extra Settings.',
  },
  {
    id: 'visuals-mods',
    label: 'Graphics, Packs & Mods',
    description: 'Vulkan/GLES, custom drivers, shaders, resource packs, data packs, Wardrobe, and .hmod mods.',
  },
  {
    id: 'updates-fixes',
    label: 'Updates & Troubleshooting',
    description: 'In-app updates, RTPATCH1 patches, Patch Notes, crash recovery, and common errors.',
  },
];
