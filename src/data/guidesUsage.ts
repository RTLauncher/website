import type {GuideEntry} from './guidesTypes.ts';

export const USAGE_GUIDES: readonly GuideEntry[] = [
  // ===================== 1. GETTING STARTED (10) =====================
  {
    id: 'install-apk-abi',
    category: 'getting-started',
    audience: 'user',
    title: 'How to choose and install the right APK',
    summary: 'Pick the matching CPU architecture (ABI) and install RTLauncher cleanly on Android 8.0 or newer.',
    sections: [
      {
        heading: 'Identifying your device architecture',
        body: 'Most Android phones manufactured since 2017 use 64-bit ARM processors and should install the arm64-v8a build. Older budget phones or legacy tablets may require armeabi-v7a. Emulators and Chromebooks typically use x86_64, while legacy 32-bit x86 emulators use x86. Installing the wrong ABI causes Android to reject the APK with an "App not installed" message before launching.',
      },
      {
        heading: 'Installing over an existing build',
        body: 'Release builds share the package identifier live.starexx and the same signing key. Downloading a newer release APK for the same ABI updates in place and keeps your worlds, settings, and packs intact. Builds from much earlier test periods used older package names (com.starexx.minecraft or live.starexx.rt), which Android treats as separate apps.',
      },
      {
        heading: 'Minimum hardware requirements',
        body: 'RTLauncher requires Android 8.0 (API 26) or newer, at least 2 GB of RAM, and 1.35 GB of free storage before first-time asset preparation begins. Closing background apps before joining heavy worlds or enabling shaders helps prevent Android from terminating the process under low-memory pressure.',
      },
    ],
  },
  {
    id: 'first-time-setup',
    category: 'getting-started',
    audience: 'user',
    title: 'First-time asset preparation and Java 25',
    summary: 'Understand what RTLauncher downloads during initial setup and why no JVM runs during gameplay.',
    sections: [
      {
        heading: 'One-time preparation step',
        body: 'RTLauncher distributes no Minecraft code, textures, sounds, or assets. On first launch after you sign in with an eligible account, the setup screen downloads official Minecraft: Java Edition 26.3 files along with a temporary Java 25 runtime stored privately inside app data. That runtime executes the preparation tool once to unpack resources and indexes into the layout expected by the native engine.',
      },
      {
        heading: 'Why gameplay stays native',
        body: 'After asset preparation completes, the temporary Java process exits and never runs while you play. World simulation, rendering, audio, input, and networking execute directly inside libhorizon_android.so compiled from Rust.',
      },
      {
        heading: 'Keeping the download healthy',
        body: 'Use a stable Wi-Fi connection and keep at least 1.35 GB of free storage before starting preparation. If the download is interrupted by a network drop or screen lock, reopen RTLauncher and allow setup to resume verification of already downloaded files.',
      },
    ],
  },
  {
    id: 'storage-layout',
    category: 'getting-started',
    audience: 'user',
    title: 'Understanding the RTLauncher storage layout',
    summary: 'Locate worlds, shader packs, resource packs, mods, Wardrobe files, logs, and control presets on your device.',
    sections: [
      {
        heading: 'Shared storage directories',
        body: 'When storage access is granted, RTLauncher organizes user-editable content inside a shared folder so you can manage files with any Android file manager. Game content lives under minecraft/, including worlds/, shaderpacks/, resourcepacks/, datapack/, wardrobe/, mods/, and screenshots/.',
      },
      {
        heading: 'Configuration and diagnostics',
        body: 'Touch layouts live under config/controls/ as individual JSON presets, with active.txt recording the active layout name. General touch preferences are stored in config/settings.json, controller settings in config/controls/controller/controller.txt, and game options in options.txt. Diagnostic ZIP exports land in diagnostic/, and transient data is written under cache/.',
      },
      {
        heading: 'Backing up safely',
        body: 'Before testing experimental mods or switching major versions, copy minecraft/worlds/ and config/controls/ to a separate backup folder. Avoid modifying files inside minecraft/worlds/<world> while a world is actively open, or you may trigger a session lock error.',
      },
    ],
  },
  {
    id: 'microsoft-login-guide',
    category: 'getting-started',
    audience: 'user',
    title: 'Signing in with a Microsoft account',
    summary: 'Complete the device-code flow, verify Minecraft: Java Edition ownership, and troubleshoot cancellation.',
    sections: [
      {
        heading: 'Device-code authentication flow',
        body: 'Choose Microsoft from the Accounts screen. RTLauncher displays a short verification code and opens Microsoft’s standard device-login page. Enter the code in your browser, approve the prompt on the account that owns Minecraft: Java Edition, and return to the app while token exchange finishes in the background.',
      },
      {
        heading: 'When Microsoft login is required',
        body: 'Downloading official game files from Mojang servers and connecting to online-mode multiplayer servers both require a valid Microsoft account that owns Java Edition. Canceling login returns directly to the account type selection screen so you can retry or pick another profile type.',
      },
      {
        heading: 'Handling expired tokens',
        body: 'If an online server rejects your session after weeks of inactivity, open Options > Online > Accounts (<SelectedAccount>) and re-authenticate your Microsoft profile. RTLauncher refreshes tokens securely without deleting worlds or local settings.',
      },
    ],
  },
  {
    id: 'elyby-and-offline-profiles',
    category: 'getting-started',
    audience: 'user',
    title: 'Using Ely.by and offline profiles',
    summary: 'Create local offline profiles or authenticate through Ely.by and manage skins.',
    sections: [
      {
        heading: 'Creating an Ely.by account',
        body: 'On the Accounts screen, select Ely.by and enter your registered credentials. RTLauncher validates the session against Ely.by authentication services and lets you load Ely.by skins automatically in the Wardrobe screen when Ely.by skins are enabled.',
      },
      {
        heading: 'Creating an offline profile',
        body: 'Offline profiles let you enter a custom player name for local singleplayer worlds or offline-mode servers. Offline profiles cannot download official Mojang game files or join online-mode servers that verify Microsoft session signatures.',
      },
      {
        heading: 'Switching between profiles',
        body: 'Open Options > Online and tap Accounts (<SelectedAccount>) at any time to switch active profiles, remove old entries, or add another account type without restarting the entire setup flow.',
      },
    ],
  },
  {
    id: 'in-app-updates-rtpatch',
    category: 'getting-started',
    audience: 'user',
    title: 'Using in-app updates, Patch Notes, and delta patches',
    summary: 'Update RTLauncher directly from the title screen and understand smaller RTPATCH1 downloads.',
    sections: [
      {
        heading: 'How the update prompt works',
        body: 'When a newer release exists on GitHub, RTLauncher shows a dark Material 2 dialog on the title screen with three actions: PATCH NOTES, NOT NOW, and UPDATE. Tapping PATCH NOTES opens a clean plain-text release summary (markdown headings and disclaimer footers stripped) with CLOSE and UPDATE buttons.',
      },
      {
        heading: 'How delta patches reduce download size',
        body: 'When a patch asset (rtlauncher-patch-v<old>-to-v<new>_<abi>.rtpatch) is published for your exact installed version and ABI, the updater downloads the smaller binary patch, verifies the SHA-256 of your installed APK, reconstructs the new signed APK locally, and checks the output checksum before handing it to Android’s package installer. If any check fails, it automatically falls back to downloading the full APK.',
      },
      {
        heading: 'Allowing unknown app installs',
        body: 'The first time you update inside the app, Android prompts you to allow installs from RTLauncher. Enable that toggle and tap Install. All worlds, settings, and control presets remain untouched across updates.',
      },
    ],
  },
  {
    id: 'backup-restore-worlds',
    category: 'getting-started',
    audience: 'user',
    title: 'Backing up and transferring singleplayer worlds',
    summary: 'Move vanilla Java Edition worlds between PC and RTLauncher on Android safely.',
    sections: [
      {
        heading: 'Copying a world from PC to Android',
        body: 'Compress your PC save folder (for example .minecraft/saves/MyWorld) into a ZIP archive and copy it to your phone. Extract the folder directly inside minecraft/worlds/ so level.dat sits at minecraft/worlds/MyWorld/level.dat rather than nested an extra directory deep.',
      },
      {
        heading: 'Version compatibility',
        body: 'RTLauncher runs Minecraft: Java Edition 26.3 and supports automatic world upgrades for older 1.8 through 26.2 saves. Always keep an unmodified backup copy before opening an older world in 26.3 so you can revert if a custom structure or datapack expects an earlier version.',
      },
      {
        heading: 'Avoiding session lock conflicts',
        body: 'Close the game completely before copying or renaming world directories. If a previous crash leaves a stale session lock behind, restarting RTLauncher clears normal instances; verify no second copy of the app is running before deleting a lock file manually.',
      },
    ],
  },
  {
    id: 'joining-multiplayer-servers',
    category: 'getting-started',
    audience: 'user',
    title: 'Joining multiplayer servers and LAN worlds',
    summary: 'Connect to Java 26.3 servers, handle authentication modes, and resolve connection timeouts.',
    sections: [
      {
        heading: 'Adding a server',
        body: 'Open Multiplayer from the title screen, tap Add Server, enter a display name and the Java Edition server address (for example play.example.com or host:25565), and save. RTLauncher connects using the standard Java Edition 26.3 network protocol.',
      },
      {
        heading: 'Online-mode versus offline-mode',
        body: 'Public online-mode servers verify your Microsoft session token against Mojang authentication servers and reject offline or Ely.by profiles. Make sure the correct profile is selected under Options > Online > Accounts before connecting.',
      },
      {
        heading: 'Common connection failures',
        body: 'Timeout errors usually indicate a firewall, mobile carrier restriction, or mismatched server version. Verify the server accepts Java Edition 26.3 clients and test on Wi-Fi if cellular NAT blocks the port.',
      },
    ],
  },
  {
    id: 'updating-storage-permissions',
    category: 'getting-started',
    audience: 'user',
    title: 'Managing Android storage access permissions',
    summary: 'Fix missing worlds, unreadable shader packs, or empty controls folders caused by revoked permissions.',
    sections: [
      {
        heading: 'Why shared storage access matters',
        body: 'On Android 11 and newer, accessing a user-visible RTLauncher folder across file managers requires All Files Access. Without it, the app falls back to isolated app-private storage, which looks like a fresh empty installation with missing worlds and controls.',
      },
      {
        heading: 'Restoring access after reinstalling',
        body: 'If you reinstall RTLauncher, grant storage access when prompted on first launch so it reconnects to your existing minecraft/ and config/ directories. Check Android Settings > Apps > RTLauncher > Permissions if files do not appear.',
      },
      {
        heading: 'Using the built-in folder actions',
        body: 'Buttons such as Open Mods Folder in the Mods screen and Open Skin Folder in the Wardrobe open the exact directory RTLauncher reads from, confirming immediately whether shared or private storage is active.',
      },
    ],
  },
  {
    id: 'performance-low-ram-devices',
    category: 'getting-started',
    audience: 'user',
    title: 'Tuning RTLauncher for 2 GB RAM devices',
    summary: 'Practical video and render settings for smooth gameplay on entry-level Android phones.',
    sections: [
      {
        heading: 'Start with render distance and resolution',
        body: 'On devices with 2 GB of RAM, lower render distance to 6–8 chunks and simulation distance to 5–6 chunks. Use the Screen Resolution slider in Video Settings > Display (down to 20–75%) or the Quick Keys Res toggle to cut GPU fill-rate cost dramatically without shrinking UI text.',
      },
      {
        heading: 'Use Video Settings > Advanced wisely',
        body: 'Open Video Settings > Advanced and check the Performance section. Use Battery Mode and Performance Overlay to spot thermal throttling early, disable heavy shader packs, and keep clouds/particles conservative during long sessions.',
      },
      {
        heading: 'Freeing system memory',
        body: 'Android kills foreground games aggressively when total RAM drops low. Close web browsers and video apps before opening large worlds, and keep at least 1.35 GB of free flash storage so shader caches and world saves write smoothly.',
      },
    ],
  },

  // ===================== 2. TOUCH CONTROLS (10) =====================
  {
    id: 'control-editor-basics',
    category: 'touch-controls',
    audience: 'user',
    title: 'Getting started with the native Control Editor',
    summary: 'Add, move, resize, and save custom touch buttons and joysticks without double-drawing.',
    sections: [
      {
        heading: 'Opening the editor',
        body: 'Navigate to Options > Controls > Touch Controls > Customize Controls, or tap Custom HUD inside the Quick Keys menu. The native Android ControlEditorActivity opens with a clean dark #111 sidebar and hides the gameplay overlay so buttons never draw twice.',
      },
      {
        heading: 'Selecting and moving widgets',
        body: 'Tap any button or joystick to select it and edit its properties in the sidebar. You can drag the widget directly on the canvas even while its sidebar is open, then fine-tune exact X, Y, width, and height values.',
      },
      {
        heading: 'Adding new controls and saving',
        body: 'Tap empty canvas space to open the main menu for adding buttons or joysticks, loading presets, fetching default layouts, or saving. Save prompts use the preset name directly without showing a leading "./" prefix. If you exit with unsaved edits, an alert lets you confirm or return to save.',
      },
    ],
  },
  {
    id: 'control-json-schema',
    category: 'touch-controls',
    audience: 'user',
    title: 'Understanding touch control JSON preset files',
    summary: 'Inspect and hand-edit saved control layouts stored inside config/controls/.',
    sections: [
      {
        heading: 'File locations',
        body: 'Each layout is stored as config/controls/<name>.json, and config/controls/active.txt holds the name of the preset currently loaded in gameplay. Using Fetch default retrieves controls/default.json directly from the repository instead of bundling stale defaults in the APK.',
      },
      {
        heading: 'Key widget fields',
        body: 'Button definitions include display label text, normalized or pixel coordinates, dimensions, input mappings, opacity/corner radius, colors, toggle/swipe/pass-through/aim flags, and optional custom image paths. Joysticks define radius, floating mode, auto-sprint threshold, and forward-lock behavior.',
      },
      {
        heading: 'Color format using 0x hex',
        body: 'The Control Editor displays and saves Background Color and Stroke Color using 0x-prefixed hexadecimal notation (for example 0x80000000 or 0xFFF0323E) while remaining backwards compatible with legacy #-prefixed JSON files.',
      },
    ],
  },
  {
    id: 'button-input-mappings',
    category: 'touch-controls',
    audience: 'user',
    title: 'Mapping raw keyboard, mouse, and special actions',
    summary: 'Bind any touch button to keyboard keys, mouse clicks, GUI toggles, or the virtual mouse.',
    sections: [
      {
        heading: 'Supported key names',
        body: 'Buttons accept standard unprefixed key names (such as W, SPACE, ESCAPE, F3, T, SHIFT) as well as KEY_-prefixed forms (KEY_ESCAPE). You can bind multiple actions cleanly depending on the control behavior you need.',
      },
      {
        heading: 'Mouse and special tokens',
        body: 'Use MOUSE_LEFT and MOUSE_RIGHT for attack/break and use/place actions. Special tokens include GUI (toggles HUD/GUI visibility with the same priority as the built-in Quick Keys button) and VIRTUAL_MOUSE (enables cursor control inside menus).',
      },
      {
        heading: 'Label formatting',
        body: 'Button display text accepts arbitrary Unicode symbols, spaces, and short words because ControlsOverlayView renders labels using Android’s native system font rather than a limited bitmap font.',
      },
    ],
  },
  {
    id: 'aim-toggle-bow-bridging',
    category: 'touch-controls',
    audience: 'user',
    title: 'Using Aim mode for bows, crossbows, and bridging',
    summary: 'Hold an action button and steer the camera simultaneously with the same finger.',
    sections: [
      {
        heading: 'Why Aim mode helps on touchscreens',
        body: 'Normally, holding a touch button locks that finger onto the button widget so you cannot pan the camera with it. Turning on Aim passes touch drag deltas from that active finger straight into camera look rotation while keeping the bound key or mouse button pressed.',
      },
      {
        heading: 'Recommended button setup',
        body: 'Enable Aim on your right-click (Use/Place/Bow) button and attack/mine button. Place them comfortably under your right thumb so you can draw a bow, track a moving target, and release without lifting your thumb.',
      },
      {
        heading: 'Avoiding accidental camera jumps',
        body: 'Keep Swipeable and Pass-through configured thoughtfully: if a button sits near the edge of a swipe zone, test sensitivity in a creative world first to dial in comfortable tracking speed.',
      },
    ],
  },
  {
    id: 'floating-joystick-setup',
    category: 'touch-controls',
    audience: 'user',
    title: 'Configuring floating and fixed joysticks',
    summary: 'Keep the left side of the screen clear with floating sticks or lock placement for muscle memory.',
    sections: [
      {
        heading: 'Fixed mode',
        body: 'Fixed joysticks remain visible at the exact X and Y position you choose in the Control Editor. Fixed placement gives consistent thumb feedback and works well on tablets or larger landscape phones.',
      },
      {
        heading: 'Floating mode',
        body: 'Floating joysticks stay hidden until your finger touches anywhere on the left half of the screen, centering the stick beneath your initial touch point. This leaves the viewport cleaner while exploring or building.',
      },
      {
        heading: 'Sizing the outer ring',
        body: 'Choose a radius large enough to distinguish walking from sprinting comfortably. Tiny radii trigger unintentional sprints on small thumb movements, while oversized rings force unnecessary thumb travel.',
      },
    ],
  },
  {
    id: 'auto-sprint-forward-lock',
    category: 'touch-controls',
    audience: 'user',
    title: 'Setting up Auto Sprint and Forward Lock',
    summary: 'Sprint hands-free across long distances by configuring joystick outer-edge thresholds.',
    sections: [
      {
        heading: 'Enabling Auto Sprint',
        body: 'Turn on Auto Sprint with joystick inside Options > Controls > Touch Controls. When dragging your thumb past the outer circle edge of the joystick, RTLauncher engages sprint automatically and drops back to walking when you pull inside.',
      },
      {
        heading: 'Enabling Forward Lock',
        body: 'With Forward Lock turned on inside the joystick properties, pushing straight up sharply past the edge latches forward movement so you can lift your thumb during long flights, boat trips, or straight-line travel. Pull downward or tap the stick again to disengage.',
      },
      {
        heading: 'Troubleshooting missed sprints',
        body: 'Verify the stick widget is not clipped against the device safe-zone border. Give a small margin from the top and side edges so your thumb can move freely past the outer ring without hitting Android gesture navigation.',
      },
    ],
  },
  {
    id: 'custom-button-images',
    category: 'touch-controls',
    audience: 'user',
    title: 'Using custom PNG icons on touch buttons',
    summary: 'Replace default filled shapes with custom transparent PNG sprites from device storage.',
    sections: [
      {
        heading: 'Selecting a PNG',
        body: 'Open a button in the Control Editor and pick a custom PNG image from device storage. When an image is assigned, RTLauncher automatically hides the background fill color, stroke outline, and text label so your sprite renders cleanly.',
      },
      {
        heading: 'Preparing clean assets',
        body: 'Square PNGs with transparent backgrounds (128×128 or 256×256) scale sharply on high-DPI phones without wasting RAM. Avoid massive multi-megabyte photographs since overlay textures stay resident during gameplay.',
      },
      {
        heading: 'Reverting to drawn styling',
        body: 'Clear the image field in the sidebar to restore the button’s fill color, stroke color, corner radius, and text label immediately.',
      },
    ],
  },
  {
    id: 'toggle-swipe-passthrough',
    category: 'touch-controls',
    audience: 'user',
    title: 'Using Toggle, Swipeable, and Pass-through flags',
    summary: 'Understand how button interaction flags change touch handling during combat and building.',
    sections: [
      {
        heading: 'Toggle mode',
        body: 'Toggle buttons latch on the first tap and release on the second tap. This is ideal for Sneak, Sprint, or continuous mining/building without holding a finger down.',
      },
      {
        heading: 'Swipeable buttons',
        body: 'Swipeable buttons activate when a moving finger crosses into them rather than requiring an isolated down-event. Players often use Swipeable on quick hotbar or combo controls.',
      },
      {
        heading: 'Pass-through mode',
        body: 'Pass-through allows touch input to keep reaching the underlying gameplay view when appropriate, helping avoid dead spots near overlapping HUD buttons.',
      },
    ],
  },
  {
    id: 'quick-keys-and-res-toggle',
    category: 'touch-controls',
    audience: 'user',
    title: 'Using Quick Keys, Custom HUD, and the Res toggle',
    summary: 'Access quick actions without cluttering your main layout and scale render resolution in one tap.',
    sections: [
      {
        heading: 'Enabling Quick Keys',
        body: 'Quick Keys are disabled by default for a clean screen. Enable them inside Touch Controls whenever you want compact access to utility shortcuts that stay unaffected by the main controls transparency slider.',
      },
      {
        heading: 'Custom HUD shortcut',
        body: 'Tap Custom HUD inside the Quick Keys menu to jump straight into the Control Editor. Quick Keys closes automatically before opening the editor so overlays never collide.',
      },
      {
        heading: 'Resolution cycling with Res',
        body: 'The Res: <current>% button steps render resolution down by 10% on each tap (100% → 90% → … → 20%) and wraps back to 100% after 20%. It updates immediately without restarting the world.',
      },
    ],
  },
  {
    id: 'fetch-default-controls',
    category: 'touch-controls',
    audience: 'user',
    title: 'Fetching community or repository control presets',
    summary: 'Pull default.json and any extra JSON presets directly from the RTLauncher repository.',
    sections: [
      {
        heading: 'Why default.json is fetched dynamically',
        body: 'RTLauncher no longer bundles a hardcoded default.json inside the APK. Instead, Fetch default pulls JSON files from the repository controls/ folder, prioritizing default.json as the default layout while letting you import additional preset files listed there.',
      },
      {
        heading: 'Handling offline launches',
        body: 'Once downloaded into config/controls/, presets work completely offline. Back up custom layouts under a distinct filename (for example claw.json or tablet.json) so re-fetching defaults never overwrites your personal layout.',
      },
      {
        heading: 'Sharing your layout',
        body: 'Because presets are plain JSON files without embedded absolute device paths when using standard icons, you can share a layout file directly with friends and drop it into config/controls/ on another phone.',
      },
    ],
  },

  // ===================== 3. CONTROLLERS & INPUT (10) =====================
  {
    id: 'pairing-gamepad',
    category: 'controllers',
    audience: 'user',
    title: 'Connecting USB and Bluetooth gamepads',
    summary: 'Pair Xbox, PlayStation, or telescopic Android controllers and lock your input mode.',
    sections: [
      {
        heading: 'Pairing and verification',
        body: 'Connect your controller through Android Bluetooth settings or USB-C/OTG before launching a world. Confirm Android recognizes sticks and triggers cleanly in the system UI, then open Options > Controls > Input Device to select Controller mode.',
      },
      {
        heading: 'Keeping Touch mode locked',
        body: 'RTLauncher defaults to Touch mode and avoids switching back and forth spuriously when background Bluetooth accessories report controller capabilities. You control the active mode explicitly under Options > Controls.',
      },
      {
        heading: 'Settings storage',
        body: 'Controller sensitivity, deadzones, button mappings, and radial pages persist inside config/controls/controller/controller.txt.',
      },
    ],
  },
  {
    id: 'controller-bindings-screen',
    category: 'controllers',
    audience: 'user',
    title: 'Using the Bindings screen (Key Binds layout)',
    summary: 'Search controller actions, rebind buttons, spot conflicts, and reset individual or all bindings.',
    sections: [
      {
        heading: 'Search and category organization',
        body: 'The Bindings page matches Minecraft’s Key Binds screen layout: a top search box filters actions live while hiding empty sections, and centered bold underlined headings separate action groups cleanly.',
      },
      {
        heading: 'Rebinding and conflict highlights',
        body: 'Tap any right-side binding button (it highlights as yellow underlined > ... < while listening) and press the controller button you want to assign. If two actions share the same physical button, the label wraps in yellow brackets [ ... ] so conflicts stand out immediately.',
      },
      {
        heading: 'Resetting bindings',
        body: 'Each row has its own Reset button (disabled while at default) to restore a single action cleanly. The footer provides Reset All Bindings alongside Done.',
      },
    ],
  },
  {
    id: 'radial-menu-setup',
    category: 'controllers',
    audience: 'user',
    title: 'Configuring the Controller Radial Menu',
    summary: 'Create multiple radial pages, assign actions to slots, and customize the opener button.',
    sections: [
      {
        heading: 'Navigating pages',
        body: 'Open Controller Settings and tap Radial Menu. When more than one radial page exists, Prev Page and Next Page controls appear at the top under the search bar so you can jump quickly between pages.',
      },
      {
        heading: 'Editing slots and opener binding',
        body: 'Each row follows the Key Binds layout with a left-aligned label and right-aligned action button. Select a slot to open the action picker screen, where the active action appears as > Selected < in yellow. Use the opener row to rebind the button that opens the radial overlay in play.',
      },
      {
        heading: 'Managing pages',
        body: 'Use Rename, New Page, Delete, and Reset rows directly from the radial list to organize PvP tools, building shortcuts, or camera actions onto separate wheels.',
      },
    ],
  },
  {
    id: 'virtual-mouse-behavior',
    category: 'controllers',
    audience: 'user',
    title: 'How the virtual mouse works in menus',
    summary: 'Navigate inventories and settings screens with a pointer that stays hidden during active gameplay.',
    sections: [
      {
        heading: 'Menu-only visibility',
        body: 'The virtual mouse pointer renders only inside menus (inventory, chests, options, pause screen) and stays hidden during live world gameplay so it never obscures your crosshair or view.',
      },
      {
        heading: 'Removed LMB/RMB overlay clutter',
        body: 'When virtual mouse mode is active, redundant LB/RB mouse helper buttons are hidden so the screen stays uncluttered on mobile displays.',
      },
      {
        heading: 'Toggling from touch or controller',
        body: 'You can invoke virtual mouse from Controls or by assigning VIRTUAL_MOUSE to a custom button in the Control Editor.',
      },
    ],
  },
  {
    id: 'safe-zone-sliders',
    category: 'controllers',
    audience: 'user',
    title: 'Adjusting Safe Zone for cutouts and rounded corners',
    summary: 'Keep HUD elements and controls clear of camera punch-holes and Android gesture bars.',
    sections: [
      {
        heading: 'Single consolidated screen',
        body: 'All safe-zone adjustments live together under a single Safe Zone heading with sliders controlling horizontal and vertical margins cleanly.',
      },
      {
        heading: 'Balancing visibility and screen space',
        body: 'Start with a small inset matching your phone’s notch width. Too large a margin shrinks the playable HUD unnecessarily, while zero margin on curved screens can hide hotbar slots or hearts behind rounded corners.',
      },
    ],
  },
  {
    id: 'mods-button-visibility',
    category: 'controllers',
    audience: 'user',
    title: 'Hiding or showing the Mods button in Pause Menu',
    summary: 'Keep the Pause Menu closer to vanilla by toggling the Mods button from Controls.',
    sections: [
      {
        heading: 'Toggling Mods visibility',
        body: 'Open Options > Controls and use the Mods Button toggle (ON/OFF). Turning it off removes the Mods button from the in-game Pause Menu while keeping Touch Controls and Customize Controls tucked under Controls > Touch Controls.',
      },
      {
        heading: 'Why it is placed in Controls',
        body: 'Putting UI shortcut toggles in Controls keeps the top-level menu layout clean and matches how vanilla-style options menus group interface preferences.',
      },
    ],
  },
  {
    id: 'extra-settings-screen',
    category: 'controllers',
    audience: 'user',
    title: 'Accessing Extra Settings from Controls',
    summary: 'Find optional client settings not duplicated in standard vanilla menus.',
    sections: [
      {
        heading: 'Opening Extra Settings',
        body: 'At the top row of Options > Controls, tap Extra Settings (paired side-by-side with Input Device). This page surfaces optional features that are not already placed directly in Video, Display, or Accessibility screens.',
      },
      {
        heading: 'Keeping settings predictable',
        body: 'Options already accessible on primary screens are intentionally omitted from Extra Settings so changing a setting in one screen never surprises you with duplicate controls elsewhere.',
      },
    ],
  },
  {
    id: 'keyboard-and-dpad-profiles',
    category: 'controllers',
    audience: 'user',
    title: 'Using physical keyboards and D-pad / keypad profiles',
    summary: 'Switch Key Binds between full Keyboard mode and compact D-pad / keypad navigation.',
    sections: [
      {
        heading: 'Input profile switcher',
        body: 'On phones or whenever keypad mode is enabled, Options > Controls > Key Binds displays an Input profile button at the top allowing you to toggle between Keyboard and D-pad / keypad mappings.',
      },
      {
        heading: 'Resolving typing freezes',
        body: 'If an Android device experiences soft-keyboard freezes in text boxes, ensure no third-party overlay app interferes with focus and update to the latest RTLauncher release where Android input handling avoids unstable overlay focus traps.',
      },
    ],
  },
  {
    id: 'controls-transparency-quick-keys',
    category: 'controllers',
    audience: 'user',
    title: 'Tuning Controls Transparency independently of Quick Keys',
    summary: 'Fade main touch buttons while keeping Quick Keys and the GUI toggle crisp and readable.',
    sections: [
      {
        heading: 'Independent opacity behavior',
        body: 'Lowering the Controls Transparency slider makes movement and action buttons subtle during exploration or screenshots without fading out Quick Keys or the GUI toggle button.',
      },
      {
        heading: 'Consistent GUI toggle power',
        body: 'Both the Controls GUI button and the built-in Quick Keys GUI button invoke the exact same underlying toggle path so hiding and restoring the interface always stays in sync.',
      },
    ],
  },
  {
    id: 'control-editor-unsaved-alert',
    category: 'controllers',
    audience: 'user',
    title: 'Preventing accidental loss with unsaved-changes alerts',
    summary: 'Use save confirmation dialogs safely when testing layout tweaks.',
    sections: [
      {
        heading: 'Unsaved-change detection',
        body: 'The Control Editor tracks layout modifications compared to the last loaded or saved state. Attempting to close the editor with pending changes triggers a dark Material 2 confirmation dialog asking whether to discard or stay and save.',
      },
      {
        heading: 'Iterative testing workflow',
        body: 'Save experimental changes under a separate preset name (for example test.json) so your daily layout stays untouched until you verify thumb reach in-game.',
      },
    ],
  },

  // ===================== 4. GRAPHICS & PACKS (10) =====================
  {
    id: 'vulkan-vs-gles',
    category: 'visuals-packs',
    audience: 'user',
    title: 'Choosing between Vulkan and OpenGL ES',
    summary: 'Understand renderer support across arm64-v8a, armeabi-v7a, x86_64, and x86.',
    sections: [
      {
        heading: 'arm64-v8a behavior',
        body: 'Primary arm64-v8a builds render directly through Vulkan for low CPU overhead and shader pack translation. Devices without functioning Vulkan drivers may need a compatible system update or custom Adreno driver.',
      },
      {
        heading: 'Other architectures',
        body: 'On armeabi-v7a, x86_64, and x86 builds, Telemetry lets you switch between Auto, Vulkan, and OpenGL ES if a specific emulator or older GPU hits visual glitches or startup failures.',
      },
    ],
  },
  {
    id: 'custom-gpu-drivers',
    category: 'visuals-packs',
    audience: 'user',
    title: 'Using and resetting custom GPU drivers (Adreno)',
    summary: 'Load custom Turnip/Adreno packages safely and recover if a driver fails to initialize.',
    sections: [
      {
        heading: 'Importing a driver package',
        body: 'Supported Qualcomm Adreno devices can load custom .adpkg or .zip GPU driver packages via libadrenotools through the GPU Drivers settings page. Restart RTLauncher after changing the selected driver.',
      },
      {
        heading: 'Recovering from a bad driver',
        body: 'If a newly imported driver causes a black screen or immediate crash, open Telemetry (or startup recovery) and reset to the system default GPU driver. Always keep note of which driver version worked reliably on your SoC.',
      },
    ],
  },
  {
    id: 'installing-shader-packs',
    category: 'visuals-packs',
    audience: 'user',
    title: 'Installing Iris and OptiFine shader packs',
    summary: 'Add Complementary, BSL, MakeUp, Photon, or Bliss and tune them for mobile GPUs.',
    sections: [
      {
        heading: 'Where to place shader packs',
        body: 'Copy shader .zip files into minecraft/shaderpacks/ inside your RTLauncher storage folder, or share/open the ZIP directly with RTLauncher from your browser or file manager.',
      },
      {
        heading: 'Activating shaders cleanly',
        body: 'Open Video Settings > Shader Packs, select your pack from the list, and allow shader translation to finish. Note that the Shaders screen intentionally omits search-box clutter for a clean list view.',
      },
      {
        heading: 'Mobile tuning tips',
        body: 'Start with a lightweight profile, lower shadow distance and shader resolution, and cap FPS to 30 or 60 to avoid overheating and sudden throttling.',
      },
    ],
  },
  {
    id: 'shader-options-and-fps',
    category: 'visuals-packs',
    audience: 'user',
    title: 'Tuning Shader Options, resolution, and FPS limits',
    summary: 'Balance visual quality, battery life, and thermal stability on Android.',
    sections: [
      {
        heading: 'Per-pack settings',
        body: 'Inside Video Settings > Shader Packs, open Shader Options to toggle volumetric clouds, reflections, AO, and shadow resolution exposed by the pack. Disable reflections and heavy bloom first on mid-range GPUs.',
      },
      {
        heading: 'Combining with Screen Resolution',
        body: 'Adjust the Display Screen Resolution slider (20–100%) alongside shader settings. Running a shader pack at 60–75% internal resolution often looks nearly identical on a small phone screen while doubling frame rate.',
      },
    ],
  },
  {
    id: 'video-settings-display-advanced',
    category: 'visuals-packs',
    audience: 'user',
    title: 'Navigating Video Settings, Display, and Advanced',
    summary: 'Find Fullbright, Screen Resolution, Performance Overlay, Battery Mode, and Calibration quickly.',
    sections: [
      {
        heading: 'Display options',
        body: 'Video Settings > Display holds screen resolution scaling (20–100%) paired directly beside Fullbright so you can adjust clarity and visibility in one row.',
      },
      {
        heading: 'Advanced > Performance',
        body: 'In Video Settings > Advanced, the Performance section groups Battery Mode next to Performance Overlay (Full Stats removed for a cleaner HUD) and exposes wide buttons for Calibrate, Opaque Ice, and Copper Golem Statues.',
      },
    ],
  },
  {
    id: 'resource-packs-guide',
    category: 'visuals-packs',
    audience: 'user',
    title: 'Installing and ordering resource packs',
    summary: 'Layer custom textures, sounds, and fonts inside minecraft/resourcepacks/.',
    sections: [
      {
        heading: 'Adding resource packs',
        body: 'Drop .zip resource packs into minecraft/resourcepacks/. Open Options > Resource Packs, move the pack into the Selected column, and order higher-priority packs at the top so their textures override lower layers.',
      },
      {
        heading: 'Checking pack compatibility',
        body: 'Resource packs built for Java Edition 26.3 give the cleanest texture and UI atlas coverage. Packs from much older versions may display missing purple-and-black blocks or misaligned HUD icons.',
      },
    ],
  },
  {
    id: 'data-packs-guide',
    category: 'visuals-packs',
    audience: 'user',
    title: 'Using data packs in singleplayer worlds',
    summary: 'Add custom recipes, loot tables, advancements, and world generation tweaks.',
    sections: [
      {
        heading: 'World-level versus global folder',
        body: 'Shared data packs can be staged in minecraft/datapack/, while world-specific packs live in minecraft/worlds/<world>/datapacks/. Always back up a world before enabling worldgen-modifying data packs.',
      },
      {
        heading: 'Reloading changes',
        body: 'After editing recipes or functions in a creative test world, run /reload to test data pack updates without quitting to the title screen.',
      },
    ],
  },
  {
    id: 'wardrobe-skins-capes',
    category: 'visuals-packs',
    audience: 'user',
    title: 'Using the Wardrobe for skins and capes',
    summary: 'Switch between Default, Ely.by, and Custom skins, models, and capes from one minimal screen.',
    sections: [
      {
        heading: 'Accessing Wardrobe',
        body: 'Open Options > Skin Customization and tap Wardrobe (placed left of Done). The screen combines the 3D skin preview with three compact rows: Auto-Rotate | Model (Default/Slim), Skin (Ely.by/Custom/Default) | Import Skin, and Capes (Account/Custom/Hidden) | Import Cape.',
      },
      {
        heading: 'Contextual import buttons',
        body: 'Import Skin activates when Skin is set to Custom (disabled for Ely.by and Default). Import Cape activates when Capes is set to Custom (disabled for Account and Hidden).',
      },
      {
        heading: 'File naming',
        body: 'Local textures are stored in minecraft/wardrobe/ as {PlayerName}_skin.png and {PlayerName}_cape.png. Classic skins use 4px arms and Slim skins use 3px arms.',
      },
    ],
  },
  {
    id: 'installing-content-mods',
    category: 'visuals-packs',
    audience: 'user',
    title: 'Installing content mods (.hmod) in RTLauncher',
    summary: 'Place compatible pure-content .hmod files correctly and distinguish them from WASM or native mods.',
    sections: [
      {
        heading: 'Where to drop .hmod files',
        body: 'Place content .hmod files inside minecraft/mods/. Use the Open Mods Folder button on the left of Done inside the Mods screen to verify the exact folder RTLauncher scans.',
      },
      {
        heading: 'What RTLauncher accepts',
        body: 'RTLauncher loads pure content mods using API 0.2 and capabilities = ["registries"] (blocks, items, assets, data). Files containing mod.wasm cannot run as content mods on Android, and native .hnmod Rust mixins must be compiled directly into the APK.',
      },
      {
        heading: 'Reading mod load errors',
        body: 'If a file fails to parse, RTLauncher displays the actual Package::read error message (for example missing field, invalid TOML, or unsupported mod.wasm) so you can identify incompatible packages immediately.',
      },
    ],
  },
  {
    id: 'screenshots-and-sharing',
    category: 'visuals-packs',
    audience: 'user',
    title: 'Capturing and sharing screenshots',
    summary: 'Find high-resolution screenshots taken in-game and keep HUD clean for shots.',
    sections: [
      {
        heading: 'Taking clean shots',
        body: 'Bind F2 to a touch button (or press F2 on a keyboard) to save a screenshot under minecraft/screenshots/. Tap the GUI button in Controls or Quick Keys first to hide touch overlays, hearts, and hotbar for unobstructed captures.',
      },
      {
        heading: 'Sharing files',
        body: 'Screenshots save as standard PNGs readable by any Android gallery app or image editor.',
      },
    ],
  },
];
