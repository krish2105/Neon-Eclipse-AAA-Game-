# Case Study — Neon Eclipse: District Zero

*A browser-native, AAA-inspired cyberpunk action-stealth vertical slice built with React Three Fiber.*

---

## Project overview

Neon Eclipse: District Zero is a self-contained third-person action-stealth slice that runs at `localhost:5173` with nothing more than `npm install && npm run dev`. It delivers a complete mission — infiltration, stealth, hacking, combat, an alarm-driven boss beat, and a graded score screen — inside a single dense, hand-authored cyberpunk district. The goal was to prove that a **console-flavoured gameplay loop** can be authored for the web without an engine, a backend, or a single downloaded asset.

## Why I built it

I wanted a portfolio piece that demonstrates *systems* thinking, not just a rendered scene: an input pipeline, a camera rig, an enemy FSM, a stealth model, a mission director, a save system, and a performance-tunable renderer — all cooperating at 60 FPS in a browser tab. A "walk around a pretty scene" demo is common; a **playable, winnable, scored mission** is far rarer and shows I can ship a loop.

## Target platform

**macOS MacBook, Chrome-first, localhost.** Everything is tuned for an integrated/Apple-silicon GPU inside a browser: physically-based lighting kept to a handful of point lights, emissive fakery instead of bloom, pooled particles, and a resolution-scale slider. Safari and Firefox are supported; the layout is desktop-landscape only (16:9 / 16:10 / 21:9).

## Game design goals

1. **Readable in 15 minutes.** One clear route, obvious objective markers, no maze.
2. **Two valid playstyles.** Ghost past patrols, or go loud — the detection and noise systems make both legible.
3. **A rising arc.** Quiet alley → tense street → interior stealth → the vault "point of no return" → chaotic lockdown escape.
4. **Feedback on everything.** Every shot, hit, hack tick, detection, and checkpoint has visual + audio confirmation.

## Gameplay loop

Move → assess (Cyber Scan) → choose stealth or combat → hack an objective → advance → checkpoint. The loop tightens after the vault breach: the alarm raises view distances, spawns the Elite Vanguard, and turns the calm infiltration into an exfiltration under fire.

## Level design

The district is a compact box-geometry layout defined in a single `levelConfig.ts` that is the **shared source of truth for both rendering and collision**, so visuals and physics can never drift. Zones: neon alley → patrol street (with cover crates and sightlines) → relay facade with a hackable side door → interior corridor (two cameras, one interior patrol) → vault chamber → back-out extraction route. Cover placement gives the combat option breathing room; the door/divider gaps create natural stealth funnels.

## Third-person camera design

A shoulder-style follow camera reads a small "camera rig" (`camYaw`, `camPitch`, `aiming`) that the player writes from mouse input each frame. It:
- exponentially damps toward a desired position behind the player,
- pushes out of walls via the same circle-vs-AABB resolver used for movement,
- tightens distance + FOV when aiming,
- applies decaying shake on damage (intensity is a user setting).

A subtle but critical bug surfaced here: giving `useFrame` a numeric **priority** silently disables R3F's automatic render (it assumes you'll render manually). That produced a fully black scene. The fix was to drop the priority and rely on component mount order (Player → Camera) for update sequencing.

## Player controller design

A custom **kinematic** controller rather than a physics engine: direct-but-damped horizontal velocity, gravity + jump on a ground plane, and circle-vs-AABB push-out against the level's box set. Movement is camera-relative; sprint drains stamina, crouch lowers the detection radius, and all vitals live in refs — never React state — inside the frame loop.

## Combat system

Hitscan by design: a ray from the eye along the aim vector is tested against enemy bounding spheres (`raycastSpheres`). This keeps combat cheap and snappy, with muzzle flash, pooled hit sparks, a shield-then-health damage model, screen shake, and a low-health vignette. Firing raises a noise event that pulls nearby patrols — combat and stealth share one world model.

## Enemy AI system

Each enemy is a self-contained state machine (`patrol / idle / alert / chase / attack / search / dead`). Perception is a shared `canSee` helper: range → FOV cone → line-of-sight segment test against geometry. A per-enemy detection meter fills by distance-weighted rate and decays when unseen; crossing full detection counts a detection, plays an alert, and shares the player's last-known position with nearby units. The Elite Vanguard reuses the same brain with higher health, speed, accuracy, and detection multiplier.

## Hacking system

Hackable devices register into the `world` interactable registry. The player finds the nearest in-range device, and holding **E** advances that device's progress; completion fires a callback that mutates the world (open the door collider, disable a camera's perception, trigger the alarm) and records a checkpoint. Cameras are dual-purpose: an active perception source *and* a hack objective.

## Mission system

A 7-step objective chain is driven two ways: **position triggers** (reach relay / enter facility / reach vault) and **hack completions** (door / cameras / vault). A tiny `progress` helper centralizes "advance objective + set + persist checkpoint + chirp" so every trigger behaves identically. The vault breach flips `alarm`, which the spawner, lighting, and audio all subscribe to.

## UI/UX design

A clean sci-fi HUD: health/shield/stamina cluster, center reticle that reacts to alarm state, a top-center detection meter, ammo readout, scan status, mission timer, and an objective card with a hold-Tab full log. Menus (main, loading/briefing, pause, settings, game-over, mission-complete) share a neon Tailwind design language. The settings panel is reused verbatim in both the main menu and the pause menu.

## State management

Four Zustand stores split by concern — `gameStore` (phase machine), `playerStore` (HUD vitals + prompt), `missionStore` (objectives, stats, alarm), `settingsStore` (persisted options). The hard rule: **the render loop never sets React state directly.** A mutable `world` singleton is the real-time truth; HUD values are flushed to Zustand at ~14 Hz, so a 60 FPS frame loop causes ~14 HUD updates/second instead of 60 full re-renders.

## Performance optimization

- Emissive materials fake neon glow — no post-processing bloom pipeline.
- Point lights capped per preset (Low 3 / Med 5 / High 6); Low drops fog + shadows.
- Physically-based light intensities tuned for r0.169's inverse-square falloff.
- VFX are a fixed pool of reused meshes — no per-frame allocation.
- Resolution scale × preset DPR cap keeps fill-rate in budget on integrated GPUs.
- Collision/LOS run over a dozen boxes, not a mesh BVH.

## Challenges solved

- **Black screen from `useFrame` priority** disabling auto-render — diagnosed by introspecting the live Three scene, fixed by removing the priority.
- **PBR lighting darkness** — early candela-style intensities looked pitch-black; retuned to r0.169's falloff.
- **Avoiding re-render storms** — moved all continuous state into refs + a throttled HUD sync.
- **Render/collision drift** — solved by generating both from one `levelConfig`.
- **Stealth that reads clearly** — a single shared perception function powers enemies *and* cameras, so detection feels consistent.

## What I learned

- In R3F, `useFrame` priority is a render-ownership switch, not just an ordering hint.
- Three.js physically-based lights need intensities that "look wrong" numerically to look right on screen.
- The cheapest way to keep a React game fast is to make the frame loop invisible to React.
- One data file feeding both the mesh pass and the physics pass eliminates a whole class of "it looks fine but I walk through it" bugs.

## Future improvements

1. Swap the kinematic controller for `@react-three/rapier` character physics.
2. Real post-processing bloom + optional SSAO gated behind the High preset.
3. Gamepad support (bindings are already documented).
4. Navmesh pathfinding so enemies flank instead of direct-seek.
5. A distraction gadget (throwable) to round out the stealth toolkit.
6. Weapon variety (silenced SMG, EMP) with a switch-weapon slot.
7. Additional districts + a mission-select hub.
8. Animated rigged characters replacing capsule proxies.
9. Difficulty modes tuning detection, damage, and ammo economy.
10. A photo mode + downloadable run summary for the score screen.
