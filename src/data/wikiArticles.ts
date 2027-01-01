import type {WikiArticle} from './wikiTypes.ts';

export const WIKI_ARTICLES: readonly WikiArticle[] = [
  {
    id: 'overview',
    category: 'start',
    title: 'Welcome to RTLauncher',
    summary: 'Complete player reference for running Minecraft: Java Edition 26.3 natively on Android.',
    sections: [
      {
        heading: 'What RTLauncher is',
        paragraphs: [
          'RTLauncher is an unofficial Android client for Minecraft: Java Edition 26.3 compiled directly to native machine code in Rust. World simulation, chunk meshing, lighting, audio, input, and Vulkan graphics run natively inside libhorizon_android.so instead of inside a Java virtual machine.',
          'You still need your own legally obtained copy of Minecraft: Java Edition 26.3 to download official game files from Mojang servers and join online-mode multiplayer servers. RTLauncher distributes zero Minecraft code, textures, sounds, or data files.',
        ],
      },
      {
        heading: 'At-a-glance requirements',
        paragraphs: [
          'Check your phone before installing so setup and asset preparation finish smoothly on the first try.',
        ],
        table: {
          headers: ['Requirement', 'Minimum', 'Notes'],
          rows: [
            ['Game version', 'Minecraft: Java Edition 26.3', 'Main branch release line (v0.1xxx)'],
            ['Android OS', 'Android 8.0 (API 26)', 'Newer versions recommended for Vulkan drivers'],
            ['Minimum RAM', '2 GB', '4 GB+ recommended for shaders or high render distance'],
            ['Free storage', '1.35 GB minimum', 'Extra space needed for worlds, packs, and shader caches'],
            ['Primary ABI', 'arm64-v8a', 'Also published for armeabi-v7a, x86_64, and x86'],
            ['Graphics API', 'Vulkan (arm64-v8a)', 'OpenGL ES option available in Telemetry on other ABIs'],
            ['Package ID', 'live.starexx', 'Consistent signing key for in-place updates'],
          ],
        },
      },
      {
        heading: 'How this Wiki differs from Dev Guides',
        paragraphs: [
          'This Wiki is written strictly for players: installing, signing in, customizing touch controls, pairing controllers, tuning graphics, installing packs and content mods, updating, and fixing issues.',
          'If you build RTLauncher from source, write Rust/JNI changes, package APKs, create .hmod/.hnmod mods, or work with CI workflows, use the separate Dev Guides section in the top navigation bar.',
        ],
      },
    ],
  },
  {
    id: 'install-apk',
    category: 'start',
    title: 'Choosing and Installing the APK',
    summary: 'Download the correct CPU architecture build and install updates cleanly without losing data.',
    sections: [
      {
        heading: 'Which APK file to download',
        paragraphs: [
          'Every release attaches four separate APKs named rtlauncher-v<version>_<abi>.apk. Choosing the wrong ABI makes Android reject the install immediately.',
        ],
        table: {
          headers: ['ABI file suffix', 'Target devices', 'Renderer options'],
          rows: [
            ['arm64-v8a', 'Almost all phones & tablets from ~2017 onward', 'Vulkan (plus custom Adreno drivers where supported)'],
            ['armeabi-v7a', 'Older 32-bit ARM phones and tablets', 'Auto, Vulkan, or OpenGL ES (selectable in Telemetry)'],
            ['x86_64', 'PC Android emulators and Intel/AMD Chromebooks', 'Auto, Vulkan, or OpenGL ES (selectable in Telemetry)'],
            ['x86', 'Legacy 32-bit x86 emulators', 'Auto, Vulkan, or OpenGL ES (selectable in Telemetry)'],
          ],
        },
      },
      {
        heading: 'Step-by-step installation',
        paragraphs: [
          'Follow these steps for a clean first install or manual update.',
        ],
        steps: [
          'Open the Releases page and download the APK matching your device ABI (usually arm64-v8a).',
          'Tap the downloaded APK in your browser downloads list or Android file manager.',
          'If prompted, enable "Allow from this source" for your browser or file manager and return to install.',
          'Launch RTLauncher, grant storage access when prompted, and keep your screen awake during first-time setup.',
        ],
      },
      {
        heading: 'Why old builds sometimes refuse in-place updates',
        paragraphs: [
          'Current releases share the package ID live.starexx and the same release signing key, so new versions install directly over older live.starexx releases without removing worlds or settings. Very old test builds used com.starexx.minecraft or live.starexx.rt; Android treats different package IDs as separate apps.',
          'Preview/debug builds signed with a different key also cannot install directly over a release build without uninstalling the conflicting package first.',
        ],
      },
    ],
  },
  {
    id: 'first-time-preparation',
    category: 'start',
    title: 'First-Time Asset Preparation',
    summary: 'What happens during the initial download and why Java 25 runs only once.',
    sections: [
      {
        heading: 'Why Java 25 appears during setup',
        paragraphs: [
          'Minecraft: Java Edition ships resources and data files in Java packaging formats. During first-time setup, RTLauncher downloads a temporary Java 25 runtime into app-private storage, runs horizon-prepare once to fetch and unpack official 26.3 files on your phone, and exits.',
          'No Java virtual machine runs during normal gameplay. Every frame, tick, packet, and sound is handled natively by Rust.',
        ],
      },
      {
        heading: 'Checklist for smooth setup',
        paragraphs: [
          'Most failed first runs happen because of interrupted Wi-Fi, aggressive battery savers, or low free storage.',
        ],
        steps: [
          'Connect to reliable Wi-Fi rather than metered or unstable cellular data.',
          'Confirm at least 1.35 GB of free internal storage is available before starting.',
          'Temporarily keep the screen on and avoid switching apps repeatedly until preparation completes.',
          'If setup stalls after a network drop, force-close and reopen RTLauncher so verification resumes.',
        ],
      },
    ],
  },
  {
    id: 'storage-folder-map',
    category: 'start',
    title: 'Storage Layout & Folder Map',
    summary: 'Exact location of every world, shader pack, mod, skin, log, and control preset.',
    sections: [
      {
        heading: 'Complete directory reference',
        paragraphs: [
          'When All Files Access is granted, RTLauncher stores user-editable files inside shared storage so you can inspect, back up, or copy files with any file manager.',
        ],
        table: {
          headers: ['Path', 'Contents', 'Safe to edit manually?'],
          rows: [
            ['minecraft/worlds/', 'Singleplayer save folders (each containing level.dat)', 'Yes, while game is closed'],
            ['minecraft/shaderpacks/', 'Iris / OptiFine shader pack ZIP files', 'Yes'],
            ['minecraft/resourcepacks/', 'Resource pack ZIP files', 'Yes'],
            ['minecraft/datapack/', 'Shared data packs', 'Yes'],
            ['minecraft/mods/', 'Pure content .hmod packages (API 0.2)', 'Yes'],
            ['minecraft/wardrobe/', '{PlayerName}_skin.png and {PlayerName}_cape.png', 'Yes'],
            ['minecraft/screenshots/', 'PNG screenshots captured in-game', 'Yes'],
            ['config/controls/', 'Saved touch control JSON presets + active.txt', 'Yes'],
            ['config/controls/controller/controller.txt', 'Gamepad bindings, deadzones, and radial config', 'Prefer in-game UI'],
            ['config/settings.json', 'Touch options and client preferences', 'Prefer in-game UI'],
            ['options.txt', 'Standard Minecraft video/audio/keybind options', 'Yes, while closed'],
            ['diagnostic/', 'Exported diagnostic ZIP bundles', 'Read/share only'],
            ['cache/', 'Temporary caches rebuilt automatically', 'Safe to clear if closed'],
          ],
        },
      },
      {
        heading: 'Quick check for shared vs private storage',
        paragraphs: [
          'If worlds or presets seem to disappear after reinstalling, tap Open Mods Folder (in Mods) or Open Skin Folder (in Wardrobe). That opens the exact folder RTLauncher is currently reading. If storage permission was revoked, re-enable it in Android Settings > Apps > RTLauncher > Permissions.',
        ],
      },
    ],
  },
  {
    id: 'low-ram-tuning',
    category: 'start',
    title: 'Performance Guide for 2 GB RAM Phones',
    summary: 'Exact settings to keep frame rates steady and avoid Android out-of-memory kills.',
    sections: [
      {
        heading: 'Recommended starter profile',
        paragraphs: [
          'Phones with 2 GB RAM can play vanilla 26.3 cleanly if background apps are closed and internal fill-rate stays modest.',
        ],
        table: {
          headers: ['Setting', 'Location', 'Recommended (2 GB RAM)'],
          rows: [
            ['Render Distance', 'Video Settings', '6 to 8 chunks'],
            ['Simulation Distance', 'Video Settings', '5 to 6 chunks'],
            ['Screen Resolution', 'Video Settings > Display', '50% to 75% (or Quick Keys Res button)'],
            ['Shader Packs', 'Video Settings > Shader Packs', 'Off (disabled)'],
            ['Battery Mode', 'Video Settings > Advanced > Performance', 'On during long sessions'],
            ['Performance Overlay', 'Video Settings > Advanced > Performance', 'On while tuning, Off during play'],
            ['Opaque Ice', 'Video Settings > Advanced', 'On for extra fill-rate headroom'],
          ],
        },
      },
      {
        heading: 'Preventing background kills',
        paragraphs: [
          'Close browsers, social apps, and floating video players before entering a world. Keep at least 1.35 GB free flash storage so chunk saves and shader/pipeline caches do not stall on slow eMMC writes.',
        ],
      },
    ],
  },
  {
    id: 'accounts-microsoft',
    category: 'accounts',
    title: 'Microsoft Account Sign-In',
    summary: 'Sign in using the device-code flow, check ownership, and recover from expired sessions.',
    sections: [
      {
        heading: 'Step-by-step login',
        paragraphs: [
          'Microsoft authentication uses a standard device-code flow so your password never enters RTLauncher directly.',
        ],
        steps: [
          'On first launch (or Options > Online > Accounts (<SelectedAccount>)), select Microsoft.',
          'Note the short code displayed on screen and open the Microsoft device-login link in your browser.',
          'Enter the code, sign in to the Microsoft account that owns Minecraft: Java Edition, and approve access.',
          'Return to RTLauncher and wait a few seconds for ownership check and profile loading to finish.',
        ],
      },
      {
        heading: 'Canceling safely',
        paragraphs: [
          'If you tap Cancel during login, RTLauncher returns directly to the account type selection screen (Microsoft / Ely.by / Offline) instead of leaving you on an empty Accounts page.',
        ],
      },
      {
        heading: 'When Microsoft login is required',
        paragraphs: [
          'Downloading official 26.3 assets during setup and connecting to online-mode servers both require a verified Microsoft Java Edition license. Re-authenticate from Accounts if a server reports an expired session token.',
        ],
      },
    ],
  },
  {
    id: 'accounts-elyby-offline',
    category: 'accounts',
    title: 'Ely.by and Offline Profiles',
    summary: 'Set up Ely.by authentication or local offline names and understand server limits.',
    sections: [
      {
        heading: 'Comparing account types',
        paragraphs: [
          'Choose the profile type that matches how you play.',
        ],
        table: {
          headers: ['Account type', 'Official 26.3 download', 'Online-mode servers', 'Skins'],
          rows: [
            ['Microsoft', 'Yes', 'Yes', 'Account skin/cape + local Wardrobe overrides'],
            ['Ely.by', 'No', 'No (Ely.by/offline servers only)', 'Ely.by Skins toggle + local Wardrobe overrides'],
            ['Offline', 'No', 'No (singleplayer/offline servers only)', 'Default or local Wardrobe PNG'],
          ],
        },
      },
      {
        heading: 'Switching accounts later',
        paragraphs: [
          'Open Options > Online and tap Accounts (<SelectedAccount>). Your currently active player name appears inside the button label so you can always see which profile is selected before joining a server.',
        ],
      },
    ],
  },
  {
    id: 'worlds-singleplayer',
    category: 'worlds',
    title: 'Singleplayer Worlds, Transfers & Backups',
    summary: 'Import PC Java worlds, upgrade older saves, and back up safely before testing packs.',
    sections: [
      {
        heading: 'Moving a world from PC to Android',
        paragraphs: [
          'RTLauncher uses vanilla Java Edition save folders without proprietary conversion.',
        ],
        steps: [
          'Close Minecraft on your PC and zip your world folder inside .minecraft/saves/.',
          'Copy the ZIP to your Android device and extract it into minecraft/worlds/.',
          'Verify level.dat sits at minecraft/worlds/<WorldName>/level.dat (not nested inside an extra duplicate folder).',
          'Restart RTLauncher and open Singleplayer to load the world.',
        ],
      },
      {
        heading: 'Older world upgrades (1.8–26.2)',
        paragraphs: [
          'Worlds created in Java Edition 1.8 through 26.2 upgrade automatically when opened in 26.3. Always copy a backup folder outside minecraft/worlds/ before upgrading an important survival world so you can revert if needed.',
        ],
      },
      {
        heading: 'Preventing corruption and lock errors',
        paragraphs: [
          'Always Save & Quit to Title before force-closing or copying world folders. Never run two copies of RTLauncher pointed at the same shared storage directory simultaneously.',
        ],
      },
    ],
  },
  {
    id: 'multiplayer-guide',
    category: 'worlds',
    title: 'Multiplayer Servers & Connection Tips',
    summary: 'Add Java 26.3 servers, verify account mode, and diagnose timeout errors.',
    sections: [
      {
        heading: 'Connecting to a server',
        paragraphs: [
          'Open Multiplayer from the title screen, tap Add Server, enter a display name and Java Edition server address (hostname or IP:port, default port 25565), save, and tap the entry to join.',
        ],
      },
      {
        heading: 'Quick troubleshooting matrix',
        paragraphs: [
          'Check the error message against this table before reporting a bug.',
        ],
        table: {
          headers: ['Symptom', 'Likely cause', 'Fix'],
          rows: [
            ['Invalid session / auth failed', 'Expired Microsoft token or using Offline profile', 'Sign in again via Options > Online > Accounts'],
            ['Outdated server / client', 'Server does not run Java 26.3', 'Confirm server supports 26.3'],
            ['Connection timed out', 'Carrier NAT, firewall, or wrong port', 'Retry on Wi-Fi and verify IP:port'],
            ['High ping spikes', 'Weak signal or far region', 'Switch Wi-Fi band (5 GHz) or closer server'],
          ],
        },
      },
    ],
  },
  {
    id: 'control-editor-full',
    category: 'touch-controls',
    title: 'Touch Control Editor Guide',
    summary: 'Build, move, style, save, and organize custom layouts in the native dark #111 editor.',
    sections: [
      {
        heading: 'Opening the editor',
        paragraphs: [
          'Open Options > Controls > Touch Controls > Customize Controls, or enable Quick Keys and tap Custom HUD. The editor opens with a dark #111 sidebar and hides the live gameplay overlay automatically so controls never double-draw.',
        ],
      },
      {
        heading: 'Editing buttons and joysticks',
        paragraphs: [
          'Follow these basics to build a comfortable layout for your screen size.',
        ],
        steps: [
          'Tap empty space to open the main menu: Add Button, Add Joystick, Load, Save, or Fetch default.',
          'Tap any widget to open its properties sidebar. You can drag the widget on screen even while its sidebar is open.',
          'Fine-tune exact X, Y, width, and height, or change Background Color and Stroke Color using 0x-prefixed hex values (for example 0x99000000 or 0xFFF0323E).',
          'Save using a clean preset name (no leading "./" prefix is shown). Exiting with unsaved changes opens a confirmation alert so you never lose work accidentally.',
        ],
      },
    ],
  },
  {
    id: 'control-preset-json',
    category: 'touch-controls',
    title: 'Control Preset JSON Reference',
    summary: 'Every real key used inside controls/default.json and saved config/controls/*.json layouts.',
    sections: [
      {
        heading: 'Compact JSON schema',
        paragraphs: [
          'Presets store button entries inside "b" and joystick entries inside "j". Below is a real excerpt matching controls/default.json in RTLauncher/android.',
        ],
        code: {
          label: 'Sample buttons from controls/default.json',
          content: '{\n  "b": [\n    { "n": "DEBUG", "x": 0.067, "y": 0.037, "w": 90, "h": 32, "m": ["F3", "UNKNOWN", "UNKNOWN", "UNKNOWN"], "bg": "#99000000", "sc": "#FFFFFFFF", "im": 0 },\n    { "n": "PRI", "x": 0.055, "y": 0.651, "w": 50, "h": 50, "m": ["MOUSE_LEFT", "UNKNOWN", "UNKNOWN", "UNKNOWN"], "bg": "#99000000", "sc": "#FFFFFFFF", "im": 0 },\n    { "n": "◇", "x": 0.108, "y": 0.769, "w": 50, "h": 50, "m": ["SHIFT", "UNKNOWN", "UNKNOWN", "UNKNOWN"], "bg": "#99000000", "sc": "#FFFFFFFF", "im": 0, "tg": 1 }\n  ],\n  "j": []\n}',
        },
        table: {
          headers: ['Field', 'Meaning'],
          rows: [
            ['n', 'Button display label (any Unicode symbol, text, or space)'],
            ['x, y', 'Normalized screen position (0.0 to 1.0)'],
            ['w, h', 'Button width and height'],
            ['m', 'Up to 4 mapped input tokens (F3, W, SPACE, MOUSE_LEFT, GUI, VIRTUAL_MOUSE, etc.)'],
            ['bg / sc', 'Background and stroke ARGB hex color (0x or legacy # accepted)'],
            ['tg', 'Toggle mode (1 = latched on/off per tap)'],
            ['im / ig', 'Image/interaction mode flags'],
          ],
        },
      },
      {
        heading: 'Fetching presets from the repository',
        paragraphs: [
          'RTLauncher fetches controls/default.json (and any extra JSON files in the repository controls/ folder) on demand instead of packing a fixed copy inside the APK. Custom saved layouts remain untouched under config/controls/<name>.json, and config/controls/active.txt tracks which preset is active.',
        ],
      },
    ],
  },
  {
    id: 'joysticks-aim-quickkeys',
    category: 'touch-controls',
    title: 'Joysticks, Aim Mode, Custom Icons & Quick Keys',
    summary: 'Master floating sticks, Auto Sprint, Forward Lock, bow aiming, PNG sprites, and Res scaling.',
    sections: [
      {
        heading: 'Floating vs fixed joysticks',
        paragraphs: [
          'Fixed joysticks stay pinned to their exact X/Y coordinates for consistent muscle memory. Floating joysticks hide completely until you touch anywhere on the left half of the screen, centering under your thumb.',
          'Enable Auto Sprint with joystick in Touch Controls so pushing past the outer circle starts sprinting automatically. Enable Forward Lock on the joystick to latch forward movement when pushing straight up past the edge; pull down to release.',
        ],
      },
      {
        heading: 'Aim mode for bows and bridging',
        paragraphs: [
          'Turn on Aim in a button’s sidebar (ideal for Use/Place/Bow and Attack). While holding that button, dragging the same finger smoothly turns the camera without needing a second thumb.',
        ],
      },
      {
        heading: 'Custom PNG icons',
        paragraphs: [
          'Assign a transparent square PNG (128×128 or 256×256 recommended) in a button’s sidebar to replace drawn fill, stroke, and text with your own sprite.',
        ],
      },
      {
        heading: 'Quick Keys & Res scaling',
        paragraphs: [
          'Quick Keys default to OFF for a clean HUD and stay unaffected by the Controls Transparency slider. Inside Quick Keys, Custom HUD opens the Control Editor (closing Quick Keys first), and Res: <current>% lowers render resolution by 10% per tap (100% → 20%, wrapping back to 100%). The GUI button shares the exact same power whether triggered from Controls or Quick Keys.',
        ],
      },
    ],
  },
  {
    id: 'controllers-and-radial',
    category: 'controllers',
    title: 'Controllers, Bindings, Radial Menu & Virtual Mouse',
    summary: 'Configure USB/Bluetooth gamepads cleanly using the Key Binds style screens.',
    sections: [
      {
        heading: 'Default Touch mode lock',
        paragraphs: [
          'RTLauncher defaults to Touch mode without auto-flipping back and forth when Android accessories report phantom controller capabilities. Explicitly select Controller mode under Options > Controls > Input Device (paired at the top row next to Extra Settings).',
        ],
      },
      {
        heading: 'Bindings screen layout',
        paragraphs: [
          'Controller Bindings uses the same layout as Key Binds: top search bar filtering live while hiding empty groups, centered bold underlined headings, left-aligned action names, right-aligned 75 px binding buttons, and per-row 50 px Reset buttons. Conflicts wrap in yellow [ ... ] brackets; the footer offers Reset All Bindings and Done.',
        ],
      },
      {
        heading: 'Radial Menu & slot picker',
        paragraphs: [
          'Radial Menu and its action picker follow the exact same Key Binds column layout. When multiple radial pages exist, Prev Page and Next Page appear right below the search bar. Active slot actions highlight as yellow underlined > Selected <.',
        ],
      },
      {
        heading: 'Virtual mouse & Safe Zone',
        paragraphs: [
          'The virtual mouse pointer displays only inside menus (inventory, containers, pause, options) and hides completely during live gameplay. LMB/RMB clutter buttons are removed when Mouse is active. Adjust notch and corner margins cleanly from the single consolidated Safe Zone screen.',
        ],
      },
    ],
  },
  {
    id: 'shaders-packs-video',
    category: 'visuals-mods',
    title: 'Video Settings, Shaders, Resource Packs & Data Packs',
    summary: 'Install Iris/OptiFine shader packs, tune resolution, and order resource and data packs.',
    sections: [
      {
        heading: 'Video Settings layout',
        paragraphs: [
          'Video Settings > Display pairs the Screen Resolution slider (20–100%) beside Fullbright. Video Settings > Advanced organizes Battery Mode beside Performance Overlay (Full Stats removed) under Performance, with wide buttons for Calibrate, Opaque Ice, and Copper Golem Statues.',
        ],
      },
      {
        heading: 'Shader packs',
        paragraphs: [
          'Copy shader pack ZIPs (Complementary, BSL, MakeUp, Photon, Bliss, etc.) into minecraft/shaderpacks/ or open/share the ZIP with RTLauncher. Enable them in Video Settings > Shader Packs (search bar removed for a clean list), then lower shader resolution or set an FPS limit inside Shader Options if your GPU runs warm.',
        ],
      },
      {
        heading: 'Resource packs & data packs',
        paragraphs: [
          'Place resource packs in minecraft/resourcepacks/ and order them in Options > Resource Packs (top packs override lower ones). Stage shared data packs in minecraft/datapack/ or per-world packs inside minecraft/worlds/<world>/datapacks/. Use /reload in creative test worlds to refresh data packs.',
        ],
      },
      {
        heading: 'Custom GPU drivers (Adreno)',
        paragraphs: [
          'Supported Qualcomm Adreno phones can load custom .adpkg/.zip drivers via the GPU Drivers page. Restart after changing drivers; if a driver fails to initialize, reset to the system driver from Telemetry or StartupRecovery.',
        ],
      },
    ],
  },
  {
    id: 'wardrobe-and-mods',
    category: 'visuals-mods',
    title: 'Wardrobe (Skins & Capes) and Installing Mods',
    summary: 'Manage skins/capes in three minimal rows and understand which .hmod mods load in RTLauncher.',
    sections: [
      {
        heading: 'Wardrobe screen',
        paragraphs: [
          'Open Options > Skin Customization and tap Wardrobe (placed left of Done). Three minimal rows sit beside the 3D skin preview: Auto-Rotate | Model (Default/Slim), Skin (Ely.by/Custom/Default) | Import Skin, and Capes (Account/Custom/Hidden) | Import Cape. Import buttons enable only when set to Custom. Open Skin Folder sits on the left of Done inside Wardrobe.',
        ],
      },
      {
        heading: 'Installing content mods (.hmod)',
        paragraphs: [
          'Drop compatible pure-content .hmod packages (API 0.2, capabilities = ["registries"]) inside minecraft/mods/. Tap Open Mods Folder on the left of Done inside the Mods screen to verify the exact path RTLauncher reads.',
        ],
        table: {
          headers: ['Mod type', 'Supported directly?', 'Reason / note'],
          rows: [
            ['Pure content .hmod (API 0.2)', 'Yes', 'Blocks, items, data, and assets without executable code'],
            ['[ported_from] 26.3 content .hmod', 'Yes (latest source)', 'Optional provenance metadata stripped in Manifest::parse'],
            ['WASM .hmod (ships mod.wasm)', 'No', 'Executable components refused inside content mods on Android'],
            ['Native .hnmod (Rust mixins)', 'Not on-device', 'Must be compiled into libhorizon_android.so via CI/source build'],
          ],
        },
      },
      {
        heading: 'Reading mod load errors',
        paragraphs: [
          'Updated source shows the actual Package::read error message (for example TOML syntax error, missing field, or unsupported mod.wasm) instead of hiding every failure under "Made for another version: needs an update".',
        ],
      },
    ],
  },
  {
    id: 'updates-and-troubleshooting',
    category: 'updates-fixes',
    title: 'In-App Updates, Patch Notes & Troubleshooting',
    summary: 'Use delta patch updates, inspect logs, and fix the most common Android crashes and lock errors.',
    sections: [
      {
        heading: 'Updating inside RTLauncher',
        paragraphs: [
          'RTLauncher checks https://cdn.starexx.live/releases (falling back to GitHub API releases/latest). When a newer release exists, a dark Material 2 prompt offers PATCH NOTES, NOT NOW, and UPDATE. Patch Notes displays the cleaned release summary with CLOSE and UPDATE.',
          'When an RTPATCH1 delta patch matches your exact installed version and ABI, the app downloads the smaller patch, verifies your installed APK SHA-256, reconstructs the signed APK locally, checks its digest, and falls back to the full APK on any mismatch.',
        ],
      },
      {
        heading: 'Common issues and exact fixes',
        paragraphs: [
          'Use Telemetry to export a local diagnostic ZIP before filing a bug report.',
        ],
        table: {
          headers: ['Problem', 'Fix'],
          rows: [
            ['World already opened in another instance', 'Force-stop RTLauncher, ensure no duplicate package shares the folder, back up world, and remove stale session.lock if needed.'],
            ['Black screen after custom GPU driver', 'Open Telemetry or StartupRecovery and reset GPU driver to system default.'],
            ['App closes on 2 GB RAM phone', 'Close background apps, set resolution to 50–75%, disable shaders, lower render distance to 6–8 chunks.'],
            ['Soft keyboard freezes / overlay prompt', 'Update to latest release and disable third-party floating screen overlay apps while typing.'],
            ['Mods or worlds missing after reinstall', 'Grant All Files Access in Android Settings > Apps > RTLauncher > Permissions.'],
            ['Corrupted textures after major upgrade', 'Disable resource/shader packs first and verify cache directories are not shared across different game versions.'],
          ],
        },
      },
    ],
  },
];
