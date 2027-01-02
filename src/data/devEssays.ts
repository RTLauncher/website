/**
 * Extended, non-repetitive technical essays appended to matching developer reference guides
 * inside docsThreads.ts. Only verified facts, file paths, invariants, and cross-links are included.
 */
export interface DevEssayExtension {
  heading: string;
  paragraphs: string[];
}

export const DEV_ESSAYS: Readonly<Record<string, DevEssayExtension[]>> = {
  'workspace-layout-overview': [
    {
      heading: 'Why separating host code from shared crates matters',
      paragraphs: [
        'RTLauncher tracks a multi-crate Rust workspace inherited from upstream Horizon. Keeping platform-agnostic simulation rules in `horizon-client-core`, rendering and option screens in `horizon-client-render`, input translation in `horizon-client-input`, and manifest parsing in `horizon-mod-package` prevents Android JNI types from leaking into core game logic.',
        'That separation pays off directly during day-to-day maintenance: UI screens such as [OptionsUi](#docs/options-ui-architecture), [Controller bindings and Radial Menu](#docs/controller-radial-architecture), and [ModsScreen](#docs/mods-screen-architecture) can be reasoned about and checked cleanly without compiling the entire Android NDK bundle for every single layout tweak. Android-specific lifecycle glue, updater dialogs, and storage bridges live exclusively under `crates/android/`.',
      ],
    },
    {
      heading: 'Common cross-crate traps',
      paragraphs: [
        'Before renaming modules or re-exporting symbols across crates, review [Keeping Cargo.toml, lang.rs, and hud.rs in sync](#docs/cross-crate-sync-checks) and [Keeping horizon-mod-api-gen synchronized with crate splits](#docs/horizon-mod-api-gen-sync). Upstream code generation and asset tables frequently reference paths inside `crates/android/` by literal path.',
      ],
    },
  ],
  'android-crate-structure': [
    {
      heading: 'Responsibility boundaries inside crates/android/',
      paragraphs: [
        'Inside `crates/android/`, code splits roughly along three layers. First, `src/android_lib.rs` serves as the thin C/JNI boundary exposing `Java_live_starexx_*` entry points to Activities under `packaging/android/java/live/starexx/` (documented in [Maintaining Java_live_starexx_* JNI exports](#docs/jni-bridge-conventions)). Second, `src/starexx_releases.rs` isolates release tag parsing, ABI matching, `CDN_RELEASES_URL` queries, and `RTPATCH1` delta-patch detection. Third, `src/game/` integrates the Android host with gameplay screens, mod loading (`src/game/modding/mods/mod.rs`), mobile controls, and `update_offer.rs`.',
        'Whenever adding new Android-only behavior, gate host calls cleanly behind `#[cfg(target_os = "android")]` so desktop test targets continue compiling without stubbing the entire Android SDK. See also [In-app updater API in starexx_releases.rs](#docs/updater-api-starexx-releases).',
      ],
    },
  ],
  'jni-bridge-conventions': [
    {
      heading: 'Defensive patterns at the Rust/Java boundary',
      paragraphs: [
        'JNI is unforgiving: a mismatched method signature fails dynamically at call time with `UnsatisfiedLinkError`, and an uncaught Rust panic unwinding across `extern "system"` aborts the entire Android process immediately. Treat every JNI export as an FFI firewall: validate nullable `JString` arguments explicitly, convert Rust errors into concrete status values or dark [Md2Dialog](#docs/md2-dialog-ui-standard) alerts, and return control quickly when invoked on Android’s main UI thread.',
        'Long-running network or disk operations (such as fetching [controls/default.json](#docs/controls-default-json-fetch) or reconstructing an [RTPATCH1 patch](#docs/rtpatch1-binary-format)) must stay on background worker threads and never hold raw `JNIEnv` pointers across thread boundaries.',
      ],
    },
  ],
  'controls-overlay-view': [
    {
      heading: 'Decoupling touch chrome from the Vulkan frame loop',
      paragraphs: [
        'Rendering touch buttons directly inside the game’s Vulkan swapchain would force atlas regeneration whenever a user adds a Unicode symbol, changes border color, or imports a custom PNG sprite. Drawing inside Android’s native `ControlsOverlayView` keeps labels crisp at native display density regardless of the active game **Screen Resolution** slider (`20–100%`).',
        'That layering also enforces two UX invariants: first, launching [ControlEditorActivity](#docs/java-control-editor-activity) hides `ControlsOverlayView` immediately so controls never double-draw; second, the Controls Transparency slider dims standard buttons without fading Quick Keys or the unified GUI toggle. For player-facing behavior, read [Joysticks, Aim Mode, Custom Icons & Quick Keys](#docs/joysticks-aim-quickkeys).',
      ],
    },
  ],
  'controller-radial-architecture': [
    {
      heading: 'Matching Key Binds layout rules in options_ui/layout.rs',
      paragraphs: [
        'In `crates/horizon-client-render`, `Page::PadBinds`, `Page::ControllerRadial`, and `Page::ControllerRadialPick` follow the exact same column structure as `Page::KeyBinds`. That alignment removes bespoke controller layout code that previously drifted out of sync on narrow phones.',
        'Every row renders the action label on the left, a right-aligned `75 px` binding button, and (on Bindings) a `50 px` per-row **Reset** button. Live search hides empty sections, conflicting mappings display in yellow `[ ... ]` brackets, and multi-page radial menus place **Prev Page** and **Next Page** directly underneath the search bar. See also [Controllers, Bindings, Radial Menu & Virtual Mouse](#docs/controllers-and-radial) in the player handbook.',
      ],
    },
  ],
  'mods-screen-architecture': [
    {
      heading: 'Current ModsScreen footer and error reporting',
      paragraphs: [
        '`crates/horizon-client-render/src/mods_screen.rs` keeps the footer minimal and consistent with standard resource-pack and wardrobe screens: **Open Mods Folder** sits directly left of **Done**. The earlier experimental Mod Details button was removed to keep the screen uncluttered and aligned with vanilla navigation.',
        'When a package inside `minecraft/mods/` fails to load, `crates/android/src/game/modding/mods/mod.rs` formats the underlying parse error directly (`Cannot load mod: {e}`) instead of collapsing unrelated failures into a generic "made for another version" message. Cross-reference [Handling [ported_from] metadata in Manifest::parse](#docs/ported-from-fix) and [Diagnosing mod parse and Package::read failures](#docs/diagnosing-mod-parse-errors).',
      ],
    },
  ],
  'ported-from-fix': [
    {
      heading: 'Root cause behind false version-mismatch errors on 26.3 mods',
      paragraphs: [
        'Many real pure-content Minecraft 26.3 mods (for example `additional_lights`) pass every content capability check yet include an optional `[ported_from]` metadata header inside `horizon-mod.toml`. Because `Manifest` derives `#[serde(deny_unknown_fields)]`, encountering that unexpected table aborted TOML deserialization, and older UI error formatting reported *"Made for another version: needs an update"* even when the mod targeted 26.3 directly.',
        'Stripping optional `[ported_from]` metadata inside `Manifest::parse` (`crates/horizon-mod-package/src/manifest.rs`) solves the rejection cleanly without changing struct fields, preserving strict unknown-field validation for genuinely malformed keys. Always verify separately whether a rejected package actually ships `mod.wasm` or `[wasm]`; see [Why mod.wasm is refused inside content .hmod packages](#docs/horizon-mod-wasm-refusal).',
      ],
    },
  ],
  'horizon-mod-wasm-refusal': [
    {
      heading: 'Findings from the 26.3 mod registry audit',
      paragraphs: [
        'Inspecting all `111` `kind="mod"` 26.3 entries from the Horizon registry index explains why most downloads cannot run directly on Android as content mods: `53` entries bundle `mod.wasm`, another `4` declare a `[wasm]` table inside `horizon-mod.toml`, and `hp_bar` carries a TOML syntax error. Only pure content `.hmod` packages (`api = "0.2"`, `capabilities = ["registries"]`) without executable WASM modules pass Android validation.',
        'When auditing or presenting registry entries in [RTLauncher/shared](#docs/rtlauncher-tools-crate), surface WASM detection explicitly before download so players know why a package will or will not load inside `minecraft/mods/`. See also [Comparing .hmod, WASM .hmod, and .hnmod packages](#docs/mod-formats-comparison).',
      ],
    },
  ],
  'rtpatch1-binary-format': [
    {
      heading: 'Why delta patching stays safe with Android package signing',
      paragraphs: [
        'Android refuses to install any APK whose signature does not match the currently installed package, and it enforces monotonically increasing `versionCode` values. The `RTPATCH1` pipeline respects those guarantees end-to-end: it reads the already-installed signed APK on disk, applies the delta targeting the immediately preceding release (starting from `v0.1006`), writes a reconstructed APK inside private `files/updates/`, verifies the target digest, and hands that verified file to Android’s standard installer via [UpdateProvider](#docs/java-update-provider).',
        'If the installed base APK differs, free storage is insufficient, or checksum verification fails for any reason, the updater falls back silently to downloading the full ABI-matched APK. Generating patches lives in [make_patch.py](#docs/make-patch-py-workflow).',
      ],
    },
  ],
  'updater-api-starexx-releases': [
    {
      heading: 'CDN proxy first, direct GitHub API fallback',
      paragraphs: [
        'Unauthenticated GitHub API requests share a tight `60 requests/hour` rate limit per IP address, which mobile carrier NAT easily exhausts. Both `starexx_releases.rs` and `update_offer.rs` therefore query `CDN_RELEASES_URL` (`https://cdn.starexx.live/releases`) first (backed by an edge-cached Cloudflare Worker with a rotated fine-grained PAT and a `5000/hr` budget) and parse the release list via `update_in_releases_list`.',
        'If the CDN endpoint is unreachable or returns a non-success status, RTLauncher falls back cleanly to GitHub’s `releases/latest` endpoint without blocking startup. For worker architecture and caching headers, read [Cloudflare Worker proxy architecture (cdn.starexx.live)](#docs/cloudflare-worker-proxy-design).',
      ],
    },
  ],
  'cloudflare-worker-proxy-design': [
    {
      heading: 'Endpoints and caching policy',
      paragraphs: [
        'The Cloudflare Worker at `cdn.starexx.live` (renamed from `api.starexx.live`) exposes four focused routes used jointly by the Android launcher and website tooling: `/health` (`200 {"ok":true}` liveness probe), `/index` (edge-cached for `600s` for the Horizon mod registry index), `/releases` (edge-cached for `300s`, authenticated server-side with `GITHUB_TOKEN` so clients never exhaust anonymous rate limits), and `/download?url=...` (streams allowlisted release assets with `Access-Control-Allow-Origin: https://starexx.live` and `Content-Disposition: attachment`).',
        'Never embed GitHub tokens in client APKs, website bundles, or git commits; rotate the Cloudflare secret before its expiry window (<= 365 days under org fine-grained PAT rules). Read [GitHub PAT limits and org token policy rules](#docs/github-token-lifetime-and-secrets) and [Hardening the cdn.starexx.live Cloudflare Worker](#docs/cdn-worker-security-rules).',
      ],
    },
  ],
  'rtlauncher-tools-crate': [
    {
      heading: 'Hybrid Rust + WASM + TypeScript layout',
      paragraphs: [
        '`RTLauncher/shared` avoids maintaining parallel Python scripts by keeping core mod inspection and conversion logic in Rust, compiling it both as a native CLI and as WebAssembly (`pkg/rtlauncher_shared_bg.wasm`), and exposing thin TypeScript helpers around the compact `data/mods-26.3.json` snapshot (~485 KB).',
        'Downstream websites consume the repository as a git submodule at `vendor/shared` (`branch = main` in `.gitmodules`, `"@rtlauncher/shared": "file:./vendor/shared"`) rather than an npm git remote URL, avoiding `EALLOWGIT`/`EALLOWREMOTE` failures under npm 11. Remember to keep WASM loading strictly browser-only inside `src/compiler.ts` so Vite SSR prerendering never crashes; see [Keeping @rtlauncher/shared WASM imports SSR-safe in Vite](#docs/tools-wasm-ssr-safety).',
      ],
    },
  ],
  'website-architecture-vite-ssr': [
    {
      heading: 'Build pipeline and prerender guard',
      paragraphs: [
        '`RTLauncher/website` compiles a static React 19 + MUI v9 application via Vite and runs a small SSR prerender pass (`vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.mjs`). `scripts/prerender.mjs` inlines the generated CSS, preloads the self-hosted `roboto-latin-400-normal` font, and injects a tiny hash guard so navigating directly to `#docs`, `#commits`, `#releases`, `#requirements`, or `#gallery` never flashes the Home screen.',
        'Two MUI v9 TypeScript pitfalls to keep in mind when editing components: put `fontWeight` inside `slotProps.primary.sx` on `ListItemText` (never directly on `slotProps.primary`), and import `Help` from `@mui/icons-material/Help` rather than `HelpOutline`, which does not exist in v9. Deployments run manually via `workflow_dispatch` in `.github/workflows/deploy.yml` with `submodules: true`.',
      ],
    },
  ],
  'branch-strategy': [
    {
      heading: 'Separating 26.3 releases from paused 26.4 work',
      paragraphs: [
        '`RTLauncher/android` keeps `main` pinned to the stable **Minecraft: Java Edition 26.3** line (`v0.1xxx`, current `latest` release `v0.1006`). Work upgrading upstream Horizon to 26.4 lives separately on `upgrade/26.4` (`v0.2xxx`), which is intentionally paused until explicitly resumed.',
        'Do not cherry-pick 26.4 changes blindly into `main`, and never mix release tags or APKs between `v0.1xxx` and `v0.2xxx`. Players must also keep separate game directories if testing across major versions to avoid world-lock or texture-cache corruption; see [Fixing corrupted textures after version upgrades](#docs/corrupted-texture-checks).',
      ],
    },
  ],
  'manual-only-ci-policy': [
    {
      heading: 'Why automatic push triggers are disabled',
      paragraphs: [
        'All three repositories (`RTLauncher/android`, `RTLauncher/shared`, and `RTLauncher/website`) configure GitHub Actions workflows for manual `workflow_dispatch` runs only. Compiling four Rust Android ABIs or rebuilding WASM artifacts on every documentation typo commit wastes runner minutes and risks publishing unverified builds prematurely.',
        'Never push tags, trigger APK releases, or deploy website updates without explicit approval. Check [Triggering builds in .github/workflows/android.yml](#docs/android-yml-dispatch) and [Formatting packaging/android/release-notes.md](#docs/release-notes-scheme) before dispatching a release.',
      ],
    },
  ],
};
