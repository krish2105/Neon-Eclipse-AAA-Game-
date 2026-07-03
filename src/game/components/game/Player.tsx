import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

import { input } from '../../../systems/inputSystem'
import { world } from '../../../systems/world'
import { audio } from '../../../systems/audioManager'
import { usePlayerStore } from '../../../systems/playerStore'
import { useGameStore } from '../../../systems/gameStore'
import { useMissionStore } from '../../../systems/missionStore'
import { useSettingsStore } from '../../../systems/settingsStore'
import { raycastSpheres, type RaySphere } from '../../../utils/raycast'
import { resolveCircleAABB } from '../../../utils/collision'
import { clamp, damp } from '../../../utils/math'
import { PLAYER, CAMERA, COMBAT, SCAN, STEALTH, HACK, WORLD_BOUNDS } from '../../constants'
import { KEYS } from '../../controls'
import { WEAPONS } from '../../../data/weapons'
import type { WeaponHud } from '../../../systems/playerStore'
import Humanoid, { createHumanoidDriver } from './Humanoid'
import { characterById } from '../../../data/characters'
import { GADGETS } from '../../../data/gadgets'

const forwardVec = (yaw: number) => new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw))
const rightVec = (yaw: number) => new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw))

export default function Player() {
  const group = useRef<THREE.Group>(null)
  const muzzle = useRef<THREE.Mesh>(null)
  const gl = useThree((s) => s.gl)

  // ---- per-frame mutable state (never triggers React re-render) ----
  const vel = useRef(new THREE.Vector3())
  const velY = useRef(0)
  const grounded = useRef(true)
  const fireCd = useRef(0)
  const reloadT = useRef(0)
  const health = useRef<number>(PLAYER.maxHealth)
  const shield = useRef<number>(PLAYER.maxShield)
  const stamina = useRef<number>(PLAYER.maxStamina)
  // per-weapon ammo pools, indexed to WEAPONS
  const ammoArr = useRef<number[]>(WEAPONS.map((w) => w.magazine))
  const reserveArr = useRef<number[]>(WEAPONS.map((w) => w.reserve))
  const weaponIdx = useRef(0)
  const leftPrev = useRef(false)
  const sinceDamage = useRef(99)
  const lastDamagePulse = useRef(0)
  const scanTime = useRef(0)
  const scanCd = useRef(0)
  const qHeld = useRef(false)
  const rHeld = useRef(false)
  const switchHeld = useRef(false)
  const gadgetIdx = useRef(0)
  const gadgetCharges = useRef<number[]>(GADGETS.map((g) => g.charges))
  const gadgetCd = useRef(0)
  const gHeld = useRef(false)
  const fHeld = useRef(false)
  const hudAcc = useRef(0)
  const hackTick = useRef(0)
  const muzzleFlash = useRef(0)
  const tmp = useRef(new THREE.Vector3())
  const hackingNow = useRef(false)
  const driver = useRef(createHumanoidDriver())

  useEffect(() => {
    // seed live vitals from the effective session stats (character × difficulty)
    const p = usePlayerStore.getState()
    health.current = world.stats.maxHealth
    shield.current = world.stats.maxShield
    stamina.current = world.stats.maxStamina
    ammoArr.current = WEAPONS.map((w) => w.magazine)
    reserveArr.current = WEAPONS.map((w) => Math.round(w.reserve * world.stats.ammoMod))
    weaponIdx.current = world.stats.startWeapon
    gadgetCharges.current = GADGETS.map((g) => g.charges)
    gadgetIdx.current = 0
    lastDamagePulse.current = p.damagePulse
    world.playerPos.y = 0
    pushWeaponHud()

    input.attach()
    input.setLockTarget(gl.domElement)
    input.onPause = () => {
      const g = useGameStore.getState()
      if (g.phase === 'playing') g.pause()
    }
    const lockOnClick = () => {
      if (useGameStore.getState().phase === 'playing' && !input.pointerLocked) {
        input.requestLock(gl.domElement)
      }
    }
    gl.domElement.addEventListener('mousedown', lockOnClick)

    return () => {
      gl.domElement.removeEventListener('mousedown', lockOnClick)
      input.onPause = null
      input.setLockTarget(null)
      input.detach()
    }
  }, [gl])

  useFrame((_, rawDt) => {
    const phase = useGameStore.getState().phase
    if (phase !== 'playing') return
    const dt = Math.min(rawDt, 0.05)
    const settings = useSettingsStore.getState()
    input.pollGamepad(18)

    // ---------- mouse look ----------
    const md = input.consumeMouse()
    const sens = settings.input.sensitivity * 0.0022
    world.camYaw -= md.x * sens
    const invert = settings.input.invertY ? -1 : 1
    world.camPitch = clamp(
      world.camPitch - md.y * sens * invert,
      CAMERA.minPitch,
      CAMERA.maxPitch,
    )
    world.playerYaw = world.camYaw

    // ---------- movement intent ----------
    const crouch = input.isDown(...KEYS.crouch)
    let moveX = 0
    let moveZ = 0
    if (input.isDown(...KEYS.forward)) moveZ += 1
    if (input.isDown(...KEYS.back)) moveZ -= 1
    if (input.isDown(...KEYS.right)) moveX += 1
    if (input.isDown(...KEYS.left)) moveX -= 1

    const wish = tmp.current.set(0, 0, 0)
    if (moveX !== 0 || moveZ !== 0) {
      const f = forwardVec(world.camYaw).multiplyScalar(moveZ)
      const r = rightVec(world.camYaw).multiplyScalar(moveX)
      wish.copy(f).add(r).normalize()
    }
    const moving = wish.lengthSq() > 0.001

    const wantSprint =
      input.isDown(...KEYS.sprint) && moving && moveZ > 0 && !crouch && stamina.current > PLAYER.staminaSprintThreshold
    const speed = (crouch
      ? PLAYER.crouchSpeed
      : wantSprint
        ? PLAYER.sprintSpeed
        : PLAYER.walkSpeed) * world.stats.speedMod

    // smooth horizontal velocity toward wish
    const targetVX = wish.x * speed
    const targetVZ = wish.z * speed
    vel.current.x = damp(vel.current.x, targetVX, PLAYER.friction, dt)
    vel.current.z = damp(vel.current.z, targetVZ, PLAYER.friction, dt)

    // ---------- jump + gravity ----------
    if (input.isDown(...KEYS.jump) && grounded.current) {
      velY.current = PLAYER.jumpVelocity
      grounded.current = false
    }
    velY.current += PLAYER.gravity * dt
    world.playerPos.y += velY.current * dt
    if (world.playerPos.y <= 0) {
      world.playerPos.y = 0
      velY.current = 0
      grounded.current = true
    }

    // ---------- horizontal move + collision ----------
    let nx = world.playerPos.x + vel.current.x * dt
    let nz = world.playerPos.z + vel.current.z * dt
    ;[nx, nz] = resolveCircleAABB(nx, nz, PLAYER.radius, world.colliders())
    nx = clamp(nx, WORLD_BOUNDS.minX + 0.6, WORLD_BOUNDS.maxX - 0.6)
    nz = clamp(nz, WORLD_BOUNDS.minZ + 0.6, WORLD_BOUNDS.maxZ - 0.6)
    world.playerPos.x = nx
    world.playerPos.z = nz
    world.crouching = crouch

    // ---------- stamina ----------
    if (wantSprint) stamina.current = Math.max(0, stamina.current - PLAYER.staminaDrain * dt)
    else stamina.current = Math.min(world.stats.maxStamina, stamina.current + PLAYER.staminaRegen * dt)

    // ---------- damage bookkeeping / shield regen ----------
    const dmgPulse = usePlayerStore.getState().damagePulse
    if (dmgPulse !== lastDamagePulse.current) {
      lastDamagePulse.current = dmgPulse
      sinceDamage.current = 0
      world.shake = Math.min(1.2, world.shake + settings.input.cameraShake * 0.7)
      if (settings.input.rumble) input.rumble(140, 0.7)
      // pull authoritative values that combatSystem wrote
      const ps = usePlayerStore.getState()
      health.current = ps.health
      shield.current = ps.shield
    }
    sinceDamage.current += dt
    if (sinceDamage.current > PLAYER.shieldRegenDelay && shield.current < world.stats.maxShield) {
      shield.current = Math.min(
        world.stats.maxShield,
        shield.current + PLAYER.shieldRegenRate * world.stats.shieldRegenMod * dt,
      )
    }

    // ---------- death ----------
    if (health.current <= 0 && world.playerAlive) {
      world.playerAlive = false
      usePlayerStore.getState().syncVitals({ alive: false, health: 0 })
      input.exitLock()
      useGameStore.getState().gameOver()
      return
    }

    // ---------- aiming ----------
    world.aiming = input.rightDown

    // ---------- weapon switching ----------
    handleWeaponSwitch()
    const cur = WEAPONS[weaponIdx.current]

    // ---------- reload ----------
    const pressR = input.isDown(...KEYS.reload)
    if (pressR && !rHeld.current) startReload()
    rHeld.current = pressR
    if (reloadT.current > 0) {
      reloadT.current -= dt
      if (reloadT.current <= 0) finishReload()
    }

    // ---------- shooting (semi-auto respects trigger release) ----------
    fireCd.current -= dt
    const wantFire = input.leftDown && (cur.automatic || !leftPrev.current)
    if (wantFire && reloadT.current <= 0 && fireCd.current <= 0) {
      if (ammoArr.current[weaponIdx.current] > 0) fire()
      else if (reserveArr.current[weaponIdx.current] > 0) startReload()
    }
    leftPrev.current = input.leftDown
    muzzleFlash.current = Math.max(0, muzzleFlash.current - dt * 6)

    // ---------- cyber scan ----------
    const pressQ = input.isDown(...KEYS.scan)
    if (pressQ && !qHeld.current && scanTime.current <= 0 && scanCd.current <= 0) activateScan()
    qHeld.current = pressQ
    if (scanTime.current > 0) {
      scanTime.current -= dt
      if (scanTime.current <= 0) scanCd.current = SCAN.cooldown
    } else if (scanCd.current > 0) {
      scanCd.current = Math.max(0, scanCd.current - dt)
    }

    // ---------- gadget (throw / toggle) ----------
    handleGadget(dt)

    // ---------- interaction / hacking ----------
    handleInteraction(dt)

    // ---------- apply transforms ----------
    if (group.current) {
      group.current.position.set(
        world.playerPos.x,
        world.playerPos.y + (crouch ? -0.35 : 0),
        world.playerPos.z,
      )
      group.current.rotation.y = world.playerYaw
    }

    // ---------- drive humanoid animation ----------
    {
      const spd = Math.hypot(vel.current.x, vel.current.z)
      const d = driver.current
      d.speed = Math.min(1, spd / (PLAYER.sprintSpeed * world.stats.speedMod))
      d.aiming = input.rightDown
      d.hitPulse = lastDamagePulse.current
      d.state = !world.playerAlive
        ? 'dead'
        : hackingNow.current
          ? 'hack'
          : input.rightDown
            ? 'aim'
            : wantSprint
              ? 'run'
              : spd > 0.4
                ? 'walk'
                : 'idle'
    }
    if (muzzle.current) {
      const mat = muzzle.current.material as THREE.MeshBasicMaterial
      mat.opacity = muzzleFlash.current
      muzzle.current.visible = muzzleFlash.current > 0.01
    }

    // ---------- throttled HUD sync ----------
    hudAcc.current += dt
    if (hudAcc.current >= 0.07) {
      hudAcc.current = 0
      const det = world.maxDetection()
      usePlayerStore.getState().syncVitals({
        health: Math.round(health.current),
        shield: Math.round(shield.current),
        stamina: Math.round(stamina.current),
        ammo: ammoArr.current[weaponIdx.current],
        reserve: reserveArr.current[weaponIdx.current],
        weaponIndex: weaponIdx.current,
        weaponsHud: buildWeaponHud(),
        reloading: reloadT.current > 0,
        crouching: crouch,
        sprinting: wantSprint,
        aiming: input.rightDown,
        scanActive: scanTime.current > 0,
        scanCooldown: scanTime.current > 0 ? 0 : 1 - scanCd.current / SCAN.cooldown,
        gadgetName: GADGETS[gadgetIdx.current].name,
        gadgetType: GADGETS[gadgetIdx.current].type,
        gadgetCharges: gadgetCharges.current[gadgetIdx.current],
        gadgetReady: gadgetCd.current <= 0 && gadgetCharges.current[gadgetIdx.current] > 0,
        detection: det,
        alerted: det > 0.6 || useMissionStore.getState().alarm,
      })
    }
  })

  // ---------------- helpers ----------------
  function buildWeaponHud(): WeaponHud[] {
    return WEAPONS.map((w, i) => ({
      name: w.name,
      short: w.short,
      ammo: ammoArr.current[i],
      reserve: reserveArr.current[i],
    }))
  }
  function pushWeaponHud() {
    usePlayerStore.getState().setWeapon(weaponIdx.current, buildWeaponHud())
  }

  function handleWeaponSwitch() {
    let next = weaponIdx.current
    if (input.isDown(...KEYS.weapon1)) next = 0
    else if (input.isDown(...KEYS.weapon2)) next = 1
    else if (input.isDown(...KEYS.weapon3)) next = 2
    else if (input.isDown(...KEYS.weapon4)) next = 3

    const cyc = input.isDown(...KEYS.cycleWeapon)
    if (cyc && !switchHeld.current) next = (weaponIdx.current + 1) % WEAPONS.length
    switchHeld.current = cyc

    const wheel = input.consumeWheel()
    if (wheel !== 0) next = (weaponIdx.current + wheel + WEAPONS.length) % WEAPONS.length

    if (next !== weaponIdx.current) {
      weaponIdx.current = next
      reloadT.current = 0
      fireCd.current = 0.15
      leftPrev.current = true // require a fresh click after switching
      audio.play('reload')
      pushWeaponHud()
    }
  }

  // Mild aim assist: nudge the shot toward the enemy nearest the crosshair.
  function aimAssist(eye: THREE.Vector3, dir: THREE.Vector3, alive: typeof world.enemies) {
    if (!useSettingsStore.getState().input.aimAssist) return
    const maxAngle = world.aiming ? 0.14 : 0.06
    const blend = world.aiming ? 0.85 : 0.4
    let bestDot = Math.cos(maxAngle)
    let target: THREE.Vector3 | null = null
    const to = new THREE.Vector3()
    for (const e of alive) {
      to.set(e.pos.x, 1.1, e.pos.z).sub(eye)
      const dist = to.length()
      if (dist < 1.5 || dist > COMBAT.maxShootRange) continue
      to.multiplyScalar(1 / dist)
      const d = to.dot(dir)
      if (d > bestDot) {
        bestDot = d
        target = new THREE.Vector3(e.pos.x, 1.1, e.pos.z)
      }
    }
    if (target) {
      const ideal = target.sub(eye).normalize()
      dir.lerp(ideal, blend).normalize()
    }
  }

  function fire() {
    const cur = WEAPONS[weaponIdx.current]
    fireCd.current = 1 / cur.fireRate
    ammoArr.current[weaponIdx.current] -= 1
    muzzleFlash.current = 1
    audio.play('shoot')

    const eye = world.playerPos.clone()
    eye.y += PLAYER.eyeHeight - (world.crouching ? 0.3 : 0)
    const baseDir = new THREE.Vector3(
      Math.sin(world.camYaw) * Math.cos(world.camPitch),
      Math.sin(world.camPitch),
      Math.cos(world.camYaw) * Math.cos(world.camPitch),
    ).normalize()

    const alive = world.enemies.filter((e) => e.alive)
    aimAssist(eye, baseDir, alive)

    const spheres: RaySphere[] = alive.map((e) => ({
      center: new THREE.Vector3(e.pos.x, 1.1, e.pos.z),
      radius: COMBAT.enemyBodyRadius,
    }))

    world.emitEffect({ type: 'muzzle', pos: [eye.x, eye.y, eye.z], color: cur.color })
    world.raiseNoise(world.playerPos.x, world.playerPos.z, STEALTH.noiseRadiusOnShoot)

    // fire one ray per pellet (shotgun scatters)
    for (let p = 0; p < cur.pellets; p++) {
      const dir = baseDir.clone()
      dir.x += (Math.random() - 0.5) * cur.spread
      dir.y += (Math.random() - 0.5) * cur.spread
      dir.z += (Math.random() - 0.5) * cur.spread
      dir.normalize()

      const hit = raycastSpheres(eye, dir, spheres, Math.min(cur.range, COMBAT.maxShootRange))
      if (hit) {
        const e = alive[hit.index]
        const hp = eye.clone().add(dir.multiplyScalar(hit.distance))
        world.emitEffect({ type: 'hit', pos: [hp.x, hp.y, hp.z], color: e.def.accentColor })
        const killed = e.takeHit(cur.damage)
        if (killed) {
          useMissionStore.getState().incKills()
          world.emitEffect({ type: 'death', pos: [e.pos.x, 1, e.pos.z], color: e.def.accentColor })
        }
      }
    }
  }

  function startReload() {
    const cur = WEAPONS[weaponIdx.current]
    if (reloadT.current > 0 || reserveArr.current[weaponIdx.current] <= 0 || ammoArr.current[weaponIdx.current] >= cur.magazine) return
    reloadT.current = cur.reloadTime
    audio.play('reload')
  }
  function finishReload() {
    const i = weaponIdx.current
    const cur = WEAPONS[i]
    const need = cur.magazine - ammoArr.current[i]
    const take = Math.min(need, reserveArr.current[i])
    ammoArr.current[i] += take
    reserveArr.current[i] -= take
  }

  function handleGadget(dt: number) {
    gadgetCd.current = Math.max(0, gadgetCd.current - dt)

    // toggle gadget type
    const f = input.isDown(...KEYS.gadgetToggle)
    if (f && !fHeld.current) {
      gadgetIdx.current = (gadgetIdx.current + 1) % GADGETS.length
      audio.play('uiClick')
    }
    fHeld.current = f

    // throw
    const g = input.isDown(...KEYS.grenade)
    if (g && !gHeld.current && gadgetCd.current <= 0 && gadgetCharges.current[gadgetIdx.current] > 0) {
      const gad = GADGETS[gadgetIdx.current]
      const dir = new THREE.Vector3(
        Math.sin(world.camYaw) * Math.cos(world.camPitch),
        Math.sin(world.camPitch),
        Math.cos(world.camYaw) * Math.cos(world.camPitch),
      ).normalize()
      const from: [number, number, number] = [
        world.playerPos.x + dir.x * 0.6,
        world.playerPos.y + 1.4,
        world.playerPos.z + dir.z * 0.6,
      ]
      const vel: [number, number, number] = [dir.x * 14, 5.5 + dir.y * 8, dir.z * 14]
      world.throwGadget({ type: gad.type, from, vel, color: gad.color })
      gadgetCharges.current[gadgetIdx.current] -= 1
      gadgetCd.current = 1.0
      audio.play('hackTick')
    }
    gHeld.current = g
  }

  function activateScan() {
    scanTime.current = SCAN.duration
    audio.play('scan')
    world.emitEffect({ type: 'scan', pos: [world.playerPos.x, 0.2, world.playerPos.z] })
  }

  function handleInteraction(dt: number) {
    const store = usePlayerStore.getState()
    // nearest active interactable within range
    let best: (typeof world.interactables)[number] | null = null
    let bestD: number = HACK.interactRange
    for (const it of world.interactables) {
      if (!it.active) continue
      const d = it.pos.distanceTo(world.playerPos)
      if (d < bestD) {
        bestD = d
        best = it
      }
    }

    if (!best) {
      hackingNow.current = false
      if (store.prompt.visible) store.clearPrompt()
      return
    }

    const holding = input.isDown(...KEYS.interact)
    hackingNow.current = holding
    if (holding) {
      best.progress = Math.min(1, best.progress + dt / best.duration)
      hackTick.current += dt
      if (hackTick.current > 0.18) {
        hackTick.current = 0
        audio.play('hackTick')
      }
      if (best.progress >= 1) {
        best.active = false
        audio.play('hackSuccess')
        world.emitEffect({ type: 'hackPulse', pos: [best.pos.x, best.pos.y, best.pos.z], color: '#00e5ff' })
        best.onComplete()
      }
    }
    store.setPrompt({
      visible: true,
      label: best.label,
      key: 'E',
      holding,
      progress: best.progress,
    })
  }

  const character = characterById(useGameStore.getState().selectedCharacterId)

  return (
    <group ref={group}>
      <Humanoid
        colorPrimary={character.colorPrimary}
        colorSecondary={character.colorSecondary}
        skin={character.skin}
        driver={driver}
        weapon
      />
      {/* muzzle flash (near the right-hand weapon, character faces +Z) */}
      <mesh ref={muzzle} position={[-0.34, 1.05, 0.78]} visible={false}>
        <sphereGeometry args={[0.16, 8, 8]} />
        <meshBasicMaterial color="#ffe08a" toneMapped={false} transparent opacity={0} />
      </mesh>
    </group>
  )
}
