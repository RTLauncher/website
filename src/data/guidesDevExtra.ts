import type {GuideEntry} from './guidesTypes.ts';

export const DEV_GUIDES_EXTRA: readonly GuideEntry[] = [
  // ===================== ARCHITECTURE & ANDROID HOST (+12) =====================
  {
    id: 'java-main-and-launcher-activity',
    category: 'architecture',
    audience: 'developer',
    title: 'MainActivity and LauncherActivity startup handoff',
    summary: 'Trace how Android launches RTLauncher, checks permissions, and hands control to GameActivity.',
    sections: [
      {
        heading: 'Entry responsibilities',
        body: 'LauncherActivity.java and MainActivity.java live under packaging/android/java/live/starexx/. They handle Android intent filters (opening shared .zip/.hmod/shader files), check storage permissions, initialize display preferences via DisplayPreferences.java, and route cleanly into GameActivity or StartupRecovery when a prior startup crashed.',
      },
      {
        heading: 'Avoiding duplicated initialization',
        body: 'Keep heavy asset checks and network calls off MainActivity.onCreate() so cold startup stays fast and avoids ANR dialogs on 3 GB RAM devices. Delegate long-running background work to WorkService.java or Rust worker threads.',
      },
    ],
  },
  {
    id: 'java-game-folder-provider',
    category: 'architecture',
    audience: 'developer',
    title: 'GameFolder and GameFolderProvider storage bridge',
    summary: 'Expose RTLauncher’s active game directory safely through Android DocumentsProvider.',
    sections: [
      {
        heading: 'Why GameFolderProvider exists',
        body: 'On Android 11+, file managers cannot always browse app-private directories directly. GameFolder.java resolves whether shared storage or private fallback is active, and GameFolderProvider.java exposes that root cleanly to Android’s Storage Access Framework (SAF) picker so buttons like Open Mods Folder and Open Skin Folder always land in the live folder.',
      },
      {
        heading: 'Consistency with Rust logging::game_home()',
        body: 'Any change to folder naming or root selection in GameFolder.java must match horizon_client::logging::game_home() and private_home() in Rust; otherwise saves or mods written from SAF appear invisible to the engine.',
      },
    ],
  },
  {
    id: 'java-update-provider',
    category: 'architecture',
    audience: 'developer',
    title: 'UpdateProvider and secure in-app APK installation',
    summary: 'Serve downloaded or RTPATCH1-reconstructed APKs to Android’s package installer via content:// URIs.',
    sections: [
      {
        heading: 'Scoped file exposure',
        body: 'Android blocks raw file:// URIs across process boundaries since API 24. UpdateProvider.java serves only verified files inside files/updates/ as content:// URIs with temporary read grants when crate::android::install_update() triggers ACTION_VIEW / installer intents.',
      },
      {
        heading: 'Cleanup discipline',
        body: 'At startup, update_offer.rs removes stale files inside private_home()/updates/ so partial downloads or previously installed ~90 MB APKs never linger and waste user storage.',
      },
    ],
  },
  {
    id: 'java-control-editor-activity',
    category: 'architecture',
    audience: 'developer',
    title: 'ControlEditorActivity canvas, sidebar, and color format',
    summary: 'Maintain the native dark #111 sidebar, drag physics, 0x colors, and unsaved-changes guard.',
    sections: [
      {
        heading: 'Decoupled native rendering',
        body: 'ControlEditorActivity.java renders editable widgets directly with Android Canvas using system sans-serif fonts and the #111 sidebar color matching the launcher’s dark Material 2 red accent. Dragging works simultaneously while a widget’s settings sidebar is open.',
      },
      {
        heading: 'Color parsing compatibility',
        body: 'Color editors format and write 0xAARRGGBB hex strings instead of #AARRGGBB while continuing to parse legacy #-prefixed JSON files (including existing presets fetched from controls/default.json).',
      },
      {
        heading: 'Save dialog naming',
        body: 'Display raw preset names (without a leading "./" prefix) in save/load prompts and confirm unsaved modifications via Md2Dialog before finishing the Activity.',
      },
    ],
  },
  {
    id: 'java-legacy-import',
    category: 'architecture',
    audience: 'developer',
    title: 'LegacyImport migration helper',
    summary: 'Understand how older app directories migrate safely without breaking active worlds.',
    sections: [
      {
        heading: 'Single-run safety',
        body: 'LegacyImport.java handles copying files from legacy storage paths into the current folder layout. Never run destructive deletes on source folders automatically, and guard against copying an already-open world directory that carries an active session.lock.',
      },
    ],
  },
  {
    id: 'java-startup-recovery',
    category: 'architecture',
    audience: 'developer',
    title: 'StartupRecovery crash loop detection',
    summary: 'Catch repeated early native crashes before trapping users in an unrecoverable boot loop.',
    sections: [
      {
        heading: 'Marker lifecycle',
        body: 'Before initializing Vulkan and loading native game systems, StartupRecovery.java records a boot marker. If the app crashes repeatedly before clearing the marker on a healthy frame, StartupRecovery intercepts the next launch and lets the user export diagnostics, reset a custom GPU driver, or switch graphics mode.',
      },
    ],
  },
  {
    id: 'java-text-mirror',
    category: 'architecture',
    audience: 'developer',
    title: 'TextMirror and Android IME soft-keyboard sync',
    summary: 'Keep Rust text inputs synchronized with Android InputMethodManager without overlay traps.',
    sections: [
      {
        heading: 'Avoiding IME freezes',
        body: 'TextMirror.java mirrors active text field content, cursor position, and selection range between Android’s native EditText/InputConnection and Rust UI widgets (search boxes, chat, server addresses). Keep focus anchored directly to GameActivity’s decor view rather than overlay windows so OEM ROMs do not display "displaying over other apps" dialogs or freeze input.',
      },
    ],
  },
  {
    id: 'java-work-service',
    category: 'architecture',
    audience: 'developer',
    title: 'WorkService background execution notes',
    summary: 'Keep long downloads and asset preparation resilient on Android 8+ background limits.',
    sections: [
      {
        heading: 'Process lifetime',
        body: 'WorkService.java coordinates foreground/service lifecycle expectations when preparing assets or executing extended operations so Android’s Doze and background killer are less likely to interrupt transfers mid-write.',
      },
    ],
  },
  {
    id: 'java-display-preferences',
    category: 'architecture',
    audience: 'developer',
    title: 'DisplayPreferences cutout and refresh-rate setup',
    summary: 'Persist renderer choices, display cutouts, and preferred refresh behavior on Android.',
    sections: [
      {
        heading: 'Safe area and Vulkan API selection',
        body: 'DisplayPreferences.java stores Android-side preferences read before libhorizon_android.so creates the swapchain, including renderer API override (Auto / Vulkan / OpenGL ES on non-arm64 ABIs) and monochrome logo preference synchronized with options.txt.',
      },
    ],
  },
  {
    id: 'java-native-mods-class',
    category: 'architecture',
    audience: 'developer',
    title: 'NativeMods Java helper and ABI matching',
    summary: 'Track installed native library metadata and verify ABI alignment before dlopen.',
    sections: [
      {
        heading: 'Safety before dynamic loading',
        body: 'NativeMods.java and crates/android/src/starexx_releases.rs ensure any native build metadata specifies the exact process ABI (legacy metadata without an abi field defaults to arm64-v8a). Never attempt to load an unmatched ABI .so.',
      },
    ],
  },
  {
    id: 'horizon-core-and-client-crates',
    category: 'architecture',
    audience: 'developer',
    title: 'horizon-client-core, horizon-client-render, and horizon-client-input split',
    summary: 'Know where to place new gameplay, UI, and input code cleanly.',
    sections: [
      {
        heading: 'Placement guide',
        body: 'Put pure game rules, language keys, settings serialization, and version constants inside horizon-client-core or horizon-core. Put options menus, HUD widgets, wgpu shaders, and screens inside horizon-client-render. Put keyboard, touch, keypad, and gamepad mappings inside horizon-client-input. Avoid pushing cross-platform logic directly into crates/android/.',
      },
    ],
  },
  {
    id: 'horizon-items-command-protocol',
    category: 'architecture',
    audience: 'developer',
    title: 'horizon-items, horizon-command, and horizon-protocol overview',
    summary: 'Navigate item definitions, command parsing, and Java 26.3 network codecs.',
    sections: [
      {
        heading: 'Focused protocol & data crates',
        body: 'horizon-items defines item metadata and component rules; horizon-command parses vanilla command trees and completions; horizon-protocol implements Java Edition 26.3 packet encoding/decoding used by both multiplayer clients and local servers.',
      },
    ],
  },

  // ===================== BUILDING & PACKAGING (+8) =====================
  {
    id: 'build-apk-dev-and-preview-variants',
    category: 'building',
    audience: 'developer',
    title: 'build_apk.py variant flags: --dev, --preview, --zip, and --library-only',
    summary: 'Install parallel test builds beside live.starexx or inspect raw stripped libraries.',
    sections: [
      {
        heading: 'Parallel package installation',
        body: 'Pass --dev to append the dev suffix to APPLICATION_ID so a development build installs side-by-side next to the signed release APK. Pass --preview for CI preview builds, --library-only to stop at the stripped libhorizon_android.so, --zip to wrap the APK for chat apps, --keep-symbols for simpleperf profiling, and --no-build to repackage Java/resources without recompiling Rust.',
      },
    ],
    code: {
      label: 'Useful build_apk.py combinations',
      content: 'python3 packaging/android/build_apk.py --abi arm64-v8a --dev --install\npython3 packaging/android/build_apk.py --abi arm64-v8a --keep-symbols --library-only\npython3 packaging/android/build_apk.py --abi arm64-v8a --no-build --zip',
    },
  },
  {
    id: 'build-profile-quick-vs-fast-vs-release',
    category: 'building',
    audience: 'developer',
    title: 'Comparing quick, fast, and release Cargo profiles',
    summary: 'Pick the right optimization tradeoff between iteration speed and runtime FPS.',
    sections: [
      {
        heading: 'When to use each profile',
        body: 'build_apk.py defaults to --profile quick for fast local compile-edit-test loops. CI releases and performance benchmarks use --profile fast for strong LLVM optimization with manageable link memory, while full release adds maximum LTO at higher CI RAM and compile-time cost.',
      },
    ],
  },
  {
    id: 'android-yml-all-inputs',
    category: 'building',
    audience: 'developer',
    title: 'Complete reference for .github/workflows/android.yml inputs',
    summary: 'Use publish_release, mark_prerelease, publish_preview, arm64_only, keep_symbols, and release_key accurately.',
    sections: [
      {
        heading: 'Input combinations',
        body: 'Set publish_release=true to sign all 4 ABIs and publish a GitHub Release; combine with mark_prerelease=true to publish a release-signed pre-release without overwriting latest. Use arm64_only=true for fast compile checks, release_key=true for a 1-day artifact signed to install over latest without publishing, keep_symbols=true for profiling, native_mods="<ids>" to test native bundles, and wasm_probe=true to attach packaging/android/wasm-probe.',
      },
    ],
    code: {
      label: 'Example arm64 compile check',
      content: 'gh workflow run android.yml -R RTLauncher/android --ref main -f arm64_only=true',
    },
  },
  {
    id: 'horizon-prepare-crate',
    category: 'building',
    audience: 'developer',
    title: 'How horizon-prepare unpacks official 26.3 assets',
    summary: 'Understand the one-time setup pipeline executed by the temporary Java 25 runtime.',
    sections: [
      {
        heading: 'Asset extraction without bundling',
        body: 'crates/horizon-prepare orchestrates downloading official Minecraft client assets and running the temporary Java 25 tool once to produce pre-indexed textures, sounds, data files, and registries inside the user’s storage folder. Never commit outputs of horizon-prepare to git.',
      },
    ],
  },
  {
    id: 'controls-default-json-fetch',
    category: 'building',
    audience: 'developer',
    title: 'Maintaining controls/default.json in the repository',
    summary: 'Why default.json is no longer bundled in Android packaging and how launchers fetch it.',
    sections: [
      {
        heading: 'Dynamic preset discovery',
        body: 'Packaging omits bundled default.json so layout fixes can ship immediately via the repository controls/ folder. Fetch logic scans JSON files in controls/, prioritizes default.json as the default active layout, and exposes any additional JSON presets added there.',
      },
    ],
  },
  {
    id: 'horizon-mod-api-gen-sync',
    category: 'building',
    audience: 'developer',
    title: 'Keeping horizon-mod-api-gen synchronized with crate splits',
    summary: 'Fix codegen breakage when public hooks or client structs move between crates.',
    sections: [
      {
        heading: 'Checking generated surface',
        body: 'crates/horizon-mod-api-gen and crates/horizon-mod-api inspect Rust modules and generate bindings/surfaces for mod tooling. After renaming or relocating public modules under crates/android/src/ or crates/horizon-client-render/src/, run workspace checks to verify generated definitions stay valid.',
      },
    ],
  },
  {
    id: 'desktop-cargo-checks-for-ui',
    category: 'building',
    audience: 'developer',
    title: 'Running targeted Rust UI checks without rebuilding Android',
    summary: 'Catch type errors in options_ui.rs, layout.rs, and mods_screen.rs quickly.',
    sections: [
      {
        heading: 'Fast feedback loop',
        body: 'Before triggering a 4-ABI Android CI build, double-check changed signatures (Text vs String, Cell interior mutability for &self callbacks, matching *action derefs inside Act match arms, and exhaustive Page matches across layout.rs, draw.rs, settings_search_active(), show(), and click()).',
      },
    ],
  },
  {
    id: 'sparse-checkout-workflow',
    category: 'building',
    audience: 'developer',
    title: 'Working efficiently with sparse checkouts on Termux / low-disk hosts',
    summary: 'Edit RTLauncher/android crates quickly on Android devices without downloading gigabytes of history.',
    sections: [
      {
        heading: 'Minimal checkout paths',
        body: 'Use git clone --depth 1 --filter=blob:none --sparse and check out only the needed directories (crates/android/src/, crates/horizon-client-render/src/, crates/horizon-mod-package/src/, packaging/android/, AGENTS/, .github/workflows/android.yml). Offload heavy 4-ABI Rust compilation to GitHub Actions.',
      },
    ],
  },

  // ===================== MODDING & CRATES (+8) =====================
  {
    id: 'horizon-mod-package-internals',
    category: 'modding',
    audience: 'developer',
    title: 'Inside crates/horizon-mod-package/src/manifest.rs',
    summary: 'Understand validation order for capabilities, namespaces, rules, [properties], and [assets.fetch].',
    sections: [
      {
        heading: 'Key validation stages',
        body: 'Manifest::parse strips optional [ported_from], deserializes under #[serde(deny_unknown_fields)], rejects top-level side = "server", validates [inject] and internals, enforces non-reserved [a-z0-9_]{1,64} mod IDs, checks api == "0.2", limits [properties] to MAX_PROPERTIES (64 keys / 8 KiB), requires capabilities = ["registries"] for content mods, and validates [assets.fetch] SHA-512 rules.',
      },
    ],
  },
  {
    id: 'horizon-mod-surface-and-points',
    category: 'modding',
    audience: 'developer',
    title: 'horizon-mod-surface, horizon-mod-points, and point emission',
    summary: 'How hook points and compatibility fingerprints are verified across game revisions.',
    sections: [
      {
        heading: 'Surface compatibility checks',
        body: 'crates/horizon-mod-surface records a build’s exposed API surface (surface.json) and a mod’s uses table. crates/horizon-mod-points, horizon-mod-point-emit, and horizon-mod-point-shape define build-pinned hook slots validated prior to compiling native mods.',
      },
    ],
  },
  {
    id: 'horizon-mod-wasm-refusal',
    category: 'modding',
    audience: 'developer',
    title: 'Why mod.wasm is refused inside content .hmod packages',
    summary: 'Trace how manifest.rs and start_mods() treat executable WASM components on Android.',
    sections: [
      {
        heading: 'Registry vs Android runtime',
        body: 'Although 53 of 111 kind="mod" entries for 26.3 on horizon-mods ship a mod.wasm component (plus 4 more carrying a [wasm] table in TOML), RTLauncher Android does not execute mod.wasm inside content .hmod packages. manifest.rs declares WASM as refused inside content mods, and RTLauncher/shared explicitly flags those entries as WASM (unsupported).',
      },
    ],
  },
  {
    id: 'horizon-mod-registry-and-index',
    category: 'modding',
    audience: 'developer',
    title: 'horizon-mod-registry and index signature verification',
    summary: 'How registry index entries, minisig files, and revocations are structured.',
    sections: [
      {
        heading: 'Revocation filtering',
        body: 'Both the launcher client and RTLauncher/shared check the top-level revoked list in index.json (handling either plain string IDs or objects containing id) and drop revoked projects before rendering search results.',
      },
    ],
  },
  {
    id: 'horizon-mod-deps-and-rules',
    category: 'modding',
    audience: 'developer',
    title: 'Dependency, incompatible, and discouraged rules',
    summary: 'Declare version requirements and load ordering safely inside horizon-mod.toml.',
    sections: [
      {
        heading: 'Rule syntax',
        body: 'dependencies accepts semver requirements or detailed tables with optional reason (<= 512 bytes) and https:// url. incompatible blocks launch when conflicting versions load; discouraged logs a warning; load_before enforces hook execution ordering.',
      },
    ],
  },
  {
    id: 'horizon-optifine-and-polytone',
    category: 'modding',
    audience: 'developer',
    title: 'horizon-optifine and horizon-polytone pack integrations',
    summary: 'How OptiFine/Iris shader properties and Polytone pack options map into vanilla OptionsUi.',
    sections: [
      {
        heading: 'Vanilla options presentation',
        body: 'pack_options_vanilla_rows() in options_ui.rs converts Polytone switches, choices, sliders, and read-only values into standard Minecraft option buttons so pack configuration feels native inside Android Options screens.',
      },
    ],
  },
  {
    id: 'horizon-mod-host-build-id',
    category: 'modding',
    audience: 'developer',
    title: 'HORIZON_GAME_BUILD_ID and .horizon-revision stamping',
    summary: 'Ensure native mod builds compile deterministically from exported git archives.',
    sections: [
      {
        heading: 'Why git archive drops .git',
        body: 'Because native_build.sh extracts HEAD into a temp folder without .git, it explicitly exports HORIZON_GAME_BUILD_ID=$commit and writes .horizon-revision so build scripts identify the exact game commit cleanly.',
      },
    ],
  },
  {
    id: 'hnmod-compat-workflow',
    category: 'modding',
    audience: 'developer',
    title: 'Running sharded native mod checks with hnmod-compat.yml',
    summary: 'Measure how many registry .hnmod packages still build cleanly after upstream changes.',
    sections: [
      {
        heading: 'Sharded CI matrix',
        body: 'hnmod-compat.yml fetches native mods from the registry index, unpacks mixins/ safely without running mod code, and runs cargo-ndk checks across parallel shards (manual dispatch only due to runner time).',
      },
    ],
  },

  // ===================== ACCOUNTS, UPDATER & CDN (+4) =====================
  {
    id: 'tools-wasm-ssr-safety',
    category: 'networking-accounts',
    audience: 'developer',
    title: 'Keeping @rtlauncher/shared WASM imports SSR-safe in Vite',
    summary: 'Prevent Node prerendering crashes when referencing WebAssembly modules.',
    sections: [
      {
        heading: 'Browser-only dynamic load',
        body: 'src/compiler.ts guards loadRustWasm() with typeof window === "undefined" returning null during SSR. In browsers, it lazily imports ../pkg/rtlauncher_shared.js (built via wasm-pack) and falls back cleanly to a pure TypeScript ZIP extractor if WASM cannot load.',
      },
    ],
  },
  {
    id: 'tools-localstorage-caching',
    category: 'networking-accounts',
    audience: 'developer',
    title: 'localStorage snapshot caching in @rtlauncher/shared',
    summary: 'Serve Mods Browser lists instantaneously with TTL invalidation and stale fallbacks.',
    sections: [
      {
        heading: 'Fallback chain',
        body: 'fetchModsForVersion() checks rtlauncher:mods-cache:v2:<gameVersion> (30-minute TTL), then tries https://cdn.starexx.live/index, then the upstream horizon-mods index.json, then the compact static snapshot data/mods-26.3.json, and finally any stale cached entry if offline.',
      },
    ],
  },
  {
    id: 'rtlauncher-tools-submodule',
    category: 'networking-accounts',
    audience: 'developer',
    title: 'Why RTLauncher/website consumes RTLauncher/shared as a git submodule',
    summary: 'Avoid npm 11 EALLOWGIT / EALLOWREMOTE errors cleanly on CI and Termux.',
    sections: [
      {
        heading: 'Shared-repo-folder linking',
        body: 'npm 11 disables git: and remote tarball dependencies by default. Checking out RTLauncher/shared as a git submodule at vendor/shared (with branch = main in .gitmodules) and referencing "@rtlauncher/shared": "file:./vendor/shared" works identically across npm 10, npm 11, Vite 8, and GitHub Pages (actions/checkout with submodules: true).',
      },
    ],
  },
  {
    id: 'cdn-worker-security-rules',
    category: 'networking-accounts',
    audience: 'developer',
    title: 'Hardening the cdn.starexx.live Cloudflare Worker',
    summary: 'Enforce strict host allowlists, redirect validation, HTTP method limits, and CORS origins.',
    sections: [
      {
        heading: 'Defense in depth',
        body: 'Allow only GET, HEAD, and OPTIONS; validate every redirect hop against ALLOWED_HOSTS (blocking SSRF and open-proxy abuse); restrict CORS origins to starexx.live and localhost dev ports; and keep GITHUB_TOKEN strictly inside encrypted Worker Secrets.',
      },
    ],
  },

  // ===================== DIAGNOSTICS & PERFORMANCE (+4) =====================
  {
    id: 'horizon-perf-and-hdr',
    category: 'diagnostics',
    audience: 'developer',
    title: 'horizon-perf, horizon-perf-format, and horizon-hdr notes',
    summary: 'Understand frame-timing capture, GPU profiling flags, and HDR pass structure.',
    sections: [
      {
        heading: 'Performance diagnostics',
        body: 'GPU profiling preference persists inside private_home() via crate::performance::configure_gpu_profile(). Toggle it through the Telemetry GPU button or inspect exported ZIPs from diagnostic/.',
      },
    ],
  },
  {
    id: 'horizon-dualsense-and-input',
    category: 'diagnostics',
    audience: 'developer',
    title: 'Debugging controller glyphs and DualSense/Bluetooth quirks',
    summary: 'Check pad_glyph.rs, controller_ui.rs, and horizon-dualsense mappings.',
    sections: [
      {
        heading: 'Action conflict inspection',
        body: 'Use PadSettings::conflicts(action) and Glyph::of(GlyphOf::Bound(action), &s.controller, glyphs) to verify button labels match the active controller glyph style (Xbox, PlayStation, Nintendo).',
      },
    ],
  },
  {
    id: 'horizon-anticheat-and-chat-filter',
    category: 'diagnostics',
    audience: 'developer',
    title: 'horizon-anticheat and horizon-chat-filter boundaries',
    summary: 'Keep server moderation and chat filtering behavior isolated from client UI.',
    sections: [
      {
        heading: 'Module separation',
        body: 'Server validation helpers live in horizon-anticheat and message sanitization lives in horizon-chat-filter, keeping Android UI code focused purely on rendering and user input.',
      },
    ],
  },
  {
    id: 'simpleperf-android-profiling',
    category: 'diagnostics',
    audience: 'developer',
    title: 'Profiling libhorizon_android.so with simpleperf',
    summary: 'Build unstripped symbols in CI and record hot Rust functions on a physical Android phone.',
    sections: [
      {
        heading: 'Capturing flamegraphs',
        body: 'Run android.yml with keep_symbols=true (or build_apk.py --keep-symbols) so function names stay intact inside libhorizon_android.so. Record samples over adb with simpleperf while reproducing frame drops in-game.',
      },
    ],
  },

  // ===================== CI, RELEASES & WEBSITE (+4) =====================
  {
    id: 'website-wiki-vs-guides-split',
    category: 'contributing-ci',
    audience: 'developer',
    title: 'Maintaining separate Player Wiki and Developer Guides',
    summary: 'Keep user help strictly in Wiki and technical reference strictly in Dev Guides.',
    sections: [
      {
        heading: 'Directory structure',
        body: 'Player Wiki articles live under src/data/wikiArticles.ts rendered by src/WikiView.tsx (#wiki, #wiki/<slug>, #wiki/install, #wiki/faq). Developer Guides live under src/data/guidesDev.ts and src/data/guidesDevExtra.ts rendered by src/GuidesView.tsx (#guides, #guide/<id>). Legacy hashes #docs, #install, #help, and #build redirect seamlessly.',
      },
    ],
  },
  {
    id: 'website-seo-and-jsonld',
    category: 'contributing-ci',
    audience: 'developer',
    title: 'Website SEO, self-hosted fonts, and Rich Results validation',
    summary: 'Keep structured data, canonical URLs, preloaded Roboto woff2, and gallery alt text clean.',
    sections: [
      {
        heading: 'Build checks',
        body: 'scripts/prerender.mjs inlines CSS and preloads roboto-latin-400-normal woff2 for fast LCP. Keep specs in index.html <noscript>, strings.json, and App.tsx identical (currently 3 GB RAM minimum and 1.35 GB free storage minimum).',
      },
    ],
  },
  {
    id: 'tools-build-yml-wasm-pipeline',
    category: 'contributing-ci',
    audience: 'developer',
    title: 'How RTLauncher/shared build.yml updates pkg/ automatically',
    summary: 'Trigger manual Rust tests, CLI release check, and wasm-pack compilation.',
    sections: [
      {
        heading: 'End-to-end validation',
        body: 'build.yml installs wasm32-unknown-unknown and wasm-pack, runs cargo test --lib, builds rtlauncher-shared release CLI, emits pkg/ via wasm-pack (--no-default-features --features wasm), runs tsc --noEmit + node tests/test_mods_browser.mjs, and commits updated pkg/ back to main when changed.',
      },
    ],
  },
  {
    id: 'updating-website-submodule',
    category: 'contributing-ci',
    audience: 'developer',
    title: 'Syncing vendor/shared inside RTLauncher/website after shared changes',
    summary: 'Bump the pinned RTLauncher/shared commit cleanly and redeploy GitHub Pages.',
    sections: [
      {
        heading: 'Standard update command',
        body: 'After RTLauncher/shared finishes build.yml, update the submodule pointer in RTLauncher/website, commit, push, and trigger deploy.yml manually via workflow_dispatch.',
      },
    ],
    code: {
      label: 'Update submodule and deploy',
      content: 'git submodule update --remote vendor/shared\ngit add vendor/shared\ngit commit -m "chore(deps): update vendor/shared submodule"\ngit push origin main\ngh workflow run deploy.yml -R RTLauncher/website --ref main',
    },
  },
];
