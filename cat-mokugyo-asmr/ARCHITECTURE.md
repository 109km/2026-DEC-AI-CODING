# Meowkugyo (`cat-mokugyo`) Architecture & Debug Guide

Quick map of every subsystem so bugs, audio tweaks, UI edits, and 3D scene changes can be located in seconds.

## Directory Layout

| Area | File(s) | Responsibility |
| --- | --- | --- |
| **Entry & Wiring** | `src/main.js` | Boots `GameStore`, `SoundEngine`, `AsmrSleepEngine`, `DioramaScene`, `AppUI`, `MonkRhythmSequencer`, `BandSequencer`; connects user taps, preview flows, keyboard shortcuts, Sleep Mode timer, and `visibilitychange`. |
| **State & Persistence** | `src/state/store.js` | Single source of truth (`meowkugyo_save_v2` in `localStorage` / XHS storage), unlocks, shared Auto/Sleep knocking rate, and one-time state migrations. |
| **Catalog & Data** | `src/data/catalog.js`, `i18n.js`, `fortunes.js`, `worldScenes.js`, `worldSongs.js`, `sceneAsmrProfiles.js` | Pure static definitions for cats/hats/instruments (`catalog.js`), EN/ZH UI copy (`i18n.js`), atmospheres/wishes/fortune slips (`fortunes.js`), 13 scenes (`worldScenes.js`), 7-cat band songs (`worldSongs.js`), and per-scene ASMR foley layers (`sceneAsmrProfiles.js`). |
| **Instrument Audio** | `src/audio/soundEngine.js` | Web Audio `masterGain (0.85) -> DynamicsCompressor -> destination` + quiet-room convolver reverb. Lazy LRU MP3 sample loader (`fish:*`, `bowl:*`, `foley:*`) with per-instrument loudness trims (`FISH_GAIN_TRIM`, `BOWL_GAIN_TRIM`) and profile-matched modal synthesis fallback. |
| **Sleep & Ambient Audio** | `src/audio/asmrEngine.js`, `foleyEvents.js`, `realisticFoley.js` | Per-scene ASMR engine & Sleep Mode rhythm scheduler (`asmrEngine.js`, unity `instrumentGain -> soundEngine.masterGain`), 16 physically-modeled one-shot Web Audio foley event synthesizers (`foleyEvents.js`), and real MP3 / acoustic ambient loops (`realisticFoley.js`). |
| **Rhythm Sequencers** | `src/audio/monkRhythm.js`, `bandSequencer.js` | Auto-Chant liturgical woodblock/bowl cadence and 7-Cat Band song playback. |
| **3D Engine & Loop** | `src/scene/DioramaScene.js`, `soloCatAnimator.js`, `bandStage.js`, `catPortraitRenderer.js` | Core Three.js renderer, adaptive DPR & FPS pacing, lighting, camera, pointer input, and `dispose()` (`DioramaScene.js`); solo/sleep cat pose state machine, mallet contact-IK, eyes, and recoil (`soloCatAnimator.js`); 7-cat band stage & animation (`bandStage.js`); offscreen cached 3D cat headshot renderer (`catPortraitRenderer.js`). |
| **3D Rigs & Textures** | `src/scene/catBuilder.js`, `catCoatTextures.js`, `catHatMesh.js`, `cuteHatBuilders.js`, `worldHatBuilders.js`, `mokugyoBuilder.js`, `mokugyoTextures.js`, `bowlBuilder.js`, `disposeUtils.js` | 3D cat rig & expressions (`catBuilder.js`), procedural cat coat/paw textures & specs (`catCoatTextures.js`), hat dispatcher & builders (`catHatMesh.js` + `*HatBuilders.js`), wooden fish meshes & canvas textures (`mokugyoBuilder.js`, `mokugyoTextures.js`), alms bowls (`bowlBuilder.js`), and recursive GPU cleanup (`disposeUtils.js`). |
| **3D Stage & Worlds** | `src/scene/shrineBuilder.js`, `src/scene/worlds/index.js`, `src/scene/worlds/*World.js` (+ `route66Textures.js`, `route66Landmarks.js`) | Mounts Home room (`homeRoomWorld.js`) or lazily `import()`s the active travel world on demand (only 1 world in GPU VRAM at a time, guarded by `surroundLoadSeq` against rapid switching). |
| **UI & Styles** | `src/ui/appUI.js`, `audioSheets.js`, `catalogSheets.js`, `src/style.css`, `src/styles/*.css`, `src/platform/xhsBridge.js` | Core HUD, dock, modals & event wiring (`appUI.js`), Sleep/Scene audio sheets (`audioSheets.js`), World/Cats/Band/Instruments/Fortunes sheets (`catalogSheets.js`), cascade-ordered modular stylesheets (`src/styles/base.css`, `sheets.css`, `world-band.css`, `sleep-asmr.css`, `mobile-and-overlays.css`, `zen-hud-and-compat.css`), and Xiaohongshu minitool bridge. |

## Where to Look First for Common Issues

- **Instrument loudness / balance**: `FISH_GAIN_TRIM` & `BOWL_GAIN_TRIM` in `src/audio/soundEngine.js`; Sleep Mode unity routing (`instrumentGain`) in `src/audio/asmrEngine.js`.
- **Wrong sound on first knock**: `SoundEngine._decodeSampleKey` / `playRealMokugyo` / `playAlmsBowlNote` in `src/audio/soundEngine.js` (awaits exact profile decode; never substitutes another instrument).
- **One-shot ambient foley sounds (clock, chimes, crickets, birds, thunder, etc.)**: `src/audio/foleyEvents.js` (synthesizers) and `src/data/sceneAsmrProfiles.js` (per-scene layer tuning).
- **Cat eyes / expressions / sleep poses**: `src/scene/catBuilder.js` (eye meshes) and `src/scene/soloCatAnimator.js` (`_updateSoloCat`, `_updateCatEyes`: `sitSleepEyesGroup` for sitting-asleep vs `sleepEyesGroup` for lying-down `sleep_lie`).
- **Mallet hit height / clipping**: `_getWoodenFishSurfaceY()`, `_getAlmsBowlRimY()`, and `_solveContactPawRx()` in `src/scene/soloCatAnimator.js`.
- **Cat coat colors / fur patterns / hats**: `src/scene/catCoatTextures.js` (coats & breed specs) and `src/scene/catHatMesh.js` (hat dispatch).
- **Bowl or fish shading / UVs**: `src/scene/bowlBuilder.js` (note `LatheGeometry` maps canvas `y=0..210` to interior, `y=265..512` to exterior), `src/scene/mokugyoBuilder.js`, and `src/scene/mokugyoTextures.js`.
- **7-Cat Band stage / seats / clicks**: `src/scene/bandStage.js`.
- **UI sheets & modals**: `src/ui/appUI.js` (HUD, dock, More menu, modals), `src/ui/audioSheets.js` (Sleep Mixer & Scene Audio), `src/ui/catalogSheets.js` (World, Cats, Instruments, Band, Fortunes).
- **CSS styling**: `src/style.css` imports 6 ordered sheets in `src/styles/` — preserve `@import` order so cascade overrides remain intact.
- **Memory / GPU leaks**: Always call `disposeObject3D(root)` before removing dynamic rigs, mark reusable cached `CanvasTexture`s with `userData = { shared: true }`, and avoid allocating `THREE.Vector3` inside `animate()` or pointer handlers.

## Build Targets

- `npm run dev` — Local Vite dev server on `http://localhost:5174/`
- `npm run build` — Production web bundle (`dist/`) with `three-vendor` chunk + per-world lazy chunks
- `npm run build:xhs` — Single-file ES2017/Chrome 61 offline ZIP (`cat-mokugyo-xhs.zip`) for Xiaohongshu
