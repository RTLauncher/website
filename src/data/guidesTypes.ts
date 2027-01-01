export type GuideAudience = 'user' | 'developer';

export type GuideCategoryId =
  | 'getting-started'
  | 'touch-controls'
  | 'controllers'
  | 'visuals-packs'
  | 'architecture'
  | 'building'
  | 'modding'
  | 'networking-accounts'
  | 'diagnostics'
  | 'contributing-ci';

export interface GuideSection {
  heading: string;
  body: string;
}

export interface GuideEntry {
  id: string;
  category: GuideCategoryId;
  audience: GuideAudience;
  title: string;
  summary: string;
  sections: GuideSection[];
  code?: {
    label: string;
    content: string;
  };
}

export interface GuideCategoryMeta {
  id: GuideCategoryId;
  label: string;
  audience: GuideAudience;
  description: string;
}

export const GUIDE_CATEGORIES: readonly GuideCategoryMeta[] = [
  {
    id: 'getting-started',
    label: 'Getting Started',
    audience: 'user',
    description: 'Installation, first-time setup, storage layout, accounts, updates, and world backups.',
  },
  {
    id: 'touch-controls',
    label: 'Touch Controls',
    audience: 'user',
    description: 'Control Editor, JSON presets, joysticks, custom images, Quick Keys, and button bindings.',
  },
  {
    id: 'controllers',
    label: 'Controllers & Input',
    audience: 'user',
    description: 'Gamepads, key-bind style Bindings screen, Radial Menu, safe zone, and virtual mouse.',
  },
  {
    id: 'visuals-packs',
    label: 'Graphics & Packs',
    audience: 'user',
    description: 'Vulkan/GLES, custom GPU drivers, shaders, resource packs, data packs, and Wardrobe.',
  },
  {
    id: 'architecture',
    label: 'Architecture',
    audience: 'developer',
    description: 'Workspace crates, JNI bridge, Android overlay views, dialogs, and runtime design.',
  },
  {
    id: 'building',
    label: 'Building & Packaging',
    audience: 'developer',
    description: 'Rust toolchain, cargo-ndk, Android NDK, build_apk.py, signing, and RTPATCH1 patches.',
  },
  {
    id: 'modding',
    label: 'Modding',
    audience: 'developer',
    description: 'Content .hmod, native .hnmod, WASM rejections, manifest rules, and adapter scripts.',
  },
  {
    id: 'networking-accounts',
    label: 'Accounts & APIs',
    audience: 'developer',
    description: 'Microsoft OAuth, Ely.by, offline UUIDs, updater API, checksums, and proxy setup.',
  },
  {
    id: 'diagnostics',
    label: 'Diagnostics & Recovery',
    audience: 'developer',
    description: 'Logs, diagnostic exports, Vulkan errors, GPU resets, ANRs, crashes, and world locks.',
  },
  {
    id: 'contributing-ci',
    label: 'Contributing & CI',
    audience: 'developer',
    description: 'Branches, commits, manual workflows, release notes, tooling crate, and website builds.',
  },
];
