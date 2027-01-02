import type {GuideEntry} from './guidesTypes.ts';

export const DEV_GUIDES: readonly GuideEntry[] = [
  // ===================== 5. ARCHITECTURE (10) =====================
  {
    id: 'workspace-layout-overview',
    category: 'architecture',
    audience: 'developer',
    title: 'Rust workspace layout and crate boundaries',
    summary: 'Map how crates/android/, horizon-client-core, horizon-client-render, horizon-client-input, and tooling crates fit together.',
    sections: [
      {
        heading: 'Core split after upstream modularization',
        body: 'The workspace separates platform-independent game rules and registries (horizon-client-core), rendering and options UI (horizon-client-render), input handling and gamepads (horizon-client-input), mod package parsing (horizon-mod-package), and the Android host binary/cdylib (crates/android/). Keeping platform code inside crates/android/ allows UI and simulation logic to stay testable on desktop toolchains.',
      },
      {
        heading: 'Reading AGENTS/ before making edits',
        body: 'Consult AGENTS/index.md, AGENTS/tree.md, and AGENTS/vanilla-parity/SKILL.md before refactoring shared UI or crate paths. Several code-generation and asset-loading crates inspect paths under crates/android/ directly.',
      },
      {
        heading: 'Shared re-exports',
        body: 'Changes to module paths or public re-exports in horizon-client-render or horizon-client-input should be checked against callers in crates/android/src/game/ and native-mod adaptation rules in packaging/android/native_mod_adapt.py.',
      },
    ],
  },
  {
    id: 'android-crate-structure',
    category: 'architecture',
    audience: 'developer',
    title: 'Navigating crates/android/ and platform modules',
    summary: 'Locate Android JNI entry points, updater logic, mobile controls, and interface glue inside crates/android/.',
    sections: [
      {
        heading: 'Key directories',
        body: 'crates/android/src/android_lib.rs owns JNI exports called by Java activities under live.starexx. Game loop integration lives under crates/android/src/game/, including interface/options.rs, interface/startup_menu.rs, modding/mods/mod.rs, and starexx/ (update_offer.rs, mobile_controls/, setup/).',
      },
      {
        heading: 'Release & ABI helpers',
        body: 'crates/android/src/starexx_releases.rs encapsulates repository constants, semantic tag comparison (newer()), process ABI resolution (process_abi()), APK asset matching, and RTPATCH1 patch asset discovery.',
      },
      {
        heading: 'Keeping cfg gates clean',
        body: 'Desktop tests compile non-Android targets where possible, so Android-only calls into crate::android::* should stay behind #[cfg(target_os = "android")] with lightweight no-op arms for #[cfg(not(target_os = "android"))].',
      },
    ],
  },
  {
    id: 'jni-bridge-conventions',
    category: 'architecture',
    audience: 'developer',
    title: 'Maintaining Java_live_starexx_* JNI exports',
    summary: 'Keep Java native method declarations synchronized with Rust #[no_mangle] JNI symbols.',
    sections: [
      {
        heading: 'Naming convention',
        body: 'Every native method declared in packaging/android/java/live/starexx/<Class>.java must match a Rust symbol exported as Java_live_starexx_<Class>_<method> in crates/android/src/android_lib.rs. Any underscore in a Java class or method name must be escaped as _1 in JNI.',
      },
      {
        heading: 'Threading and local references',
        body: 'Do not cache raw JNIEnv pointers across threads. Attach background threads via JavaVM only for the duration of the call, avoid leaking global references, and keep callbacks returning quickly so the Android UI thread never hits ANR timeouts.',
      },
      {
        heading: 'Crash-safe error handling',
        body: 'Never unwind a Rust panic across an extern "system" JNI boundary. Catch recoverable errors inside Rust and convert them to explicit boolean flags, nullable strings, or structured alert dialogs.',
      },
    ],
  },
  {
    id: 'game-activity-lifecycle',
    category: 'architecture',
    audience: 'developer',
    title: 'GameActivity and native surface lifecycle',
    summary: 'Coordinate Android pause, resume, surface recreation, and orientation changes with wgpu/Vulkan.',
    sections: [
      {
        heading: 'Window creation and destruction',
        body: 'Android may destroy and recreate ANativeWindow when switching apps, locking the screen, or toggling split-screen. The Rust renderer must tolerate surface loss cleanly without panicking on swapchain presentation.',
      },
      {
        heading: 'Input focus hygiene',
        body: 'Soft keyboard dismissal, Control Editor launches, and modal alerts temporarily move window focus away from GameActivity. Clear latched key/mouse states on focus loss so movement keys do not get stuck down after returning to gameplay.',
      },
      {
        heading: 'State persistence',
        body: 'Flush critical option edits and world metadata when receiving pause/stop callbacks because Android may reclaim background processes without calling destroy.',
      },
    ],
  },
  {
    id: 'controls-overlay-view',
    category: 'architecture',
    audience: 'developer',
    title: 'How ControlsOverlayView renders touch HUD natively',
    summary: 'Understand the Android sub-window touch overlay above the Vulkan surface.',
    sections: [
      {
        heading: 'Why a native Android view is used',
        body: 'ControlsOverlayView draws buttons, Unicode labels, custom PNG icons, and joysticks in an Android view layered over the Vulkan surface. Using Android’s native Canvas and system sans-serif font keeps glyphs sharp at any screen resolution and avoids rebuilding GPU atlases when presets change.',
      },
      {
        heading: 'Hiding during editing',
        body: 'When ControlEditorActivity launches, ControlsOverlayView hides immediately so buttons never double-draw underneath the draggable editor canvas.',
      },
      {
        heading: 'Independent opacity layering',
        body: 'Controls transparency applies to main gameplay controls without fading out Quick Keys or the unified GUI toggle button.',
      },
    ],
  },
  {
    id: 'md2-dialog-ui-standard',
    category: 'architecture',
    audience: 'developer',
    title: 'Using Md2Dialog for all native Android popups',
    summary: 'Keep alerts, download progress, Patch Notes, and confirmations uniform in dark Material 2 styling.',
    sections: [
      {
        heading: 'Unified popup surface',
        body: 'Native Android dialogs route through packaging/android/java/live/starexx/Md2Dialog.java using a dark theme with the red accent (#F0323E / matched switch & slider accent). Avoid mixing stock light dialogs or custom Rust overlay popups for Android-side alerts.',
      },
      {
        heading: 'Button semantics in update prompts',
        body: 'Update prompts wire three buttons cleanly: Positive (UPDATE), Neutral (PATCH NOTES), and Negative (NOT NOW). The Patch Notes dialog strips markdown headings/bold/code and stops at the disclaimer divider before displaying with CLOSE and UPDATE buttons.',
      },
      {
        heading: 'Avoiding WindowManager overlay traps',
        body: 'Keep dialogs attached to the active Activity token rather than requesting SYSTEM_ALERT_WINDOW overlays, which trigger Android warnings and keyboard freezes on affected OEM ROMs.',
      },
    ],
  },
  {
    id: 'options-ui-architecture',
    category: 'architecture',
    audience: 'developer',
    title: 'OptionsUi page routing and layout architecture',
    summary: 'Understand options_ui.rs, options_ui/layout.rs, and options_ui/draw.rs in horizon-client-render.',
    sections: [
      {
        heading: 'Layout build vs draw pass',
        body: 'options_ui/layout.rs builds an OptionsLayout vector of positioned Widgets once per viewport size and revision counter (self.rev). Drawing, hit testing, and scrolling all consume the same cached layout rectangles so clicks always match rendered buttons.',
      },
      {
        heading: 'Dedicated list pages',
        body: 'Pages like KeyBinds, PadBinds, ControllerRadial, and ControllerRadialPick build custom row geometry directly inside layout.rs with top title (y = 4), search box (y = 17), centered bold underlined category headings, left-aligned white labels, right-aligned buttons, and footer actions.',
      },
      {
        heading: 'Row width discipline',
        body: 'Standard option pages use flush_buttons() so lone buttons span full width (310 px) and paired buttons split evenly into two 150 px buttons per row.',
      },
    ],
  },
  {
    id: 'controller-radial-architecture',
    category: 'architecture',
    audience: 'developer',
    title: 'Controller bindings and Radial Menu state flow',
    summary: 'Trace how PadSettings, controller_ui::rows(), and radial_editor::Screen feed the Key Binds layout.',
    sections: [
      {
        heading: 'Bindings data source',
        body: 'controller_ui::rows() returns binding groups for CPage::Bindings. layout.rs filters rows against settings_search, checks s.controller.conflicts(action) for yellow [ ... ] highlighting, and wires per-row Reset buttons to Act::PadResetBind(action) calling PadSettings::default_of(action).',
      },
      {
        heading: 'Radial editor screens',
        body: 'self.radial.screen.sheets(s) supplies pages, slots, and management actions (Rename, NewPage, Delete, Reset, Opener). Selecting a slot pushes Page::ControllerRadialPick using Act::RadialOpenPick(page, slot).',
      },
      {
        heading: 'Search focus synchronization',
        body: 'Whenever adding a new searchable page, register the Page variant in all four places: settings_search_active(), show(), click() hit-testing, draw.rs search rendering, and layout.rs search box positioning.',
      },
    ],
  },
  {
    id: 'wardrobe-and-skin-pipeline',
    category: 'architecture',
    audience: 'developer',
    title: 'Wardrobe screen layout and skin/cape state',
    summary: 'Understand how Wardrobe merges skin preview, model selection, Ely.by, and custom PNG imports.',
    sections: [
      {
        heading: 'Minimal 3-row layout',
        body: 'Wardrobe displays the 3D skin preview beside three compact paired rows: Auto-Rotate | Model (Default/Slim), Skin (Ely.by/Custom/Default) | Import Skin, and Capes (Account/Custom/Hidden) | Import Cape. Import Skin disables outside Custom mode; Import Cape disables outside Custom mode.',
      },
      {
        heading: 'Storage & filenames',
        body: 'Local imports save to minecraft/wardrobe/{PlayerName}_skin.png and {PlayerName}_cape.png. The Open Skin Folder action lives on the left of Done inside the Wardrobe footer.',
      },
    ],
  },
  {
    id: 'mods-screen-architecture',
    category: 'architecture',
    audience: 'developer',
    title: 'ModsScreen layout and Package::read error reporting',
    summary: 'Understand how ModsScreen renders entries and how crates/android/ populates installed mods.',
    sections: [
      {
        heading: 'Two-button footer layout',
        body: 'ModsScreen maintains a clean two-button footer: Open Mods Folder on the left of Done (each up to 150 px wide). Clicking Homepage, Issues, or Config acts on the currently selected row above the footer.',
      },
      {
        heading: 'Surfacing real load errors',
        body: 'In crates/android/src/game/modding/mods/mod.rs, start_mods() calls horizon_mod_package::Package::read(path). Failures now record format!("Cannot load mod: {e}") instead of masking all parse errors behind a single hardcoded "Made for another version" message.',
      },
    ],
  },

  // ===================== 6. BUILDING & PACKAGING (10) =====================
  {
    id: 'build-prerequisites',
    category: 'building',
    audience: 'developer',
    title: 'Setting up the Android build toolchain',
    summary: 'Install the pinned Rust toolchain, cargo-ndk, Android SDK/NDK, JDK 25, and Python 3.10+.',
    sections: [
      {
        heading: 'Required versions',
        body: 'RTLauncher CI builds with the pinned Rust toolchain installed via tools/ci/rustup_install.sh, cargo-ndk 3.5.4, Android SDK build-tools 35.0.0 and platform 36, Android NDK 28.2.13676358, JDK 25, and Python 3.10 or newer.',
      },
      {
        heading: 'Environment variables',
        body: 'Export ANDROID_HOME (or ANDROID_SDK_ROOT), ANDROID_NDK_HOME pointing at NDK 28.2.13676358, and JAVA_HOME pointing at JDK 25 before invoking build_apk.py so Gradle/aapt2/d8 and cargo-ndk resolve matching tools.',
      },
    ],
    code: {
      label: 'Clone and build arm64-v8a',
      content: 'git clone https://github.com/RTLauncher/android.git\ncd android\npython3 packaging/android/build_apk.py --abi arm64-v8a --profile fast',
    },
  },
  {
    id: 'build-apk-py-flags',
    category: 'building',
    audience: 'developer',
    title: 'Using packaging/android/build_apk.py',
    summary: 'Control target ABI, Cargo profile, signing, version constants, and APK output paths.',
    sections: [
      {
        heading: 'Supported ABIs',
        body: 'build_apk.py supports arm64-v8a, armeabi-v7a, x86_64, and x86. Each ABI compiles libhorizon_android.so using cargo-ndk, packages Java classes and resources from packaging/android/java/ and res/, aligns, and signs the APK.',
      },
      {
        heading: 'Fast vs dev profiles',
        body: 'Use --profile fast for release-grade optimization with faster link times than full LTO release profiles. Debug builds should only be used for local crash investigation because unoptimized Rust frames run significantly slower in Minecraft.',
      },
    ],
  },
  {
    id: 'version-scheme-and-code',
    category: 'building',
    audience: 'developer',
    title: 'Version numbering (v0.1xxx / v0.2xxx) and VERSION_CODE',
    summary: 'Keep build_apk.py versions, GitHub tags, and Android update checks synchronized.',
    sections: [
      {
        heading: 'Branch version lines',
        body: 'The v0.1xxx series tracks Minecraft: Java Edition 26.3 on main (starting at v0.1000, incrementing by +1 per release). The v0.2xxx series tracks the 26.4/26.4.1 upgrade branch (upgrade/26.4).',
      },
      {
        heading: 'Updater comparison rules',
        body: 'crates/android/src/starexx_releases.rs compares numeric segments after trimming a leading "v". Always bump both the version string and VERSION_CODE together in packaging/android/build_apk.py so Android permits in-place upgrades and the updater detects the new tag.',
      },
    ],
  },
  {
    id: 'four-abi-targets',
    category: 'building',
    audience: 'developer',
    title: '32-bit vs 64-bit Android target quirks',
    summary: 'Watch out for pointer-width assumptions and native crate compatibility on armeabi-v7a and x86.',
    sections: [
      {
        heading: 'Rust target triples',
        body: 'arm64-v8a maps to aarch64-linux-android, armeabi-v7a to armv7-linux-androideabi, x86_64 to x86_64-linux-android, and x86 to i686-linux-android.',
      },
      {
        heading: 'Common 32-bit build failures',
        body: 'Upstream dependencies occasionally assume 64-bit usize literals or native unwinding backends absent on 32-bit Android. Verify all four ABIs in .github/workflows/android.yml before promoting a release to latest.',
      },
    ],
  },
  {
    id: 'apk-signing-and-secrets',
    category: 'building',
    audience: 'developer',
    title: 'APK signing keys and GitHub Actions secrets',
    summary: 'Sign all four ABIs consistently without ever committing keystores or printing passwords.',
    sections: [
      {
        heading: 'Secret isolation',
        body: 'Release keystores live solely in protected GitHub Actions environment secrets. Never commit .jks/.keystore files, base64 key dumps, or passwords into the repository or logs.',
      },
      {
        heading: 'Why consistent signing matters',
        body: 'Android refuses to install an APK update over live.starexx if its signing certificate differs, and RTPATCH1 binary patches reconstruct the exact signed bytes of the published release APK.',
      },
    ],
  },
  {
    id: 'rtpatch1-binary-format',
    category: 'building',
    audience: 'developer',
    title: 'How the RTPATCH1 delta patch format works',
    summary: 'Understand the 104-byte header, zlib bsdiff streams, and SHA-256 verification chain.',
    sections: [
      {
        heading: 'Header layout',
        body: 'Each .rtpatch file begins with magic bytes "RTPATCH1" (8 bytes), target new_size (u64 LE), old APK SHA-256 (32 bytes), new APK SHA-256 (32 bytes), and compressed stream lengths ctrl_len, diff_len, extra_len (three u64 LE values), followed by three zlib-compressed streams.',
      },
      {
        heading: 'Strict verification in update_offer.rs',
        body: 'Before reconstructing, the client verifies the installed APK’s SHA-256 matches old_hash. After applying control/diff/extra records, it verifies the output matches both new_hash and the GitHub release asset digest. Any mismatch deletes the temp file and falls back automatically to the full APK.',
      },
    ],
  },
  {
    id: 'make-patch-py-workflow',
    category: 'building',
    audience: 'developer',
    title: 'Generating patches with packaging/android/make_patch.py',
    summary: 'Produce patches only from the immediately preceding release with a size ratio threshold.',
    sections: [
      {
        heading: 'Single-previous-version policy',
        body: 'Patches generate starting after v0.1006 solely from the latest prior stable release to the new release, keeping CI runtime and release asset counts manageable.',
      },
      {
        heading: 'Size ratio guard',
        body: 'If a compressed patch exceeds 90% (--max-ratio 0.90) of the full APK size for a given ABI, CI skips publishing that patch so users simply download the full APK directly without wasting patch-apply CPU time.',
      },
    ],
  },
  {
    id: 'android-manifest-and-res',
    category: 'building',
    audience: 'developer',
    title: 'Editing AndroidManifest.xml and res/ resources',
    summary: 'Manage permissions, adaptive icons, themes, and telemetry XML safely.',
    sections: [
      {
        heading: 'Resource organization',
        body: 'Adaptive icons live under packaging/android/res/mipmap-anydpi-v26/ with matching drawables. Themes live in res/values/themes.xml and res/values-v31/themes.xml; folder/telemetry strings live in folders.xml and telemetry.xml.',
      },
      {
        heading: 'Splash logo handling',
        body: 'Avoid relying on raw Mojang text or stray logo PNGs during early launch; RTLauncher displays the app SVG mark cleanly before engine initialization completes.',
      },
    ],
  },
  {
    id: 'mojang-asset-redistribution-rule',
    category: 'building',
    audience: 'developer',
    title: 'Strict rule: never commit or bundle Mojang assets',
    summary: 'Keep every repository, APK, website asset, and CI artifact free of proprietary Minecraft files.',
    sections: [
      {
        heading: 'Zero-asset packaging',
        body: 'Neither RTLauncher/android nor RTLauncher/website may redistribute Minecraft JARs, textures, sounds, language JSONs, or decompiled code. First-time asset preparation runs solely on the end user’s device after account verification.',
      },
      {
        heading: 'Checking PRs before merge',
        body: 'Before committing test fixtures, screenshots, or mod archives, verify they contain only original project assets or properly licensed open-source resources.',
      },
    ],
  },
  {
    id: 'cross-crate-sync-checks',
    category: 'building',
    audience: 'developer',
    title: 'Keeping Cargo.toml, lang.rs, and hud.rs in sync',
    summary: 'Checklist to prevent subtle build breaks after moving files or adding UI strings.',
    sections: [
      {
        heading: 'Generated or hardcoded path references',
        body: 'Moving files under crates/android/ can affect Cargo.toml features, crates/horizon-mod-api-gen/, crates/horizon-client-core/src/lang.rs, and crates/horizon-client-render/src/hud.rs. Search the workspace for the old path before committing refactors.',
      },
      {
        heading: 'Text vs String widget labels',
        body: 'Options and ModsScreen widget APIs take horizon_client_render::text::Text rather than raw String. Wrap literals with Text::literal(...) and localized keys with tr(...).',
      },
    ],
  },

  // ===================== 7. MODDING (10) =====================
  {
    id: 'mod-formats-comparison',
    category: 'modding',
    audience: 'developer',
    title: 'Comparing .hmod, WASM .hmod, and .hnmod packages',
    summary: 'Know exactly which mod formats RTLauncher Android loads directly versus which require compilation.',
    sections: [
      {
        heading: 'Pure content .hmod',
        body: 'Pure content mods contain horizon-mod.toml (api = "0.2", capabilities = ["registries"]), assets/, and data/ with zero executable code. RTLauncher loads these directly from minecraft/mods/.',
      },
      {
        heading: 'WASM code .hmod',
        body: 'Many registry entries tagged kind = "mod" ship a mod.wasm component and a [wasm] table in horizon-mod.toml. RTLauncher Android refuses executable mod.wasm inside .hmod files (crates/horizon-mod-package/src/manifest.rs:28).',
      },
      {
        heading: 'Native .hnmod',
        body: 'Native mods contain Rust mixin sources under mixins/ that patch the game source directly. They must be adapted and compiled into libhorizon_android.so using native_build.sh.',
      },
    ],
  },
  {
    id: 'horizon-mod-toml-schema',
    category: 'modding',
    audience: 'developer',
    title: 'Writing a valid horizon-mod.toml manifest',
    summary: 'Reference every required and optional field accepted by RTLauncher API 0.2.',
    sections: [
      {
        heading: 'Required fields',
        body: 'Every content mod must declare id ([a-z0-9_]{1,64}, non-reserved), name, version, api = "0.2", and capabilities = ["registries"]. Optional fields include description, authors, license, license_url, credits, homepage, issues, side ("both" or "client"), namespaces, dependencies, incompatible, discouraged, load_before, assets, and properties.',
      },
      {
        heading: 'Strict deserialization',
        body: 'Manifest uses #[serde(deny_unknown_fields)]. Unknown top-level keys fail parsing immediately. Optional [ported_from] provenance metadata emitted by 26.3 content ports is now stripped cleanly inside Manifest::parse before deserialization.',
      },
    ],
    code: {
      label: 'Minimal content horizon-mod.toml',
      content: 'id = "my_lamps"\nname = "My Lamps"\nversion = "1.0.0"\napi = "0.2"\nside = "both"\ncapabilities = ["registries"]',
    },
  },
  {
    id: 'ported-from-fix',
    category: 'modding',
    audience: 'developer',
    title: 'Handling [ported_from] metadata in Manifest::parse',
    summary: 'Why 26.3 content ports such as additional_lights failed previously and how the fix avoids breaking struct literals.',
    sections: [
      {
        heading: 'Root cause',
        body: 'Ported 26.3 content mods like additional_lights include a [ported_from] table recording upstream id, version, license, and url. Under #[serde(deny_unknown_fields)], serde rejected the entire manifest.',
      },
      {
        heading: 'ABI-safe fix',
        body: 'Instead of adding a public field to Manifest (which would break struct literal construction across workspace crates), Manifest::parse parses into a toml::Table, removes optional "ported_from", and converts into Manifest. All other strict field checks remain active.',
      },
    ],
  },
  {
    id: 'content-mod-namespaces',
    category: 'modding',
    audience: 'developer',
    title: 'Declaring namespaces and avoiding reserved names',
    summary: 'Structure assets/ and data/ paths correctly when porting multi-namespace mods.',
    sections: [
      {
        heading: 'Reserved namespaces',
        body: 'No mod may claim minecraft, c, or horizon inside its namespaces array (mods may still add tags inside those namespaces). Each declared namespace must be lowercase [a-z0-9_.-]{1,64} and unique across enabled mods.',
      },
      {
        heading: 'Avoiding duplicate entries',
        body: 'Do not list the mod’s own id inside namespaces; it is claimed automatically. Duplicating id or repeating a namespace fails validation.',
      },
    ],
  },
  {
    id: 'mod-assets-fetch-table',
    category: 'modding',
    audience: 'developer',
    title: 'Using [assets.fetch] for external Modrinth assets',
    summary: 'Let a content mod download copyrighted upstream assets on the user’s device verified by SHA-512.',
    sections: [
      {
        heading: 'Why [assets.fetch] exists',
        body: 'When porting an All Rights Reserved Java mod, redistributing its textures directly is disallowed. [assets.fetch] declares modrinth slug, version, file name, byte size (<= 256 MiB), 128-char lowercase hex SHA-512, and allowed assets/<namespace>/ folders to extract on-device.',
      },
      {
        heading: 'Security constraints',
        body: 'SHA-512 verification guarantees the downloaded archive matches the exact file referenced by the manifest, and take filters restrict extraction strictly to the mod’s own namespaces.',
      },
    ],
  },
  {
    id: 'native-mod-adapt-py',
    category: 'modding',
    audience: 'developer',
    title: 'How native_mod_adapt.py updates legacy mixins',
    summary: 'Understand how pre-split horizon_client paths are rewritten to the modular workspace layout.',
    sections: [
      {
        heading: 'Target path remapping',
        body: 'Older native mods referenced horizon_client directly. Because horizon_client now wraps split crates (horizon_client_lib, horizon_client_render, horizon_client_core, horizon_client_input), horizon-mixins cannot traverse glob re-exports. native_mod_adapt.py rewrites target manifests to point directly at real crate roots and renames compatible signatures.',
      },
      {
        heading: 'What remains for rustc',
        body: 'After manifest remapping and known argument shims, incompatible upstream API changes are intentionally surfaced by rustc during cargo-ndk compilation.',
      },
    ],
  },
  {
    id: 'native-build-sh-guide',
    category: 'modding',
    audience: 'developer',
    title: 'Compiling native mods with native_build.sh',
    summary: 'Run horizon-mixins cleanly against a git archive snapshot and emit build.json metadata.',
    sections: [
      {
        heading: 'Clean source isolation',
        body: 'packaging/android/native_build.sh exports HEAD with git archive, strips symlinks (which horizon-mixins refuses), stamps .horizon-revision and HORIZON_GAME_BUILD_ID, applies every bundle containing horizon-mixin.toml, and runs build_apk.py with a cached Cargo target directory.',
      },
      {
        heading: 'Outputs produced',
        body: 'The output directory receives the stripped libhorizon_android.so, the built APK, and build.json listing version, commit, mods, detected Android permissions (via native_mod_permissions.py), and the library SHA-256.',
      },
    ],
    code: {
      label: 'native_build.sh usage',
      content: 'ABI=arm64-v8a bash packaging/android/native_build.sh . out/native path/to/bundle',
    },
  },
  {
    id: 'rtlauncher-tools-crate',
    category: 'modding',
    audience: 'developer',
    title: 'Using RTLauncher/shared Rust CLI and WASM crate',
    summary: 'Inspect .hnmod archives, extract static content into .hmod, and build filtered 26.3 mod snapshots.',
    sections: [
      {
        heading: 'CLI subcommands',
        body: 'The rtlauncher-shared Rust binary provides convert (extracts assets/data/manifest into a DEFLATE-compressed .hmod and writes a JSON report of stripped native files), fetch-index (filters upstream index.json by game version and flags WASM mods), and fetch-hnmod (SHA-256-verifies and unpacks mixins/).',
      },
      {
        heading: 'WebAssembly exports',
        body: 'Compiled with --no-default-features --features wasm via wasm-pack, pkg/ exposes convertHnmodToHmod, sha256Hex, and filterIndexForGame for browser consumption with zero Python dependencies.',
      },
    ],
    code: {
      label: 'CLI examples',
      content: 'rtlauncher-shared convert my.hnmod --out my.hmod --report my.report.json\nrtlauncher-shared fetch-index --game 26.3 --out data/mods-26.3.json',
    },
  },
  {
    id: 'diagnosing-mod-parse-errors',
    category: 'modding',
    audience: 'developer',
    title: 'Diagnosing mod parse and Package::read failures',
    summary: 'Translate common TOML, schema, and ZIP errors reported by start_mods().',
    sections: [
      {
        heading: 'Common error causes',
        body: 'Typical failures include UTF-8 BOM or syntax errors on line 1 of horizon-mod.toml (like malformed TOML quotes), unknown fields under deny_unknown_fields, api != "0.2", missing capabilities = ["registries"], or bundled mod.wasm files inside content mods.',
      },
      {
        heading: 'Quick local validation',
        body: 'Unzip the .hmod locally and validate horizon-mod.toml with Python tomllib or rtlauncher-shared convert before placing it in minecraft/mods/. Always check logs/latest.log for the full Package::read error string.',
      },
    ],
  },
  {
    id: 'disabling-native-mods-safely',
    category: 'modding',
    audience: 'developer',
    title: 'How unsupported native mod rows behave in ModsScreen',
    summary: 'Keep in-app UI honest about native compilation limits on RTLauncher Android.',
    sections: [
      {
        heading: 'Current Android behavior',
        body: 'On RTLauncher Android, uncompiled native mods are shown disabled with the hover/tooltip note explaining that RTLauncher does not support compiling native mods on-device. The legacy Not Compiled banner and on-device Compile popup were intentionally removed.',
      },
    ],
  },

  // ===================== 8. ACCOUNTS & APIS (10) =====================
  {
    id: 'microsoft-oauth-chain',
    category: 'networking-accounts',
    audience: 'developer',
    title: 'Microsoft device-code OAuth and profile chain',
    summary: 'Trace Microsoft token exchange through Xbox Live, XSTS, Minecraft Services, and entitlements.',
    sections: [
      {
        heading: 'Step-by-step authentication chain',
        body: 'After the user authorizes the device code in the browser, the client exchanges the MSA token for an Xbox Live user token, then an XSTS token scoped to Minecraft Services, then a Minecraft access token. Finally it checks entitlements for game ownership and fetches the player UUID, username, active skin, and capes.',
      },
      {
        heading: 'Handling cancellation cleanly',
        body: 'Canceling mid-flow must abort polling cleanly and navigate back to account-type selection rather than stranding the user on an empty Accounts list screen.',
      },
    ],
  },
  {
    id: 'elyby-auth-integration',
    category: 'networking-accounts',
    audience: 'developer',
    title: 'Ely.by authentication and skin lookup',
    summary: 'How Ely.by sessions integrate alongside Microsoft and offline accounts.',
    sections: [
      {
        heading: 'Session validation',
        body: 'Ely.by profiles authenticate against Ely.by auth endpoints and stay selectable alongside Microsoft and offline entries in the Accounts menu.',
      },
      {
        heading: 'Skin resolution',
        body: 'When Ely.by Skins is enabled inside Wardrobe, players without a custom override resolve the skin associated with their name on Ely.by.',
      },
    ],
  },
  {
    id: 'offline-uuid-generation',
    category: 'networking-accounts',
    audience: 'developer',
    title: 'Offline profile names and UUID derivation',
    summary: 'Generate deterministic Minecraft offline-mode UUIDs compatible with vanilla servers.',
    sections: [
      {
        heading: 'Standard derivation',
        body: 'Vanilla offline-mode UUIDs derive deterministically from the UTF-8 string "OfflinePlayer:<username>" using UUIDv3 (MD5 hash with version and variant bits set). Matching vanilla ensures player inventories and permissions stay consistent between PC and Android on offline servers.',
      },
    ],
  },
  {
    id: 'updater-api-starexx-releases',
    category: 'networking-accounts',
    audience: 'developer',
    title: 'In-app updater API in starexx_releases.rs',
    summary: 'Understand repository queries, ABI filtering, patch pairing, and SHA-256 checks.',
    sections: [
      {
        heading: 'Asset naming contract',
        body: 'The updater checks RTLauncher/android’s latest GitHub release and searches assets for rtlauncher-v<version>_<abi>.apk. It simultaneously looks for rtlauncher-patch-v<current>-to-v<version>_<abi>.rtpatch matching the exact installed version and process ABI.',
      },
      {
        heading: 'Safety checks',
        body: 'Downloads enforce HTTPS-only URLs, safe filename character allowlists, streaming SHA-256 verification against GitHub’s asset digest, and atomic rename from .part to final filename.',
      },
    ],
  },
  {
    id: 'patch-notes-markdown-stripper',
    category: 'networking-accounts',
    audience: 'developer',
    title: 'How strip_markdown_notes() formats Patch Notes',
    summary: 'Convert GitHub release markdown cleanly into readable plain text for Md2Dialog.',
    sections: [
      {
        heading: 'Trimming rules',
        body: 'strip_markdown_notes() in update_offer.rs stops reading at horizontal rules (---, ***, ___) or the "Not an official Minecraft product" footer, omits the "Changes" heading, strips leading list bullets and heading hashes, and removes ** bold and backtick markers.',
      },
      {
        heading: 'Empty fallback',
        body: 'If no lines remain after trimming, the dialog displays "No patch notes available." rather than an empty alert body.',
      },
    ],
  },
  {
    id: 'cloudflare-worker-proxy-design',
    category: 'networking-accounts',
    audience: 'developer',
    title: 'Cloudflare Worker proxy architecture (cdn.starexx.live)',
    summary: 'Run edge-cached API endpoints and CORS-enabled mod downloads without touching GitHub Pages DNS.',
    sections: [
      {
        heading: 'Route responsibilities',
        body: 'The Worker serves /health (liveness JSON), /index (cached Horizon mod registry index with 600s edge cache), /releases (cached RTLauncher/android releases with 300s edge cache), and /download?url=... (redirect-following HTTPS proxy restricted by a strict host allowlist).',
      },
      {
        heading: 'Host and origin safety',
        body: 'Allowlist only trusted upstream hosts (github.com, api.github.com, raw.githubusercontent.com, release-assets.githubusercontent.com, objects.githubusercontent.com, horizon-rust.github.io) and restrict CORS Allow-Origin strictly to starexx.live and local dev ports.',
      },
    ],
  },
  {
    id: 'github-token-lifetime-and-secrets',
    category: 'networking-accounts',
    audience: 'developer',
    title: 'GitHub PAT limits and org token policy rules',
    summary: 'Avoid 403 errors from organization fine-grained token lifetime limits.',
    sections: [
      {
        heading: 'RTLauncher organization policy',
        body: 'GitHub organizations enforce a maximum lifetime (<= 366 days) for fine-grained Personal Access Tokens. Tokens with longer expiration return HTTP 403 with a policy error message even when scopes are valid.',
      },
      {
        heading: 'Secret hygiene',
        body: 'Store tokens exclusively inside Cloudflare Worker encrypted Secrets (GITHUB_TOKEN) or GitHub Actions Secrets. Rotate immediately if a token is ever pasted into chat, logs, or commits.',
      },
    ],
  },
  {
    id: 'horizon-mods-index-schema',
    category: 'networking-accounts',
    audience: 'developer',
    title: 'Parsing the Horizon mod registry index schema',
    summary: 'Navigate projects, versions, revoked entries, game tags, and WASM flags cleanly.',
    sections: [
      {
        heading: 'Top-level structure',
        body: 'index.json contains schema, generated timestamp, revoked array (strings or objects with id), and projects array. Each project holds id, kind (mod, native-mod, shader, shaderpack, resourcepack, datapack, modpack), metadata fields, downloads, and versions.',
      },
      {
        heading: 'Compact snapshot optimization',
        body: 'Omitting historical versions, full markdown descriptions, and changelogs reduces the 26.3 snapshot from 5.1 MB down to ~485 KB for rapid mobile loading.',
      },
    ],
  },
  {
    id: 'sha256-and-sha512-verification',
    category: 'networking-accounts',
    audience: 'developer',
    title: 'Verifying downloaded APKs, patches, and mod files',
    summary: 'Use streaming hashes consistently across Rust, WASM, and CI scripts.',
    sections: [
      {
        heading: 'Integrity chain',
        body: 'Release APKs and RTPATCH1 patches validate SHA-256 digests published in GitHub’s release JSON. Mod registry entries include SHA-256 hashes checked by rtlauncher-shared fetch-hnmod, while [assets.fetch] enforces 128-hex-digit SHA-512 checks against Modrinth.',
      },
    ],
  },
  {
    id: 'cors-and-direct-download-handling',
    category: 'networking-accounts',
    audience: 'developer',
    title: 'Handling CORS for browser mod downloads',
    summary: 'Why GitHub release assets block browser fetch() and how proxy downloads solve it.',
    sections: [
      {
        heading: 'GitHub release CORS behavior',
        body: 'GitHub redirects release asset downloads to release-assets.githubusercontent.com without Access-Control-Allow-Origin headers, preventing JavaScript fetch() from reading bytes or computing client-side hashes directly.',
      },
      {
        heading: 'Two solutions',
        body: 'Direct <a download data-skip-confirm="true"> triggers native browser downloads via Content-Disposition: attachment without opening a redirect confirmation dialog. Routing through cdn.starexx.live/download?url=... adds CORS headers and enables full Blob progress and SHA-256 checking in-browser.',
      },
    ],
  },

  // ===================== 9. DIAGNOSTICS & RECOVERY (10) =====================
  {
    id: 'telemetry-activity-overview',
    category: 'diagnostics',
    audience: 'developer',
    title: 'Using TelemetryActivity and diagnostics actions',
    summary: 'Export ZIP diagnostics, record traces, toggle GPU profiling, and manage renderer overrides.',
    sections: [
      {
        heading: 'Standard diagnostics set',
        body: 'The Telemetry options page retains the four core diagnostics buttons (Export, Open, Record, GPU) alongside performance lab actions when available. Temporary debug/test buttons were removed to keep release builds clean.',
      },
      {
        heading: 'Privacy model',
        body: 'Diagnostic ZIP exports stay strictly on-device under diagnostic/ until you choose to attach or share them manually in a bug report.',
      },
    ],
  },
  {
    id: 'reading-latest-log',
    category: 'diagnostics',
    audience: 'developer',
    title: 'Locating and reading logs/latest.log',
    summary: 'Find startup messages, mod parse failures, shader translation logs, and renderer panics.',
    sections: [
      {
        heading: 'Path resolution',
        body: 'Logs reside under logging::logs_dir(&logging::game_home()).join("latest.log"). Check timestamps near the bottom of the file to distinguish startup initialization from runtime world events.',
      },
      {
        heading: 'High-signal grep terms',
        body: 'Search for "can\'t be read", "ERROR", "WARN", "panicked", "wgpu", "Vulkan", and "RTPATCH1" to pinpoint root causes quickly.',
      },
    ],
  },
  {
    id: 'vulkan-wgpu-errors',
    category: 'diagnostics',
    audience: 'developer',
    title: 'Troubleshooting Vulkan and wgpu initialization errors',
    summary: 'Distinguish missing Vulkan extensions, broken OEM drivers, and swapchain failures.',
    sections: [
      {
        heading: 'Device capability checks',
        body: 'Verify the Android GPU supports Vulkan 1.1+ features expected by wgpu. Adreno 5xx/6xx/7xx devices occasionally ship buggy stock drivers that respond well to tested Turnip builds or conservative shader settings.',
      },
      {
        heading: 'Fallback testing',
        body: 'On non-arm64 ABIs, test switching from Auto to OpenGL ES inside Telemetry to confirm whether a crash is Vulkan-specific.',
      },
    ],
  },
  {
    id: 'gpu-driver-recovery',
    category: 'diagnostics',
    audience: 'developer',
    title: 'Recovering from a broken custom GPU driver',
    summary: 'Reset libadrenotools overrides when the client cannot reach the title screen.',
    sections: [
      {
        heading: 'Recovery path',
        body: 'StartupRecovery and Telemetry expose a reset action to clear custom driver selection back to the system Vulkan driver without clearing worlds, accounts, or control presets.',
      },
    ],
  },
  {
    id: 'world-lock-error-recovery',
    category: 'diagnostics',
    audience: 'developer',
    title: 'Fixing "world already opened in another instance" errors',
    summary: 'Avoid directory collisions and clear stale session locks safely.',
    sections: [
      {
        heading: 'Why it happens',
        body: 'Minecraft saves place a session.lock file inside each world directory. If an older build or crashed instance kept a handle open, or two copies of RTLauncher pointed at the same shared folder, opening the world fails to protect against corruption.',
      },
      {
        heading: 'Safe recovery',
        body: 'Force-stop any running RTLauncher processes in Android App Info, confirm only one RTLauncher package is installed, and reopen the world. Back up the world folder first before manually deleting a stale session.lock.',
      },
    ],
  },
  {
    id: 'keyboard-freeze-debugging',
    category: 'diagnostics',
    audience: 'developer',
    title: 'Debugging soft-keyboard freezes and overlay prompts',
    summary: 'Prevent Android "displaying over other apps" warnings and unresponsive IME input.',
    sections: [
      {
        heading: 'Root causes on OEM Android skins',
        body: 'Devices running aggressive overlay protection block input inside text fields if a window uses overlay flags or clashes with IME focus transitions. Keeping dialogs Activity-scoped and avoiding floating window flags resolves the warning and prevents input freezes.',
      },
    ],
  },
  {
    id: 'inventory-flicker-checks',
    category: 'diagnostics',
    audience: 'developer',
    title: 'Investigating UI flicker and frame pacing issues',
    summary: 'Trace unnecessary relayouts, redraws, and swapchain present mode choices.',
    sections: [
      {
        heading: 'Checking frame cadence',
        body: 'Enable Performance Overlay (compact mode) in Video Settings > Advanced and watch whether flicker aligns with frame drops or swapchain reconfiguration. In OptionsUi, avoid calling self.relayout() on non-structural hover events.',
      },
    ],
  },
  {
    id: 'corrupted-texture-checks',
    category: 'diagnostics',
    audience: 'developer',
    title: 'Fixing corrupted textures after version upgrades',
    summary: 'Differentiate stale cache directories from shader or resource pack mismatches.',
    sections: [
      {
        heading: 'First triage steps',
        body: 'When upgrading across major game versions (for example 26.3 to 26.4), ensure the new build does not read cached asset atlases written by the older version. Temporarily disable resource packs and shader packs to isolate whether corruption originates in base assets or an addon.',
      },
    ],
  },
  {
    id: 'android-anr-and-tombstones',
    category: 'diagnostics',
    audience: 'developer',
    title: 'Analyzing Android ANRs and native crash tombstones',
    summary: 'Collect clean logcat stacks and symbolize libhorizon_android.so failures.',
    sections: [
      {
        heading: 'Capturing focused logs',
        body: 'Filter adb logcat by the live.starexx PID or tags such as Horizon, wgpu, AndroidRuntime, and DEBUG. Always note the exact RTLauncher version tag, ABI, Android version, and SoC model when opening an issue.',
      },
    ],
    code: {
      label: 'Capture crash logs via adb',
      content: 'adb logcat -d -s DEBUG AndroidRuntime Horizon RustStdoutStderr > crash.txt',
    },
  },
  {
    id: 'reporting-actionable-bugs',
    category: 'diagnostics',
    audience: 'developer',
    title: 'Writing reproducible bug reports on GitHub',
    summary: 'Include the minimal diagnostics maintainers need to fix issues on the first pass.',
    sections: [
      {
        heading: 'What to include',
        body: 'Specify exact release version (e.g. v0.1006), APK ABI (e.g. arm64-v8a), Android OS version, device model/GPU, renderer setting (Vulkan or GLES), reproduction steps, and the exported diagnostic ZIP or relevant latest.log lines.',
      },
    ],
  },

  // ===================== 10. CONTRIBUTING & CI (10) =====================
  {
    id: 'branch-strategy',
    category: 'contributing-ci',
    audience: 'developer',
    title: 'Branch layout: main (26.3) vs upgrade/26.4',
    summary: 'Keep 26.3 releases and 26.4/26.4.1 upgrade work cleanly separated.',
    sections: [
      {
        heading: 'Release series mapping',
        body: 'main holds Minecraft: Java Edition 26.3 and produces v0.1xxx releases. upgrade/26.4 holds the ongoing 26.4/26.4.1 port (v0.2xxx series). Never push unfinished 26.4 experiments directly to main.',
      },
    ],
  },
  {
    id: 'commit-message-format',
    category: 'contributing-ci',
    audience: 'developer',
    title: 'Conventional commit format and plain-text bodies',
    summary: 'Keep repository history searchable and clean without markdown noise or co-author trailers.',
    sections: [
      {
        heading: 'Required format',
        body: 'Use <type>(<scope>): <description> in lowercase (for example fix(mods): accept ported_from metadata or refactor(ui): match controller screens to key binds layout). For releases, use release(<version>): <short summary>. Write extended commit bodies in plain text without markdown syntax.',
      },
    ],
  },
  {
    id: 'manual-only-ci-policy',
    category: 'contributing-ci',
    audience: 'developer',
    title: 'Manual-only GitHub Actions workflow policy',
    summary: 'Why android.yml, tools workflows, and website deploy.yml use workflow_dispatch only.',
    sections: [
      {
        heading: 'Controlling runner minutes',
        body: 'Compiling four Rust Android ABIs consumes substantial GitHub Actions time. Keeping builds, WASM rebuilds, and website deployments on manual workflow_dispatch lets maintainers batch commits cleanly and publish only when ready.',
      },
    ],
  },
  {
    id: 'android-yml-dispatch',
    category: 'contributing-ci',
    audience: 'developer',
    title: 'Triggering builds in .github/workflows/android.yml',
    summary: 'Build debug, preview, or signed 4-ABI releases and optional RTPATCH1 assets.',
    sections: [
      {
        heading: 'Build and release flow',
        body: 'The workflow compiles each ABI job in parallel, signs release artifacts using protected environment secrets when publishing is enabled, attaches packaging/android/release-notes.md, and attempts delta patch generation against the single previous stable release.',
      },
    ],
  },
  {
    id: 'release-notes-scheme',
    category: 'contributing-ci',
    audience: 'developer',
    title: 'Formatting packaging/android/release-notes.md',
    summary: 'Follow the exact heading and disclaimer structure expected by both GitHub and the in-app Patch Notes dialog.',
    sections: [
      {
        heading: 'Exact template',
        body: 'Begin with "### Changes", list concise bullet points summarizing user-visible changes, separate with "---", and end with "Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft." strip_markdown_notes() depends on this structure.',
      },
    ],
  },
  {
    id: 'tools-repo-workflow',
    category: 'contributing-ci',
    audience: 'developer',
    title: 'Maintaining RTLauncher/shared and its WASM bundle',
    summary: 'Run Rust unit tests, rebuild pkg/, and keep the website submodule synced.',
    sections: [
      {
        heading: 'Manual workflow sequence',
        body: 'After editing src-rs/lib.rs, src-rs/main.rs, or src/mods-browser.ts in RTLauncher/shared, dispatch build.yml to run cargo test --lib, verify the native CLI release build, rebuild pkg/ via wasm-pack, run tsc --noEmit and JS tests, and commit updated pkg/ back to main.',
      },
    ],
  },
  {
    id: 'website-architecture-vite-ssr',
    category: 'contributing-ci',
    audience: 'developer',
    title: 'RTLauncher/website Vite + React + SSR prerender setup',
    summary: 'Understand self-hosted fonts, CSS inlining, hash route guards, and npm ci builds.',
    sections: [
      {
        heading: 'Build pipeline',
        body: 'npm run build syncs gallery filenames (scripts/sync-gallery.mjs), runs Vite client build, builds dist-ssr/entry-server.js, and runs scripts/prerender.mjs to inline CSS, preload Roboto 400 woff2, and prerender Home cleanly.',
      },
      {
        heading: 'Hash route guard',
        body: 'prerender.mjs inserts a tiny inline script clearing #root on non-home hashes so visitors opening #docs, #guides, #releases, or #gallery never see a flash of Home content.',
      },
    ],
  },
  {
    id: 'managing-website-gallery',
    category: 'contributing-ci',
    audience: 'developer',
    title: 'Adding screenshots to the website Gallery',
    summary: 'Drop properly named images into public/images/gallary/ with no caption files needed.',
    sections: [
      {
        heading: 'Filename-driven captions',
        body: 'Upload screenshots directly into public/images/gallary/ using clear descriptive filenames (underscores become spaces in display titles and SEO alt text). Running scripts/sync-gallery.mjs updates the bundled gallery index automatically during deploy.',
      },
    ],
  },
  {
    id: 'keeping-strings-clean',
    category: 'contributing-ci',
    audience: 'developer',
    title: 'Keeping strings.json accurate and uncluttered',
    summary: 'Write direct technical copy without marketing hype or redundant upstream branding.',
    sections: [
      {
        heading: 'Editorial standard',
        body: 'State what RTLauncher actually does, keep exact version/RAM/storage specs consistent across index.html, strings.json, and App.tsx, and avoid turning routine maintenance commits into headline features.',
      },
    ],
  },
  {
    id: 'custom-domain-github-pages',
    category: 'contributing-ci',
    audience: 'developer',
    title: 'Custom domain DNS for GitHub Pages (starexx.live)',
    summary: 'Configure apex A records, www CNAME, and HTTPS enforcement cleanly alongside Cloudflare Workers.',
    sections: [
      {
        heading: 'Keeping apex and Worker separate',
        body: 'Point starexx.live to GitHub Pages with standard GitHub Pages A/CNAME records (CNAME file in repo), and attach Cloudflare Worker routes to a separate subdomain (cdn.starexx.live) so Pages TLS issuance and renewals never collide with Worker traffic.',
      },
    ],
  },
];
