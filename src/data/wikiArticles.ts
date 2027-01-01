import type {WikiArticle} from './wikiTypes.ts';

export const WIKI_ARTICLES: readonly WikiArticle[] = [
  {
    id: 'overview',
    category: 'start',
    title: 'Welcome to RTLauncher',
    summary:
      'A complete overview of RTLauncher, an unofficial native Rust client for Minecraft: Java Edition 26.3 on Android (`live.starexx`), explaining how the engine works, what you need before installing, and how this handbook is organized.',
    sections: [
      {
        heading: 'What RTLauncher is and how it differs from Java launchers',
        paragraphs: [
          'RTLauncher is an unofficial Android client for **Minecraft: Java Edition 26.3** compiled directly to native machine code in Rust rather than running the desktop game inside a mobile Java virtual machine. World simulation, chunk meshing, lighting, redstone, audio mixing, networking, and rendering execute inside a native shared library (`libhorizon_android.so`) hosted by Android’s `GameActivity` under the package identifier `live.starexx`.',
          'Because gameplay bypasses a JVM entirely, RTLauncher avoids garbage-collection pauses, long JIT warm-up periods, and the high memory overhead typically associated with translating desktop LWJGL calls onto Android. Graphics render directly through **Vulkan** on `arm64-v8a` devices, with optional custom Adreno GPU driver loading where supported. On `armeabi-v7a`, `x86_64`, and `x86` builds, users can switch between Auto, Vulkan, and OpenGL ES inside the Telemetry screen.',
          'RTLauncher does **not** distribute Minecraft code, textures, audio, data files, or assets. Every player must supply a legally obtained copy of Minecraft: Java Edition 26.3 to download official game files from Mojang servers and connect to online-mode multiplayer servers. During first-time setup only, a temporary Java 25 tool runs inside private app storage to unpack those official files on your device; once finished, Java never runs during gameplay. Read [First-Time Asset Preparation](#docs/first-time-preparation) for the full walkthrough of that step.',
        ],
      },
      {
        heading: 'System requirements at a glance',
        paragraphs: [
          'Before installing an APK, confirm your device meets the minimum hardware and storage thresholds. Meeting the bare minimums lets you run vanilla 26.3 comfortably when settings are tuned properly; see [Performance Guide for 3 GB RAM Phones](#docs/low-ram-tuning) if your phone sits near the lower bound.',
        ],
        table: {
          headers: ['Requirement', 'Minimum', 'Notes'],
          rows: [
            ['Game version', 'Minecraft: Java Edition 26.3', 'Main branch release line (`v0.1xxx`)'],
            ['Android OS', 'Android 8.0 (API 26)', 'Newer versions generally ship better Vulkan drivers'],
            ['Device RAM', '3 GB', '4 GB or higher recommended for shaders or high render distance'],
            ['Free storage', '1.35 GB minimum', 'More space needed for worlds, packs, shader caches, and mods'],
            ['Primary ABI', 'arm64-v8a', 'Also published for `armeabi-v7a`, `x86_64`, and `x86`'],
            ['Graphics API', 'Vulkan (`arm64-v8a`)', 'Auto, Vulkan, or OpenGL ES selectable in Telemetry on other ABIs'],
            ['Package ID', '`live.starexx`', 'Consistent signing key enables in-place updates'],
            ['License', 'MIT License (website)', 'Unofficial project; not affiliated with Mojang or Microsoft'],
          ],
        },
      },
      {
        heading: 'How RTLauncher organizes its user interface',
        paragraphs: [
          'Rather than stacking heavy launcher overlays over the game, RTLauncher keeps its settings aligned with vanilla Java Edition menus. Touch controls live inside a native Android `ControlsOverlayView` sub-window drawn above the Vulkan surface using the system font, which keeps button labels sharp at any display resolution and prevents blurry scaling or double-drawing when editing layouts in the dark `#111` [Touch Control Editor](#docs/control-editor-full).',
          'Dialogs triggered by Android itself (update prompts, download progress, Patch Notes, and unsaved-changes confirmations) share a single dark Material 2 style (`Md2Dialog`) with `#F0323E` accents. Controls that require deeper customization, such as [Controller Bindings and Radial Menu](#docs/controllers-and-radial) or [Wardrobe (Skins & Capes)](#docs/wardrobe-and-mods), follow the same clean column layout as the vanilla Key Binds screen so navigating by touch or gamepad feels consistent across every submenu.',
        ],
      },
      {
        heading: 'Navigating this documentation',
        paragraphs: [
          'Every article in this documentation lives inside the single left sidebar (or the collapsible **Contents** toggle on phones). Player guides cover installation, accounts, world transfers, multiplayer, touch controls, controllers, shaders, packs, content mods, updates, and troubleshooting. Technical reference guides further down the sidebar document the Rust workspace, JNI bridge, `build_apk.py`, the `RTPATCH1` binary patch format, Cloudflare Worker CDN proxy, and CI workflows.',
          'Recommended reading order for new players: start with [Choosing and Installing the APK](#docs/install-apk), complete [First-Time Asset Preparation](#docs/first-time-preparation), set up your profile via [Microsoft Account Sign-In](#docs/accounts-microsoft) or [Ely.by and Offline Profiles](#docs/accounts-elyby-offline), and bookmark [Storage Layout & Folder Map](#docs/storage-folder-map) before copying worlds or packs.',
        ],
      },
    ],
  },
  {
    id: 'install-apk',
    category: 'start',
    title: 'Choosing and Installing the APK',
    summary:
      'How to identify the right CPU architecture (`arm64-v8a`, `armeabi-v7a`, `x86_64`, `x86`), install RTLauncher cleanly on Android 8.0 or newer, and understand why older builds with different package names or signing keys cannot update in place.',
    sections: [
      {
        heading: 'Understanding the four published APKs',
        paragraphs: [
          'Every RTLauncher release publishes four separate architecture-specific APK files named `rtlauncher-v<version>_<abi>.apk` on GitHub Releases. Shipping split APKs instead of a single universal bundle keeps download sizes smaller because native Rust machine code is only included for your processor family.',
          'Installing the wrong ABI causes Android’s package manager to reject the file immediately with a message such as "App not installed as package isn’t compatible with your phone." Almost every Android phone and tablet manufactured since 2017 uses `arm64-v8a`.',
        ],
        table: {
          headers: ['ABI file suffix', 'Typical devices', 'Graphics options'],
          rows: [
            ['`arm64-v8a`', 'Modern 64-bit ARM phones and tablets', 'Vulkan (custom Adreno drivers supported on Qualcomm devices)'],
            ['`armeabi-v7a`', 'Older 32-bit ARM phones and budget tablets', 'Auto, Vulkan, or OpenGL ES (selectable in Telemetry)'],
            ['`x86_64`', 'Desktop Android emulators and Intel/AMD Chromebooks', 'Auto, Vulkan, or OpenGL ES (selectable in Telemetry)'],
            ['`x86`', 'Legacy 32-bit Intel/x86 emulators', 'Auto, Vulkan, or OpenGL ES (selectable in Telemetry)'],
          ],
        },
      },
      {
        heading: 'First-time installation steps',
        paragraphs: [
          'Before installing, make sure your device has at least **1.35 GB of free internal storage** (more if you plan to import PC worlds, shaders, or resource packs) and is running Android 8.0 (API 26) or newer.',
        ],
        steps: [
          'Open the [Releases](#releases) page and download `rtlauncher-v<version>_<abi>.apk` matching your CPU architecture (typically `arm64-v8a`).',
          'Open the downloaded APK from your browser downloads list or Android file manager.',
          'If Android prompts you for permission, enable **Allow from this source** for that browser or file manager, then navigate back to confirm installation.',
          'Launch RTLauncher, grant **All Files Access** when asked so worlds, packs, skins, and control presets live in shared storage, and proceed to [First-Time Asset Preparation](#docs/first-time-preparation).',
          'Once installed, future stable updates can be applied directly inside the launcher; see [In-App Updates, Patch Notes & Troubleshooting](#docs/updates-and-troubleshooting).',
        ],
      },
      {
        heading: 'Upgrading cleanly and avoiding signature conflicts',
        paragraphs: [
          'Android identifies an application by two values: its **package ID** and its **signing certificate**. Current official releases of RTLauncher consistently use the package ID `live.starexx` and the same release signing key, allowing newer versions to install directly on top of older `live.starexx` builds while preserving settings and app-private data.',
          'Historically, earlier experimental builds used different package IDs (`com.starexx.minecraft` and `live.starexx.rt`). Android treats those as completely separate applications, so installing `live.starexx` does not overwrite them. Likewise, locally compiled debug or preview builds signed with a different keystore cannot update over a release-signed APK: you must uninstall the mismatched package first. Whenever you keep user files in shared storage (see [Storage Layout & Folder Map](#docs/storage-folder-map)), worlds, shader packs, resource packs, mods, and control presets remain untouched across reinstalls.',
        ],
      },
      {
        heading: 'Verifying download integrity and version numbering',
        paragraphs: [
          'Release tags follow the format `v0.1{major}{minor}{fix}` on the Minecraft 26.3 branch (for example, `v0.1006` represents release 0.1006 for 26.3). The `v0.2xxx` series is reserved for the separate, paused 26.4 branch and is not intended for daily play. If you want to verify an APK was downloaded without corruption or understand how CI signs builds, see [APK signing keys and GitHub Actions secrets](#docs/apk-signing-and-secrets) and [Verifying downloaded APKs, patches, and mod files](#docs/sha256-and-sha512-verification).',
        ],
      },
    ],
  },
  {
    id: 'first-time-preparation',
    category: 'start',
    title: 'First-Time Asset Preparation',
    summary:
      'A detailed explanation of what RTLauncher downloads on first launch, why a temporary Java 25 runtime is used once to unpack Minecraft: Java Edition 26.3 files, and how to recover if preparation stalls or fails.',
    sections: [
      {
        heading: 'Why Java 25 runs once during setup',
        paragraphs: [
          'Official Minecraft: Java Edition releases are packaged for desktop Java runtimes. Mojang distributes client JARs, asset indexes, language JSONs, sound objects, and built-in data registries in formats designed to be inspected and transformed by Java tools.',
          'To comply with redistribution rules and avoid shipping copyrighted assets inside the APK, RTLauncher performs preparation directly on your phone using its `horizon-prepare` utility. On first launch, the launcher downloads a **temporary Java 25 runtime** into private app storage, verifies your legally obtained copy of Minecraft: Java Edition 26.3 via your Microsoft account, unpacks the required textures, sounds, recipes, tags, and registry metadata into your RTLauncher folder, and finishes.',
          'After that single preparation pass completes, Java is **never** launched during normal gameplay. Every tick, chunk build, entity update, shader translation, and network packet runs natively in Rust. You can read more about the internal preparation pipeline in [How horizon-prepare unpacks official 26.3 assets](#docs/horizon-prepare-crate).',
        ],
      },
      {
        heading: 'What gets downloaded and where space goes',
        paragraphs: [
          'Preparation requires at least **1.35 GB of free internal storage** because downloaded archives, temporary extraction files, and unpacked assets coexist briefly before temporary files are cleaned up. Phones near zero free space often experience silent extraction errors or sluggish flash writes (especially on older eMMC storage).',
          'During download, progress dialogs refer generically to **RTLauncher** and **servers** inside the dark `Md2Dialog` progress window. Always keep your device on steady Wi-Fi during this stage; unstable mobile connections can stall object downloads or cause timeouts when fetching hundreds of small sound and texture assets.',
        ],
      },
      {
        heading: 'Practical checklist for a clean first launch',
        paragraphs: [
          'Running through these checks before tapping start avoids nearly every interrupted first-time asset extraction:',
        ],
        steps: [
          'Verify free storage in Android Settings is at least **1.35 GB** (2 GB+ is more comfortable).',
          'Connect to a stable Wi-Fi network rather than metered or fluctuating cellular data.',
          'Grant **All Files Access** when prompted so unpacked folders land in shared storage rather than hidden private directories.',
          'Sign in using the first-run screen (**Let’s get signed in RTLauncher**) with your Microsoft account to authorize downloading official 26.3 files. See [Microsoft Account Sign-In](#docs/accounts-microsoft) if you hit device-code trouble.',
          'Keep your screen awake and avoid switching rapidly between heavy apps until preparation completes and the title screen appears.',
        ],
      },
      {
        heading: 'Recovering from interrupted or stalled preparation',
        paragraphs: [
          'If Wi-Fi drops mid-download, Android kills the app in the background, or a battery saver pauses background I/O, force-close RTLauncher from Android App Info and relaunch it. The launcher re-verifies existing files rather than forcing you to start completely over from scratch.',
          'If preparation repeatedly fails with permission or disk errors, verify All Files Access is still enabled under Android Settings > Apps > RTLauncher > Permissions, clear unrelated temporary downloads to restore free space above 1.35 GB, and inspect the latest log inside Telemetry. For crash-specific diagnostics, read [Locating and reading logs/latest.log](#docs/reading-latest-log) and [In-App Updates, Patch Notes & Troubleshooting](#docs/updates-and-troubleshooting).',
        ],
      },
    ],
  },
  {
    id: 'storage-folder-map',
    category: 'start',
    title: 'Storage Layout & Folder Map',
    summary:
      'Complete directory reference for every world, shader pack, resource pack, data pack, `.hmod` mod, skin, cape, screenshot, control layout, log, and cache file used by RTLauncher on Android.',
    sections: [
      {
        heading: 'Shared storage vs private app storage',
        paragraphs: [
          'When Android’s **All Files Access** permission is granted, RTLauncher places user-editable content inside a shared storage folder so you can back up worlds, drop in shaders or `.hmod` mods, copy PC saves, and edit JSON presets with any Android file manager.',
          'If All Files Access is revoked or unavailable on a restricted OS profile, Android isolates the launcher inside private app-specific storage. That is the most common reason players think worlds or mods "vanished" after reinstalling or toggling permissions. Opening **Open Mods Folder** inside Mods or **Open Skin Folder** inside [Wardrobe](#docs/wardrobe-and-mods) launches Android’s file picker directly at the exact live folder RTLauncher is currently reading.',
        ],
      },
      {
        heading: 'Complete directory and file reference',
        paragraphs: [
          'The table below lists every meaningful path under your active RTLauncher home directory, along with whether it is safe to modify manually while the game is closed.',
        ],
        table: {
          headers: ['Path', 'Contents', 'Safe to edit manually?'],
          rows: [
            ['`minecraft/worlds/`', 'Singleplayer world folders; each world contains `level.dat` directly inside its folder', 'Yes, while closed'],
            ['`minecraft/shaderpacks/`', 'Iris and OptiFine shader pack `.zip` archives', 'Yes'],
            ['`minecraft/resourcepacks/`', 'Resource pack `.zip` archives (top packs override lower ones)', 'Yes'],
            ['`minecraft/datapack/`', 'Shared data packs across worlds', 'Yes'],
            ['`minecraft/mods/`', 'Pure content `.hmod` packages (API 0.2)', 'Yes'],
            ['`minecraft/wardrobe/`', '`{PlayerName}_skin.png` and `{PlayerName}_cape.png` files', 'Yes'],
            ['`minecraft/screenshots/`', 'PNG screenshots captured during gameplay', 'Yes'],
            ['`config/controls/`', 'Saved touch layout presets (`<name>.json`) and `active.txt`', 'Yes'],
            ['`config/controls/controller/controller.txt`', 'Gamepad bindings, deadzones, and Radial Menu layout', 'Prefer in-game UI'],
            ['`config/settings.json`', 'Touch options and RTLauncher client preferences', 'Prefer in-game UI'],
            ['`options.txt`', 'Standard Minecraft video, audio, and keyboard settings', 'Yes, while closed'],
            ['`logs/latest.log`', 'Current or most recent runtime log for diagnostics', 'Read-only'],
            ['`diagnostic/`', 'Exported diagnostic ZIP reports generated in Telemetry', 'Read or share'],
            ['`cache/`', 'Temporary compiled caches rebuilt automatically on demand', 'Safe to clear while closed'],
          ],
        },
      },
      {
        heading: 'Notes on legacy control folders',
        paragraphs: [
          'Earlier launcher revisions created nested `touch/` and `classic/` subfolders alongside a bundled `touch.json` or `default.json` copied out of the APK. Current builds removed those legacy bundled files and fetch `controls/default.json` (plus any additional JSON layouts placed in the repository’s `controls/` folder) on demand instead. Your own custom saved presets live directly inside `config/controls/<name>.json`, with the currently selected preset recorded in `config/controls/active.txt`.',
        ],
      },
      {
        heading: 'Backing up before major updates',
        paragraphs: [
          'Before upgrading across major Minecraft versions or testing unfamiliar shader packs, copy `minecraft/worlds/`, `minecraft/mods/`, `minecraft/wardrobe/`, and `config/controls/` to a separate backup folder outside the launcher directory. Always use **Save & Quit to Title** before copying a world so `level.dat` and chunk region files are flushed cleanly and no stale `session.lock` file remains. For lock-error fixes, see [Singleplayer Worlds, Transfers & Backups](#docs/worlds-singleplayer).',
        ],
      },
    ],
  },
  {
    id: 'low-ram-tuning',
    category: 'start',
    title: 'Performance Guide for 3 GB RAM Phones',
    summary:
      'Practical graphics, resolution, chunk distance, and Android background-management settings that keep Minecraft: Java Edition 26.3 playable and stable on devices with the minimum 3 GB of RAM.',
    sections: [
      {
        heading: 'Understanding where memory and GPU time go',
        paragraphs: [
          'Even though RTLauncher eliminates the Java virtual machine during gameplay, rendering a voxel world still consumes three distinct budgets: **RAM** (loaded chunks, block/entity states, texture atlases, and Vulkan pipelines), **GPU fill-rate** (total pixels shaded per frame at your phone’s native 1080p or 1440p panel), and **storage I/O** (writing chunk saves and shader caches to flash memory).',
          'On a 3 GB RAM phone, Android’s operating system already reserves roughly 800 MB to 1.2 GB for system services and launcher UI. That leaves a tight margin for the game process, making **internal resolution** and **render distance** far more impactful than toggling minor gameplay options.',
        ],
      },
      {
        heading: 'Recommended starter configuration',
        paragraphs: [
          'Start with the table below, play for ten minutes in a freshly generated forest or village, and raise one setting at a time only if frame pacing stays smooth without app kills.',
        ],
        table: {
          headers: ['Setting', 'Menu location', '3 GB RAM target', 'Why it matters'],
          rows: [
            ['Render Distance', 'Video Settings', '6 to 8 chunks', 'Largest driver of both chunk RAM and CPU meshing time'],
            ['Simulation Distance', 'Video Settings', '5 to 6 chunks', 'Limits active mob AI, farms, and tick work around the player'],
            ['Screen Resolution', 'Video Settings > Display', '50% to 75%', 'Cuts pixel shader workload dramatically; also adjustable via Quick Keys `Res:`'],
            ['Shader Packs', 'Video Settings > Shader Packs', 'Off (disabled)', 'Post-processing passes and shadow maps multiply VRAM and GPU load'],
            ['Battery Mode', 'Video Settings > Advanced > Performance', 'On for long play', 'Reduces thermal throttling that causes sudden stutter spikes'],
            ['Performance Overlay', 'Video Settings > Advanced > Performance', 'On while tuning', 'Shows live FPS/frame pacing so you can measure each tweak'],
            ['Opaque Ice', 'Video Settings > Advanced', 'On', 'Avoids heavy transparent overdraw across frozen oceans and rivers'],
            ['GUI / Touch Overlay', 'Touch Controls', 'Quick Keys Off unless needed', 'Keeps screen clear without extra compositor passes'],
          ],
        },
      },
      {
        heading: 'Using dynamic resolution scaling quickly',
        paragraphs: [
          'Internal resolution is the fastest lever on mobile GPUs because lowering a 1080p display to 60% shades roughly one-third as many pixels while keeping the native Android touch overlay and text razor sharp. You can drag the **Screen Resolution** slider (`20–100%`, placed beside **Fullbright**) in Video Settings > Display, or enable Quick Keys temporarily and tap **Res: <current>%** to step down by 10% per tap (wrapping from 20% back to 100%).',
        ],
      },
      {
        heading: 'Preventing Android out-of-memory kills',
        paragraphs: [
          'Before entering a heavy world or joining a busy multiplayer lobby, swipe away browsers, video players, and social apps from Android’s Recents screen. Avoid third-party floating screen-overlay apps: not only do they consume memory, they also trigger Android overlay warnings that can freeze the soft keyboard during chat input. Keep free internal storage above **1.35 GB** so region saves and shader caches do not stall waiting on garbage-collected flash blocks. If the game still closes silently, collect logs via Telemetry and check [In-App Updates, Patch Notes & Troubleshooting](#docs/updates-and-troubleshooting).',
        ],
      },
    ],
  },
  {
    id: 'accounts-microsoft',
    category: 'accounts',
    title: 'Microsoft Account Sign-In',
    summary:
      'How RTLauncher authenticates Microsoft accounts using the OAuth device-code flow, why a verified Java Edition license is needed for official 26.3 downloads and online-mode servers, and how to handle expired tokens or canceled logins.',
    sections: [
      {
        heading: 'Why device-code sign-in is used',
        paragraphs: [
          'RTLauncher never embeds a webview password form and never sees your Microsoft password. Instead, authentication uses Microsoft’s standard **device-code OAuth flow**. You approve sign-in directly inside your phone’s normal browser on Microsoft’s own domain, where passkeys, two-factor authentication, and saved browser sessions work naturally.',
          'Once approved, RTLauncher receives short-lived access and refresh tokens, checks Xbox Live and Minecraft Services ownership, and loads your Java Edition profile (UUID, username, skin, and owned capes). Developers interested in the exact token exchange sequence can read [Microsoft device-code OAuth and profile chain](#docs/microsoft-oauth-chain).',
        ],
      },
      {
        heading: 'Step-by-step login walkthrough',
        paragraphs: [
          'Follow these steps to sign in safely through your device browser using Microsoft’s device-code prompt:',
        ],
        steps: [
          'On first launch, you will see **Let’s get signed in RTLauncher** with three options: **Microsoft**, **Ely.by**, and **Offline**. Later, reach the same menu via **Options > Online > Accounts (<SelectedAccount>)**, where the heading displays **Choose an account type**.',
          'Tap **Microsoft**. RTLauncher displays a short alphanumeric device code and a Microsoft login link.',
          'Copy the code, open the link in your browser, paste the code, and sign in with the Microsoft account that owns **Minecraft: Java Edition**.',
          'Approve the prompt in your browser, return to RTLauncher, and wait a few seconds while ownership verification and profile loading complete.',
          'When authentication finishes, RTLauncher proceeds directly without stopping on a redundant "Playing as" interstitial screen.',
        ],
      },
      {
        heading: 'Canceling login and recovering from errors',
        paragraphs: [
          'If you tap **Cancel** while waiting for device-code approval, RTLauncher returns directly to the account-type selection screen instead of leaving you stuck on a blank Accounts view. If a device code expires before you finish approving it in the browser, simply cancel and select **Microsoft** again to request a fresh code.',
          'When a multiplayer server disconnects with **Invalid session** or **Failed to verify username**, your session token has likely expired or was refreshed elsewhere. Open **Options > Online > Accounts (<SelectedAccount>)** and re-authenticate the account. Verify your phone’s automatic date and time are enabled in Android Settings; skewed system clocks break TLS certificates and OAuth token expiry checks.',
        ],
      },
      {
        heading: 'What requires a Microsoft account',
        paragraphs: [
          'Downloading official Minecraft: Java Edition 26.3 assets during [First-Time Asset Preparation](#docs/first-time-preparation) and joining **online-mode** multiplayer servers both strictly require a Microsoft account with a verified Java Edition license. Singleplayer play, local LAN testing, and compatible third-party servers can also be used with [Ely.by and Offline Profiles](#docs/accounts-elyby-offline).',
        ],
      },
    ],
  },
  {
    id: 'accounts-elyby-offline',
    category: 'accounts',
    title: 'Ely.by and Offline Profiles',
    summary:
      'How to configure Ely.by accounts or local offline player names, understand which servers accept each profile type, manage skins through the Wardrobe, and switch between multiple saved profiles.',
    sections: [
      {
        heading: 'Comparing Microsoft, Ely.by, and offline profiles',
        paragraphs: [
          'RTLauncher allows keeping multiple accounts side by side so you can switch between an official Microsoft account, an Ely.by identity, and a local testing name without losing worlds or settings. Each account type carries different network permissions.',
        ],
        table: {
          headers: ['Account type', 'Official 26.3 download', 'Online-mode servers', 'Skins & capes'],
          rows: [
            ['Microsoft', 'Yes', 'Yes', 'Account skin/cape, Ely.by lookup toggle, or local Wardrobe PNG'],
            ['Ely.by', 'No', 'No (Ely.by / offline servers only)', 'Ely.by skin system plus local Wardrobe PNG override'],
            ['Offline', 'No', 'No (singleplayer / offline / LAN only)', 'Default skin or local Wardrobe PNG'],
          ],
        },
      },
      {
        heading: 'Creating an Ely.by or offline profile',
        paragraphs: [
          'From first-run setup or **Options > Online > Accounts (<SelectedAccount>)**, select **Ely.by** to authenticate against Ely.by credentials, or **Offline** to enter a player name and add a local profile. Use the **Back** button if you want to return to account type selection.',
          'Note that offline names generate deterministic offline UUIDs (see [Offline profile names and UUID derivation](#docs/offline-uuid-generation)). Changing the spelling or capitalization of an offline name gives you a different UUID on servers and inside singleplayer player data, which can look like an empty inventory until you switch back to the original name.',
        ],
      },
      {
        heading: 'Switching accounts and verifying who is active',
        paragraphs: [
          'Your active profile name is always embedded directly inside the button label at **Options > Online > Accounts (<SelectedAccount>)**. Before joining a server or opening a shared survival world, glance at that label to verify you are logged into the intended account.',
        ],
      },
      {
        heading: 'Skins for Ely.by and offline players',
        paragraphs: [
          'To customize your appearance, open **Options > Skin Customization > Wardrobe** (see [Wardrobe (Skins & Capes) and Installing Mods](#docs/wardrobe-and-mods)). Enabling **Ely.by Skins** shows Ely.by textures for players without an official Mojang skin, including yourself when your Skin mode is set to **Default** or **Ely.by**. Switching Skin mode to **Custom** unlocks **Import Skin** for any local `64×64` or `64×32` PNG saved in `minecraft/wardrobe/`.',
        ],
      },
    ],
  },
  {
    id: 'worlds-singleplayer',
    category: 'worlds',
    title: 'Singleplayer Worlds, Transfers & Backups',
    summary:
      'Complete guide to creating local worlds, transferring saves directly between PC Java Edition and Android, safely upgrading 1.8–26.2 worlds to 26.3, and resolving lock or corruption errors.',
    sections: [
      {
        heading: 'Vanilla save compatibility',
        paragraphs: [
          'RTLauncher reads and writes standard Minecraft: Java Edition world directories inside `minecraft/worlds/` without wrapping them in a proprietary archive or launcher database. Every world is simply a folder containing `level.dat`, `region/`, `data/`, `playerdata/`, and optional per-world `datapacks/`.',
          'Because the format matches desktop Java Edition byte-for-byte, you can move a survival base from your PC to your phone for travel, back it up over USB or cloud storage, and copy it back to PC later without conversion tools.',
        ],
      },
      {
        heading: 'Transferring a world from PC to Android',
        paragraphs: [
          'To move a desktop save onto your phone cleanly without leaving a duplicate nested folder behind, follow this sequence:',
        ],
        steps: [
          'Close Minecraft completely on your PC so every chunk file flushes and `session.lock` is released.',
          'Open `.minecraft/saves/`, locate your world folder (for example `SurvivalBase`), and zip its contents.',
          'Transfer the ZIP to your Android phone and extract it into `minecraft/worlds/` (see [Storage Layout & Folder Map](#docs/storage-folder-map)).',
          'Confirm the path is `minecraft/worlds/SurvivalBase/level.dat` (**not** nested inside an extra duplicate folder like `SurvivalBase/SurvivalBase/level.dat`, which hides the world from the Singleplayer list).',
          'Reopen RTLauncher and select the world from **Singleplayer**.',
        ],
      },
      {
        heading: 'Upgrading older worlds (1.8 through 26.2)',
        paragraphs: [
          'Saves originally created in Minecraft: Java Edition **1.8 through 26.2** upgrade automatically when opened in 26.3. Always copy an untouched backup folder *outside* `minecraft/worlds/` before loading a long-running survival world in a newer version. World upgrades rewrite chunk formats and block palettes forward; once saved in 26.3, older game versions cannot safely reopen that folder.',
        ],
      },
      {
        heading: 'Avoiding "world already opened in another instance"',
        paragraphs: [
          'Java Edition places a lock file named `session.lock` inside each active world folder to prevent two game processes from corrupting the same chunks simultaneously. On Android, a stale lock can appear if the app crashes mid-session, gets force-killed while saving, or if two separate RTLauncher package IDs (`live.starexx` and an older legacy package) point at the same shared storage directory.',
          'To fix it safely: first force-stop RTLauncher in Android App Info, confirm no older launcher clone is running, back up the world directory, and only then remove `session.lock` inside `minecraft/worlds/<WorldName>/`. Never delete `level.dat` or `region/` files. Developers can inspect the exact locking mechanics in [Fixing "world already opened in another instance" errors](#docs/world-lock-error-recovery).',
        ],
      },
    ],
  },
  {
    id: 'multiplayer-guide',
    category: 'worlds',
    title: 'Multiplayer Servers & Connection Tips',
    summary:
      'How to add and join Minecraft: Java Edition 26.3 servers on Android, configure account requirements, handle mobile networks and timeouts, and diagnose the most frequent disconnect errors.',
    sections: [
      {
        heading: 'Adding a server',
        paragraphs: [
          'Open **Multiplayer** from the title screen and tap **Add Server**. Enter any readable Server Name and the Java Edition Server Address (domain name or IP address; if the server runs on a non-standard port, append `:port`, otherwise Java Edition defaults to port `25565`). Tap **Done** and select the server row to connect.',
          'Remember that RTLauncher implements **Minecraft: Java Edition 26.3**, not Bedrock Edition. Bedrock servers using UDP port `19132` cannot be joined directly unless the server runs a Java-compatible proxy configured for 26.3.',
        ],
      },
      {
        heading: 'Account mode and server verification',
        paragraphs: [
          'Online-mode servers verify player identity against Mojang session servers, which requires signing in with a verified [Microsoft account](#docs/accounts-microsoft). Attempting to join an online-mode server with an [Ely.by or offline profile](#docs/accounts-elyby-offline) fails immediately with a session verification message.',
          'If you manage multiple accounts, double-check the active name shown on **Options > Online > Accounts (<SelectedAccount>)** before connecting, especially on servers with whitelists or inventory-per-UUID plugins.',
        ],
      },
      {
        heading: 'Common disconnect messages and fixes',
        paragraphs: [
          'Match the exact disconnect message printed on screen against the table below before changing settings or filing a bug report:',
        ],
        table: {
          headers: ['Error message / symptom', 'Most likely cause', 'Recommended fix'],
          rows: [
            ['Invalid session / Failed to verify username', 'Expired Microsoft OAuth token or offline profile on online-mode server', 'Re-sign in under Options > Online > Accounts (<SelectedAccount>)'],
            ['Outdated client / Outdated server', 'Version mismatch between server and Java Edition 26.3', 'Confirm the server supports 26.3 (or wait for its update)'],
            ['Connection timed out / getsockopt', 'Strict carrier NAT, firewall blocking `25565`, or wrong port', 'Switch to Wi-Fi, verify `IP:port`, and test another server to isolate'],
            ['Unknown host', 'Typo in server domain or DNS hiccup on mobile network', 'Double-check spelling or switch DNS / Wi-Fi network'],
            ['High ping or rubber-banding', 'Weak cellular signal, 2.4 GHz congestion, or distant server region', 'Move to 5 GHz Wi-Fi or choose a geographically closer host'],
          ],
        },
      },
      {
        heading: 'Chat, soft keyboard, and mobile comfort',
        paragraphs: [
          'While typing in chat on Android, some device skins display a floating-overlay warning or freeze input if third-party screen overlays (floating chat heads, recorders, RAM boosters) are active. Keep RTLauncher updated to the latest release and close floating overlays if keyboard input stops responding. For technical background on Android IME syncing, read [Debugging soft-keyboard freezes and overlay prompts](#docs/keyboard-freeze-debugging).',
        ],
      },
    ],
  },
  {
    id: 'control-editor-full',
    category: 'touch-controls',
    title: 'Touch Control Editor Guide',
    summary:
      'Complete guide to designing, moving, resizing, styling, saving, and fetching custom touch layouts inside RTLauncher’s native dark `#111` Control Editor without duplicate overlays or lost changes.',
    sections: [
      {
        heading: 'How to open the editor cleanly',
        paragraphs: [
          'Open **Options > Controls > Touch Controls > Customize Controls**, or turn on Quick Keys and tap **Custom HUD** (which closes the Quick Keys menu automatically before launching the editor).',
          'As soon as the Control Editor opens, the live gameplay `ControlsOverlayView` hides automatically so controls never double-draw behind the editing canvas. The editor sidebar uses a dark `#111` background with `#F0323E` red Material 2 accents on switches, sliders, and selection controls so it blends cleanly with the rest of the launcher.',
        ],
      },
      {
        heading: 'Step-by-step workflow for building a layout',
        paragraphs: [
          'Use the following workflow to add widgets, align them accurately across your thumb reach, and save a clean reusable preset:',
        ],
        steps: [
          'Tap empty canvas space to open the main menu: **Add Button**, **Add Joystick**, **Load**, **Save**, or **Fetch default**.',
          'Tap any existing button or joystick to inspect its properties in the `#111` sidebar. You can continue dragging the widget directly on the canvas even while the sidebar remains open.',
          'Adjust normalized **X** and **Y** position and **Width / Height** in the sidebar for exact symmetry across thumb zones.',
          'Set the button text (any Unicode arrow, glyph, emoji, or text label is supported via Android’s native system font), toggle state, swipeable behavior, pass-through, or **Aim** mode (see [Joysticks, Aim Mode, Custom Icons & Quick Keys](#docs/joysticks-aim-quickkeys)).',
          'Assign up to four raw input mappings (such as `F3`, `W`, `SPACE`, `SHIFT`, `MOUSE_LEFT`, `GUI`, or `VIRTUAL_MOUSE`). Both unprefixed (`ESCAPE`) and `KEY_`-prefixed (`KEY_ESCAPE`) token names are accepted.',
          'Style fill and stroke colors using **`0x`-prefixed** ARGB hex values (for example `0x99000000` for translucent black or `0xFFF0323E` for solid red). Legacy `#`-prefixed JSON files still load cleanly.',
          'Save your layout under a clean filename (without any `./` prefix shown in the dialog). Exiting with unsaved changes triggers an `Md2Dialog` confirmation alert so edits are never discarded accidentally.',
        ],
      },
      {
        heading: 'Managing multiple layouts and fetching defaults',
        paragraphs: [
          'Presets are stored in `config/controls/<name>.json`, and the active selection is tracked in `config/controls/active.txt`. When you tap **Fetch default**, RTLauncher downloads the repository’s `controls/default.json` (and can import any additional `.json` layouts placed inside the repository’s `controls/` folder, with `default.json` prioritized as default). Removing `default.json` from the APK itself keeps the launcher smaller and lets layouts evolve independently of APK releases.',
          'For the exact JSON schema and field-by-field reference, read [Control Preset JSON Reference](#docs/control-preset-json). Developers modifying the Activity itself should see [ControlEditorActivity canvas, sidebar, and color format](#docs/java-control-editor-activity).',
        ],
      },
    ],
  },
  {
    id: 'control-preset-json',
    category: 'touch-controls',
    title: 'Control Preset JSON Reference',
    summary:
      'Field-by-field specification of the compact JSON format used by `controls/default.json` and user-saved presets inside `config/controls/<name>.json`, including input tokens, colors, toggles, and joystick fields.',
    sections: [
      {
        heading: 'Top-level structure',
        paragraphs: [
          'Every RTLauncher touch preset is a compact JSON object containing two arrays: `"b"` for buttons and `"j"` for joysticks. Keeping property names short makes layouts easy to edit on a phone, share in chat, or inspect in version control.',
        ],
        code: {
          label: 'Excerpt matching controls/default.json in RTLauncher/android',
          content:
            '{\n  "b": [\n    { "n": "DEBUG", "x": 0.067, "y": 0.037, "w": 90, "h": 32, "m": ["F3", "UNKNOWN", "UNKNOWN", "UNKNOWN"], "bg": "#99000000", "sc": "#FFFFFFFF", "im": 0 },\n    { "n": "PRI", "x": 0.055, "y": 0.651, "w": 50, "h": 50, "m": ["MOUSE_LEFT", "UNKNOWN", "UNKNOWN", "UNKNOWN"], "bg": "#99000000", "sc": "#FFFFFFFF", "im": 0 },\n    { "n": "◇", "x": 0.108, "y": 0.769, "w": 50, "h": 50, "m": ["SHIFT", "UNKNOWN", "UNKNOWN", "UNKNOWN"], "bg": "#99000000", "sc": "#FFFFFFFF", "im": 0, "tg": 1 }\n  ],\n  "j": []\n}',
        },
      },
      {
        heading: 'Button field reference',
        paragraphs: [
          'Each object inside the `"b"` array describes one touch button using the keys summarized below:',
        ],
        table: {
          headers: ['Key', 'Type', 'Description'],
          rows: [
            ['`n`', 'string', 'Visible display text drawn on the button (supports Unicode symbols and spaces)'],
            ['`x`, `y`', 'number', 'Normalized screen coordinates (`0.0` top/left to `1.0` bottom/right)'],
            ['`w`, `h`', 'number', 'Widget width and height in editor units'],
            ['`m`', 'string[4]', 'Up to four simultaneous input bindings (`W`, `SPACE`, `F3`, `MOUSE_LEFT`, `GUI`, `VIRTUAL_MOUSE`, or `UNKNOWN`)'],
            ['`bg`', 'string', 'Background ARGB hex color (`0xAARRGGBB` written by editor; legacy `#AARRGGBB` also parsed)'],
            ['`sc`', 'string', 'Stroke/border ARGB hex color (`0x` or legacy `#` format)'],
            ['`tg`', '0 | 1', 'Toggle mode: `1` latches press/release on each tap (used for sneak/sprint)'],
            ['`im` / `ig`', 'number', 'Image and interaction mode flags for custom PNG sprites and pass-through behavior'],
          ],
        },
      },
      {
        heading: 'Color prefix transition (`#` to `0x`)',
        paragraphs: [
          'Current versions of the [Touch Control Editor](#docs/control-editor-full) format **Background Color** and **Stroke Color** using `0x` notation (matching low-level hex integer conventions in code, e.g. `0x99000000`). Both `0x` and legacy `#` strings remain fully valid when reading presets from disk or fetching upstream files from GitHub, so older shared community layouts do not break.',
        ],
      },
      {
        heading: 'Sharing and importing presets manually',
        paragraphs: [
          'To install a friend’s preset manually, copy the `.json` file into `config/controls/<name>.json` (keep the filename simple with letters, numbers, dashes, or underscores). Reopen the Control Editor, tap empty space, select **Load**, and pick the preset name. Avoid referencing local device-only image paths inside shared JSON unless recipients also copy those PNG icons.',
        ],
      },
    ],
  },
  {
    id: 'joysticks-aim-quickkeys',
    category: 'touch-controls',
    title: 'Joysticks, Aim Mode, Custom Icons & Quick Keys',
    summary:
      'Advanced touch-control features for mobile play: fixed vs floating joysticks, Auto Sprint, Forward Lock, single-finger bow/bridging Aim mode, transparent PNG button icons, Quick Keys, and the `Res:` scaling shortcut.',
    sections: [
      {
        heading: 'Fixed vs floating joysticks, Auto Sprint, and Forward Lock',
        paragraphs: [
          'A **fixed joystick** stays anchored at its exact saved coordinates (`x`, `y`) so your thumb always reaches the same spot on screen. A **floating joystick** remains invisible until your finger touches anywhere on the left half of the screen, spawning its center directly underneath your thumb: ideal if your hand shifts during long building or PvP sessions.',
          'When **Auto Sprint with joystick** is turned on in Touch Controls, pushing your thumb past the outer ring edge triggers sprinting automatically and releases it as soon as you pull back inside the circle. When **Forward Lock** is enabled on a joystick, pushing straight up hard past the outer boundary latches forward movement hands-free (helpful for long boat rides or ocean swimming); pulling downward releases the lock.',
        ],
      },
      {
        heading: 'Aim mode for bows, crossbows, and bridging',
        paragraphs: [
          'On touchscreens, shooting a bow or placing blocks while strafing traditionally requires juggling three fingers at once. Turning on the **Aim** switch in a button’s sidebar solves that by routing drag movement from the *same* finger pressing the button into camera look angles.',
          'Recommended setup: enable Aim on your primary **Use / Place / Bow** button (and optionally your Attack button). While holding the button down to draw a bowstring, slide that same thumb to track moving targets and release to fire cleanly.',
        ],
      },
      {
        heading: 'Custom transparent PNG icons',
        paragraphs: [
          'Any button can replace its drawn rectangle, border, and text label with a custom PNG sprite selected from device storage inside the Control Editor sidebar. Square transparent PNGs at `128×128` or `256×256` keep crisp edges on high-DPI phones without wasting RAM.',
        ],
      },
      {
        heading: 'Quick Keys, shared GUI toggle, and `Res:` resolution button',
        paragraphs: [
          '**Quick Keys** are **disabled by default** to keep the screen uncluttered. When enabled under Touch Controls, Quick Keys stay crisp at full opacity and are **never dimmed** by the Controls Transparency slider. Inside the Quick Keys menu you get:',
        ],
        steps: [
          '**Custom HUD**: closes Quick Keys immediately and launches the [Touch Control Editor](#docs/control-editor-full).',
          '**Res: `<current>%`**: steps internal render resolution down by 10% on each tap (`100%` → `90%` → … → `20%`, then wraps cleanly back to `100%`).',
          '**GUI toggle**: hides/shows the interface with the exact same behavior as a `GUI`-mapped touch button; neither dims or disables the other.',
        ],
      },
    ],
  },
  {
    id: 'controllers-and-radial',
    category: 'controllers',
    title: 'Controllers, Bindings, Radial Menu & Virtual Mouse',
    summary:
      'Setting up USB and Bluetooth gamepads on Android, using the locked Touch default, navigating the Key Binds-style Bindings and Radial Menu screens, and understanding Virtual Mouse and Safe Zone rules.',
    sections: [
      {
        heading: 'Default Touch mode lock (no accidental auto-switching)',
        paragraphs: [
          'Many Android phones, styluses, docks, and wireless audio chips advertise phantom gamepad axes to Android’s input system, causing launchers with automatic device detection to flicker unexpectedly between Touch and Controller modes mid-game.',
          'RTLauncher removes automatic flipping and **defaults to Touch mode**. To use a USB or Bluetooth gamepad, switch explicitly under **Options > Controls > Input Device** (paired in one balanced row beside **Extra Settings** at the top of Controls). Once set to Controller, the launcher honors your choice consistently.',
        ],
      },
      {
        heading: 'Bindings and Radial Menu layout (Key Binds parity)',
        paragraphs: [
          'Both **Controller Bindings** and **Radial Menu** (plus its action picker) use the exact same column structure as vanilla’s Key Binds screen so scanning and searching bindings stays effortless on wide or narrow phone screens:',
        ],
        steps: [
          'Live **search box** at the top filters actions immediately and hides empty category headings.',
          'Category titles render as centered, bold, underlined headings.',
          'Each row puts the action name on the left, a right-aligned `75 px` binding button next to it, and (on Bindings) a per-row `50 px` **Reset** button.',
          'Conflicting bindings highlight automatically with yellow `[ ... ]` brackets.',
          'When multiple radial pages exist, **Prev Page** and **Next Page** buttons appear directly beneath the search bar. Active slot selections highlight as yellow underlined `> Selected <`.',
          'Footer controls provide **Reset All Bindings** (on Bindings) and **Done**.',
        ],
      },
      {
        heading: 'Virtual Mouse visibility and button cleanup',
        paragraphs: [
          'The virtual mouse pointer only draws inside **menus** (inventory, chests, crafting tables, pause screen, and options) and hides completely during active gameplay so it never obscures your crosshair. When Mouse mode is active, redundant `LB` / `RB` overlay buttons are removed automatically to keep screen clutter down.',
        ],
      },
      {
        heading: 'Consolidated Safe Zone and Extra Settings',
        paragraphs: [
          'Phones with camera notches, punch-holes, or rounded corners can push HUD edges inward from the single consolidated **Safe Zone** screen (one title, all margin sliders grouped together). Extra Horizon-inherited options that do not belong on main vanilla screens live cleanly inside **Options > Controls > Extra Settings** rather than crowding top-level menus.',
        ],
      },
    ],
  },
  {
    id: 'shaders-packs-video',
    category: 'visuals-mods',
    title: 'Video Settings, Shaders, Resource Packs & Data Packs',
    summary:
      'Complete guide to the cleaned Video Settings menus, Screen Resolution and Fullbright placement, loading Iris/OptiFine shader packs, ordering resource and data packs, and using custom Adreno GPU drivers.',
    sections: [
      {
        heading: 'Video Settings layout',
        paragraphs: [
          'RTLauncher organizes video menus cleanly without distracting yellow banners or redundant headers:',
        ],
        table: {
          headers: ['Submenu', 'Key controls and layout'],
          rows: [
            ['Video Settings > Display', '**Screen Resolution** slider (`20–100%`) paired directly beside **Fullbright**'],
            ['Video Settings > Advanced > Performance', '**Battery Mode** paired beside **Performance Overlay** (Full Stats removed for readability)'],
            ['Video Settings > Advanced', 'Full-width buttons for **Calibrate**, **Opaque Ice**, and **Copper Golem Statues**'],
            ['Video Settings > Shader Packs', 'Clean list without a search bar; pack options, resolution, and FPS limit controls'],
          ],
        },
      },
      {
        heading: 'Installing and tuning shader packs',
        paragraphs: [
          'RTLauncher supports many Iris and OptiFine shader packs (including Complementary, BSL, MakeUp, Photon, and Bliss), translated at load time for Vulkan. Place `.zip` shader archives directly inside `minecraft/shaderpacks/` (or open/share a downloaded `.zip` with RTLauncher), then enable the pack under **Video Settings > Shader Packs**.',
          'If frame rates drop or your phone warms up quickly, open **Shader Options**, choose a lighter profile (or Auto), lower shader internal resolution, and cap FPS. On 3 GB RAM devices, keep shaders disabled; see [Performance Guide for 3 GB RAM Phones](#docs/low-ram-tuning).',
        ],
      },
      {
        heading: 'Resource packs and data packs',
        paragraphs: [
          'Copy resource pack `.zip` files into `minecraft/resourcepacks/`, then activate and reorder them under **Options > Resource Packs**. Packs placed higher on the list override textures and sounds from packs below them. Shared data packs belong inside `minecraft/datapack/`, while world-specific data packs belong inside `minecraft/worlds/<WorldName>/datapacks/`. Run `/reload` inside a creative or operator world after swapping data pack files.',
        ],
      },
      {
        heading: 'Custom GPU drivers (Qualcomm Adreno)',
        paragraphs: [
          'Supported Snapdragon/Adreno phones on `arm64-v8a` can load custom `.adpkg`/`.zip` Vulkan drivers through the GPU Drivers screen to fix driver bugs or improve shader compatibility. Restart RTLauncher after switching drivers. If a custom driver causes a black screen or crash on startup, open **Telemetry** (or Startup Recovery if crashes loop) and reset back to the system default driver. Developers can inspect recovery mechanics in [Recovering from a broken custom GPU driver](#docs/gpu-driver-recovery).',
        ],
      },
    ],
  },
  {
    id: 'wardrobe-and-mods',
    category: 'visuals-mods',
    title: 'Wardrobe (Skins & Capes) and Installing Mods',
    summary:
      'Using the minimal three-row Wardrobe screen for classic/slim skins and capes, opening `minecraft/mods/`, and understanding which `.hmod` content mods work on Android vs code mods and `.hnmod` native mods.',
    sections: [
      {
        heading: 'Managing skins and capes in the Wardrobe',
        paragraphs: [
          'Open **Options > Skin Customization** (where all body-part toggles sit cleanly centered in two columns) and tap **Wardrobe** (positioned on the left of **Done**). Inside the Wardrobe, the 3D skin preview renders cleanly without background box clutter or redundant separate Skin/Capes tabs.',
          'All controls are arranged into three minimal rows beside the preview:',
        ],
        table: {
          headers: ['Row', 'Left control', 'Right control'],
          rows: [
            ['1', '**Auto-Rotate**: `YES` / `NO`', '**Model**: `Default` (4 px arms) / `Slim` (3 px arms)'],
            ['2', '**Skin**: `Ely.by` / `Custom` / `Default`', '**Import Skin** (enabled only when `Custom` is selected)'],
            ['3', '**Capes**: `Account` / `Custom` / `Hidden`', '**Import Cape** (enabled only when `Custom` is selected)'],
          ],
        },
      },
      {
        heading: 'Local file paths and cape visibility',
        paragraphs: [
          'Local imported PNG files are stored inside `minecraft/wardrobe/` as `{PlayerName}_skin.png` and `{PlayerName}_cape.png`. Use **Open Skin Folder** (positioned on the left of **Done** at the bottom of Wardrobe) to inspect or remove saved files directly. Note that imported local capes are visible only to you unless provided by your Microsoft or Ely.by account.',
        ],
      },
      {
        heading: 'Installing pure content mods (`.hmod`)',
        paragraphs: [
          'Place compatible `.hmod` packages directly inside `minecraft/mods/`. Open the **Mods** screen and tap **Open Mods Folder** (left of **Done**) to jump directly to the exact directory RTLauncher reads. RTLauncher supports pure content mods targeting Minecraft 26.3 (`api = "0.2"`, `capabilities = ["registries"]`) that add blocks, items, recipes, tags, sounds, and textures without shipping executable code.',
        ],
        table: {
          headers: ['Package type', 'Loads on Android?', 'Notes'],
          rows: [
            ['Pure content `.hmod` (26.3)', 'Yes', 'Blocks, items, data, and assets only'],
            ['Ported 26.3 content `.hmod` with `[ported_from]`', 'Yes (latest builds)', 'Fixed by stripping optional `[ported_from]` metadata during parse'],
            ['Code `.hmod` containing `mod.wasm` or `[wasm]`', 'No', 'Executable WASM modules are refused inside content mods on Android'],
            ['Native mod (`.hnmod`)', 'No (not on-device)', 'Must be compiled into the APK at build time; hover tooltip explains this'],
          ],
        },
      },
      {
        heading: 'Why some mods show load errors',
        paragraphs: [
          'Earlier launcher builds printed *"Made for another version: needs an update"* for almost any rejected mod, even valid 26.3 content mods carrying an optional `[ported_from]` header or mods carrying unsupported WASM code. Newer builds strip `[ported_from]` cleanly inside `Manifest::parse` and show the real reason (`Cannot load mod: <error>`) whenever a file cannot be loaded. Developers can read [Handling [ported_from] metadata in Manifest::parse](#docs/ported-from-fix) and [Why mod.wasm is refused inside content .hmod packages](#docs/horizon-mod-wasm-refusal) for the full explanation.',
        ],
      },
    ],
  },
  {
    id: 'updates-and-troubleshooting',
    category: 'updates-fixes',
    title: 'In-App Updates, Patch Notes & Troubleshooting',
    summary:
      'How RTLauncher checks for updates, presents Patch Notes, applies tiny `RTPATCH1` delta patches safely with automatic full-APK fallback, and fixes the most common Android crashes, freezes, and permission errors.',
    sections: [
      {
        heading: 'Update prompt and Patch Notes',
        paragraphs: [
          'When a newer release exists for your ABI on `cdn.starexx.live/releases` (falling back automatically to the GitHub API if needed), RTLauncher displays a dark `Md2Dialog` prompt with three choices: **PATCH NOTES**, **NOT NOW**, and **UPDATE**. Tapping **PATCH NOTES** opens a second dialog showing the release title and cleaned changelog text (with repetitive headers and boilerplate notices trimmed automatically) alongside **CLOSE** and **UPDATE** buttons.',
        ],
      },
      {
        heading: 'How tiny delta patch updates work (`RTPATCH1`)',
        paragraphs: [
          'Starting from `v0.1006`, releases publish a small delta patch file targeting the previous stable version alongside the full APKs. When a patch matches your installed version and CPU ABI, RTLauncher downloads only that tiny patch instead of re-downloading the entire APK, verifies your currently installed app safely on-device, reconstructs and verifies the target APK locally, and hands it to Android’s normal installer via `UpdateProvider`.',
          'Because Android verifies the app signature and version code identically to a full APK, your installed version number updates properly and your data stays untouched. If the patch does not match or fails verification for any reason, RTLauncher falls back silently to downloading the full APK. Technical details live in [How the RTPATCH1 delta patch format works](#docs/rtpatch1-binary-format).',
        ],
      },
      {
        heading: 'Troubleshooting matrix for common issues',
        paragraphs: [
          'Before filing an issue on GitHub, check this table and export a diagnostic ZIP report inside **Telemetry** (reports remain on your device until you explicitly choose to share them).',
        ],
        table: {
          headers: ['Problem', 'Probable cause', 'Recommended fix'],
          rows: [
            ['`world already opened in another instance`', 'Stale `session.lock` or two packages reading the same folder', 'Force-stop RTLauncher, ensure no duplicate install exists, back up world, remove stale `session.lock`'],
            ['Black screen after custom GPU driver', 'Incompatible Adreno driver package', 'Open Telemetry (or Startup Recovery) and reset GPU driver to system default'],
            ['App closes suddenly in world (3 GB RAM)', 'Android killed process under memory pressure', 'Close background apps, set resolution `50–75%`, disable shaders, lower render distance to `6–8`'],
            ['Keyboard freezes / overlay warning', 'Device skin flags floating overlays during IME typing', 'Update to latest release and close third-party floating overlay apps while typing'],
            ['Worlds, mods, or presets disappeared', 'All Files Access permission revoked', 'Re-enable in Android Settings > Apps > RTLauncher > Permissions'],
            ['Corrupted textures after major version jump', 'Old cache or incompatible pack reused across versions', 'Disable resource/shader packs first and keep 26.3 and 26.4 folders separate'],
            ['Update rejected by Android installer', 'Different package ID or signing key', 'Verify old app is `live.starexx` (not legacy `com.starexx.minecraft` or a debug build)'],
          ],
        },
      },
    ],
  },
];
