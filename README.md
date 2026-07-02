# Neon Eclipse: District Zero

> An original AAA-style cyberpunk **action-stealth** vertical slice that runs entirely in the browser — built with React Three Fiber + Three.js. No backend, no paid assets, no engine install. `npm install && npm run dev`.

![Neon Eclipse — District Zero](docs/screenshot-placeholder.png)
<!-- Replace docs/screenshot-placeholder.png with a real capture of the alley start. -->

# Neon Eclipse: District Zero

[![Live Demo](https://img.shields.io/badge/Play%20Now-Vercel-black?style=for-the-badge&logo=vercel)](https://neon-eclipse-aaa-game.vercel.app/)

A AAA-inspired cyberpunk stealth action browser game built with React Three Fiber, Three.js, TypeScript, Vite, Zustand, and procedural Web Audio.

## Live Demo

Play here: https://neon-eclipse-aaa-game.vercel.app/_

---

## What it is

You play a rogue cyber-agent infiltrating **Helix Corp's** neon-drenched relay in District Zero. Sneak or fight through patrols, hack doors and cameras, breach a data vault, survive the lockdown, and reach extraction — a focused **10–15 minute** playable slice of a larger cyberpunk fantasy.

Everything — story, branding, level, enemies, weapon, UI, and audio — is **100% original**. AAA titles were used only as broad inspiration for polish and mission flow.

## Features

- **Third-person shooter-stealth controller** — WASD + mouse-look, sprint, crouch, jump, pointer-lock camera with shoulder aim.
- **Hitscan combat** — pulse pistol with ammo, reload, muzzle flash, hit sparks, and screen-shake feedback.
- **Enemy AI** — patrol → detect (FOV + line-of-sight) → alert → chase → attack → search-last-known → return. Patrol Guards and a post-alarm **Elite Vanguard**.
- **Stealth systems** — distance/FOV detection meter, crouch to reduce visibility, gunfire noise that pulls patrols.
- **Hacking** — hold-**E** to slice a security door, two cameras, and the vault core, each with a live progress UI.
- **Cyber Scan (Q)** — highlights enemies and hackable devices through walls on a cooldown.
- **Mission director** — 7-step objective chain, alarm lockdown phase, extraction, and a graded score screen (S/A/B/C).
- **Full front-end** — main menu, loading/briefing, HUD, pause, settings, objective log, game over, mission complete.
- **Performance presets** (Low/Medium/High) + resolution scale + shadow/camera options, all persisted to LocalStorage.
- **Checkpoints** — progress and best score saved to LocalStorage; Continue and Restart-Checkpoint supported.
- **Procedural audio** — every SFX is synthesized with the Web Audio API, so nothing can fail to load.

## Tech stack

| Area | Choice |
|------|--------|
| Build | **Vite** + TypeScript |
| Rendering | **Three.js** via **@react-three/fiber** + **@react-three/drei** |
| State | **Zustand** (four stores: game / player / mission / settings) |
| UI | **React** + **Tailwind CSS** + **lucide-react** icons |
| Persistence | **LocalStorage** (settings, checkpoint, best score) |
| Audio | Web Audio API (procedural) |

> Physics is a lightweight custom kinematic controller (circle-vs-AABB) rather than a full physics engine — deterministic, tiny, and ideal for a hand-authored compact district on a laptop GPU. `@react-three/rapier` is noted as a roadmap upgrade.

## Controls

| Input | Action |
|-------|--------|
| **W A S D** | Move (camera-relative) |
| **Mouse** | Look |
| **Left Click** | Fire |
| **Right Click** | Aim (zoom) |
| **Shift** | Sprint (drains stamina) |
| **Ctrl / C** | Crouch (reduces detection) |
| **Space** | Jump |
| **R** | Reload |
| **E** (hold) | Interact / Hack |
| **Q** | Cyber Scan |
| **Tab** (hold) | Full objective log |
| **Esc** | Pause |

Click the game canvas once to capture the mouse (pointer lock). Press **Esc** to release and pause.

## Run locally on macOS

```bash
npm install
npm run dev
# open http://localhost:5173 in Chrome (Safari / Firefox also supported)
```

## Build & preview

```bash
npm run build      # type-checks (tsc -b) then bundles with Vite
npm run preview    # serve the production build
npm run typecheck  # types only
npm run lint       # eslint
```

## Mission overview — *Blackout Protocol*

1. Start in the neon alley.
2. Cross the patrol street to the **relay station**.
3. **Hack the side door** (hold E).
4. Infiltrate the facility corridor.
5. **Disable both security cameras**.
6. Reach the **data vault**.
7. **Breach the vault core** → triggers **lockdown** + spawns the **Elite Vanguard**.
8. Fight or flee to the **extraction pad**.
9. **Mission Complete** — time, kills, detections, hacks, and an S/A/B/C grade.

## Architecture overview

```
src/
  App.tsx                 phase router (menu/loading/playing/paused/gameOver/complete)
  game/
    GameCanvas.tsx        <Canvas> + renderer quality from settings
    GameRoot.tsx          per-session setup; mounts all subsystems
    constants.ts, controls.ts
    components/game/       Player, ThirdPersonCamera, Enemy(+Spawner),
                           Hackables, SecurityCamera, MissionTriggers,
                           ExtractionZone, WeaponEffects, AlarmSystem, Lights, DistrictLevel
    components/ui/         MainMenu, LoadingScreen, HUD, PauseMenu, SettingsMenu,
                           ObjectiveTracker, InteractionPrompt, HackingProgress,
                           DamageOverlay, GameOver, MissionComplete
  systems/                gameStore, playerStore, missionStore, settingsStore,
                          world (runtime singleton), inputSystem, audioManager,
                          combatSystem, aiSystem, hackingSystem, scoringSystem,
                          saveSystem, progress, performanceSystem
  data/                   missionData, weapons, enemies, levelConfig, settings
  utils/                  math, collision, raycast, localStorage, performance
```

**Key idea:** the frame loop never touches React state. A mutable `world` singleton holds live positions/flags; components read/write it via refs in `useFrame`, and HUD-relevant values are pushed into Zustand at ~14 Hz to avoid per-frame re-renders.

## Performance notes

- Neon "glow" is faked with emissive `meshBasicMaterial` instead of post-processing bloom.
- Dynamic point lights are capped per preset (3 / 5 / 6); Low disables fog and shadows.
- VFX use a fixed pooled set of meshes — zero per-frame allocations.
- Resolution scale (0.5× / 0.75× / 1×) multiplies device pixel ratio.
- Collision is circle-vs-AABB over a small hand-authored box set.

**Targets:** Low ≈ 30 FPS on a MacBook Air, Medium ≈ 45–60 FPS on M-series, High for stronger machines.

## Known limitations

- No full physics engine (custom kinematic controller only).
- "Neon Bloom Glow" toggle is reserved — real post-processing bloom is a roadmap item.
- Single mission / one compact district (by design — this is a vertical slice).
- Gamepad support is not yet wired (keyboard + mouse only).
- Enemy pathfinding is direct-seek, not navmesh — tuned for the open compact layout.

## Roadmap

See [CASE_STUDY.md](CASE_STUDY.md#future-improvements) for the full list.

## Asset credits / licenses

- All 3D geometry, signage text, branding, UI, and the story are **original**.
- Fonts: **Rajdhani** and **Share Tech Mono** via Google Fonts (SIL Open Font License).
- Icons: **lucide-react** (ISC License).
- Audio: fully procedural (Web Audio) — no sampled/copyrighted audio.
- No assets from GTA, Cyberpunk 2077, Watch Dogs, Spider-Man, The Division, or any other game are used.
