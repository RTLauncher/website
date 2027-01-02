export type GuideAudience = 'developer';

export type GuideCategoryId =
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
    id: 'architecture',
    label: 'Architecture & Android Host',
    audience: 'developer',
    description: 'Rust crates, JNI bridge, Android activities/providers, overlays, dialogs, and UI layout.',
  },
  {
    id: 'building',
    label: 'Building & Packaging',
    audience: 'developer',
    description: 'Toolchain, build_apk.py flags, ABI variants, signing, RTPATCH1 patches, and sync checks.',
  },
  {
    id: 'modding',
    label: 'Modding & Crates',
    audience: 'developer',
    description: 'Manifest parsing, .hmod/.hnmod/WASM rules, horizon-mod-* crates, mixins, and adapters.',
  },
  {
    id: 'networking-accounts',
    label: 'Accounts, Updater & CDN',
    audience: 'developer',
    description: 'Microsoft/Ely.by auth, protocol, updater API, Cloudflare Worker CDN, and tools crate.',
  },
  {
    id: 'diagnostics',
    label: 'Diagnostics & Performance',
    audience: 'developer',
    description: 'Logs, Vulkan/wgpu debugging, ANRs, tombstones, profiling, overlays, and lock recovery.',
  },
  {
    id: 'contributing-ci',
    label: 'CI, Releases & Website',
    audience: 'developer',
    description: 'Branch model, android.yml inputs, release notes, RTLauncher/shared, Vite SSR, and SEO.',
  },
];
