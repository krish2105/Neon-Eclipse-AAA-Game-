# Neon Eclipse: District Zero

> An original AAA-style cyberpunk **action-stealth** vertical slice that runs entirely in the browser — built with React Three Fiber + Three.js. No backend, no paid assets, no engine install. `npm install && npm run dev`.

[![Play on GitHub Pages](https://img.shields.io/badge/Play%20Now-GitHub%20Pages-00e5ff?style=for-the-badge&logo=github)](https://krish2105.github.io/Neon-Eclipse-AAA-Game-/)
[![Play on Vercel](https://img.shields.io/badge/Play%20Now-Vercel-black?style=for-the-badge&logo=vercel)](https://neon-eclipse-aaa-game.vercel.app/)

## Live demo

- **GitHub Pages:** https://krish2105.github.io/Neon-Eclipse-AAA-Game-/
- **Vercel:** https://neon-eclipse-aaa-game.vercel.app/

---

## What it is

You play a rogue cyber-agent infiltrating **Helix Corp's** neon-drenched relay in District Zero. Sneak or fight through patrols, hack doors and cameras, breach a data vault, survive the lockdown, and reach extraction — a focused **10–15 minute** playable slice of a larger cyberpunk fantasy.

Everything — story, branding, level, enemies, weapon, UI, and audio — is **100% original**. AAA titles were used only as broad inspiration for polish and mission flow.

## Features

- **Playable character roster** — pick from 4 original operatives incl. a pure **human** hero (Kael Rivera), plus Specter/Havoc/Nyx, each with perk mods and a live 3D preview. All characters and enemies use an original **procedural articulated humanoid** with code-driven walk/run/aim/hack/death animation.
- **Third-person shooter-stealth controller** — WASD + full 360° mouse-look, sprint, crouch, jump, pointer-lock shoulder cam, FOV slider.
- **Weapon loadout** — 4 distinct weapons (Ghostline pistol, Rift SMG, Volt shotgun, Longshot DMR) with per-weapon ammo, auto/semi fire, shotgun pellets, reload, and instant switching (1–4 / wheel / Y). Optional **aim assist**.
- **Throwable gadgets** — **Echo Lure** (distraction that pulls guards) and **Arc EMP** (stuns hostiles in a radius); throw **G**, swap **F**.
- **Enemy AI** — patrol → detect (FOV + LOS) → alert → chase → **flank & strafe** → attack → search → return, with squad spread. Patrol Guards + a post-alarm **Elite Vanguard**.
- **Stealth systems** — distance/FOV detection meter, crouch to reduce visibility, gunfire noise that pulls patrols.
- **Hacking + Cyber Scan** — hold-**E** to slice door/cameras/vault; **Q** highlights enemies and devices through walls.
- **Two districts + mission hub** — a Director-style mission select: *Blackout Protocol* (infiltration) and *Redline Cascade* (a combat-forward assault remix), each with its own palette and enemy loadout.
- **Difficulty modes** — Recruit / Agent / Veteran / Legend, scaling damage, health, detection, ammo and score.
- **Gamepad support** — full controller mapping (sticks, triggers, face/shoulder buttons, D-pad weapons) + rumble.
- **Rapier physics (hybrid)** — kinematic player movement plus Rapier-driven **debris bursts** on kills (Medium/High), isolated so it can never crash the core game.
- **Post-processing** — real **Bloom**, optional **SSAO** (High), vignette + chromatic aberration; zero-cost on Low.
- **Photo Mode** — free-orbit camera, FOV/zoom controls, and PNG capture.
- **Shareable run summary** — mission-complete generates a downloadable neon score card + copies a recap.
- **Mission director** — 7-step objective chain, alarm lockdown, extraction, graded score screen (S/A/B/C × difficulty).
- **Full front-end** — main menu, mission hub, character select, loading/briefing, HUD, pause, settings, objective log, game over, mission complete.
- **Performance presets** (Low/Medium/High) + resolution scale + shadow/camera options + accessibility toggles, all persisted to LocalStorage.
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
| **1–4 / Wheel / Y** | Switch weapon |
| **G / F** | Throw gadget / swap gadget |
| **E** (hold) | Interact / Hack |
| **Q** | Cyber Scan |
| **Tab** (hold) | Full objective log |
| **Esc** | Pause (→ Photo Mode from here) |

**Gamepad:** left stick move, right stick look, RT fire, LT aim, A jump, B crouch, X hack, Y weapon, LB scan, RB gadget, D-pad weapon slots, Start pause.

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
