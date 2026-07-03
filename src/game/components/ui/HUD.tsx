import { useEffect, useState } from 'react'
import { Heart, Shield, Zap, Crosshair, ScanEye, AlertTriangle, Bomb, Gamepad2 } from 'lucide-react'
import { usePlayerStore } from '../../../systems/playerStore'
import { useMissionStore } from '../../../systems/missionStore'
import { input } from '../../../systems/inputSystem'
import { PLAYER } from '../../constants'
import { formatTime } from '../../../systems/scoringSystem'
import { missionElapsed } from '../../../systems/missionStore'

export default function HUD() {
  return (
    <div className="pointer-events-none absolute inset-0 select-none">
      <VitalsCluster />
      <CrosshairEl />
      <DetectionMeter />
      <AmmoReadout />
      <WeaponSelector />
      <ScanStatus />
      <GadgetStatus />
      <GamepadGlyph />
      <MissionTimer />
      <AlarmBanner />
      <PointerLockHint />
      {/* screen edge vignette for depth */}
      <div className="absolute inset-0" style={{ boxShadow: 'inset 0 0 200px rgba(0,0,0,0.75)' }} />
    </div>
  )
}

function Bar({ value, max, color, icon, label }: { value: number; max: number; color: string; icon: React.ReactNode; label: string }) {
  const pct = Math.max(0, Math.min(1, value / max)) * 100
  return (
    <div className="flex items-center gap-2">
      <div className="w-5 text-cyan-100/80">{icon}</div>
      <div className="w-48">
        <div className="mb-0.5 flex justify-between font-mono text-[10px] uppercase tracking-widest text-cyan-100/50">
          <span>{label}</span>
          <span>{Math.round(value)}</span>
        </div>
        <div className="stat-bar-track">
          <div className="stat-bar-fill" style={{ width: `${pct}%`, background: color, boxShadow: `0 0 10px ${color}` }} />
        </div>
      </div>
    </div>
  )
}

function VitalsCluster() {
  const health = usePlayerStore((s) => s.health)
  const shield = usePlayerStore((s) => s.shield)
  const stamina = usePlayerStore((s) => s.stamina)
  return (
    <div className="absolute left-6 top-6 space-y-2 hud-panel px-4 py-3">
      <Bar value={health} max={PLAYER.maxHealth} color="#ff3b52" icon={<Heart size={16} />} label="Integrity" />
      <Bar value={shield} max={PLAYER.maxShield} color="#00e5ff" icon={<Shield size={16} />} label="Shield" />
      <Bar value={stamina} max={PLAYER.maxStamina} color="#4dffa6" icon={<Zap size={16} />} label="Stamina" />
    </div>
  )
}

function CrosshairEl() {
  const aiming = usePlayerStore((s) => s.aiming)
  const alerted = usePlayerStore((s) => s.alerted)
  const size = aiming ? 10 : 18
  const color = alerted ? '#ff3b52' : '#00e5ff'
  return (
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
      <Crosshair size={size} color={color} strokeWidth={1.5} style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
    </div>
  )
}

function DetectionMeter() {
  const detection = usePlayerStore((s) => s.detection)
  const alerted = usePlayerStore((s) => s.alerted)
  if (detection < 0.02 && !alerted) return null
  const pct = Math.round(detection * 100)
  const full = detection >= 1
  const color = full ? '#ff3b52' : detection > 0.5 ? '#ffb43d' : '#00e5ff'
  return (
    <div className="absolute left-1/2 top-16 -translate-x-1/2 text-center">
      <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.3em]" style={{ color }}>
        {full ? 'DETECTED' : 'Detection'}
      </p>
      <div className="h-1.5 w-56 overflow-hidden rounded-full bg-black/60 border border-white/10">
        <div className="h-full rounded-full transition-[width] duration-100" style={{ width: `${pct}%`, background: color, boxShadow: `0 0 12px ${color}` }} />
      </div>
    </div>
  )
}

function AmmoReadout() {
  const ammo = usePlayerStore((s) => s.ammo)
  const reserve = usePlayerStore((s) => s.reserve)
  const reloading = usePlayerStore((s) => s.reloading)
  const weaponIndex = usePlayerStore((s) => s.weaponIndex)
  const weapons = usePlayerStore((s) => s.weaponsHud)
  const short = weapons[weaponIndex]?.short ?? 'Weapon'
  return (
    <div className="absolute bottom-24 right-8 hud-panel px-5 py-3 text-right">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan-100/50">{short}</p>
      {reloading ? (
        <p className="font-display text-2xl font-bold text-neon-amber animate-pulse-fast">RELOADING…</p>
      ) : (
        <p className="font-display text-4xl font-bold leading-none">
          <span className={ammo === 0 ? 'text-neon-red' : 'text-white'}>{ammo}</span>
          <span className="text-cyan-100/40 text-2xl"> / {reserve}</span>
        </p>
      )}
    </div>
  )
}

function WeaponSelector() {
  const weaponIndex = usePlayerStore((s) => s.weaponIndex)
  const weapons = usePlayerStore((s) => s.weaponsHud)
  return (
    <div className="absolute bottom-6 right-8 flex gap-1.5">
      {weapons.map((w, i) => {
        const active = i === weaponIndex
        return (
          <div
            key={i}
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 transition-all ${
              active
                ? 'border-neon-cyan bg-neon-cyan/15 shadow-neon'
                : 'border-white/10 bg-black/40'
            }`}
          >
            <span className={`font-mono text-xs ${active ? 'text-neon-cyan' : 'text-cyan-100/40'}`}>{i + 1}</span>
            <span className={`font-display text-sm ${active ? 'text-white' : 'text-cyan-100/50'}`}>{w.short}</span>
          </div>
        )
      })}
    </div>
  )
}

function ScanStatus() {
  const scanActive = usePlayerStore((s) => s.scanActive)
  const scanCooldown = usePlayerStore((s) => s.scanCooldown)
  const ready = scanCooldown >= 1
  return (
    <div className="absolute bottom-6 left-8 hud-panel flex items-center gap-3 px-4 py-2.5">
      <ScanEye size={20} className={scanActive ? 'text-neon-cyan animate-pulse-fast' : ready ? 'text-neon-cyan' : 'text-cyan-100/30'} />
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan-100/50">Cyber Scan [Q]</p>
        <p className="font-display text-sm" style={{ color: scanActive ? '#00e5ff' : ready ? '#4dffa6' : '#8aa' }}>
          {scanActive ? 'SCANNING' : ready ? 'READY' : `CHARGING ${Math.round(scanCooldown * 100)}%`}
        </p>
      </div>
    </div>
  )
}

function GadgetStatus() {
  const name = usePlayerStore((s) => s.gadgetName)
  const charges = usePlayerStore((s) => s.gadgetCharges)
  const ready = usePlayerStore((s) => s.gadgetReady)
  const type = usePlayerStore((s) => s.gadgetType)
  const color = type === 'emp' ? '#b16bff' : '#00e5ff'
  return (
    <div className="absolute bottom-24 left-8 hud-panel flex items-center gap-3 px-4 py-2.5">
      <Bomb size={20} style={{ color: ready ? color : '#8aa' }} className={ready ? '' : 'opacity-50'} />
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan-100/50">Gadget [G] · [F] swap</p>
        <p className="font-display text-sm" style={{ color }}>
          {name} <span className="text-cyan-100/50">×{charges}</span>
        </p>
      </div>
    </div>
  )
}

function GamepadGlyph() {
  const [connected, setConnected] = useState(false)
  useEffect(() => {
    const id = window.setInterval(() => setConnected(input.gamepadConnected), 500)
    return () => window.clearInterval(id)
  }, [])
  if (!connected) return null
  return (
    <div className="absolute bottom-24 left-1/2 -translate-x-1/2">
      <Gamepad2 size={18} className="text-neon-green" />
    </div>
  )
}

function MissionTimer() {
  const [t, setT] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setT(missionElapsed()), 500)
    return () => window.clearInterval(id)
  }, [])
  return (
    <div className="absolute right-8 top-6 hud-panel px-4 py-2 text-right font-mono">
      <p className="text-[10px] uppercase tracking-[0.3em] text-cyan-100/50">Elapsed</p>
      <p className="text-xl text-neon-cyan">{formatTime(t)}</p>
    </div>
  )
}

function PointerLockHint() {
  const [locked, setLocked] = useState(input.pointerLocked)
  useEffect(() => {
    const id = window.setInterval(() => setLocked(input.pointerLocked), 200)
    return () => window.clearInterval(id)
  }, [])
  if (locked) return null
  return (
    <div className="absolute left-1/2 top-[64%] -translate-x-1/2 text-center">
      <div className="rounded-md border border-neon-cyan/40 bg-black/70 px-5 py-2.5 backdrop-blur">
        <p className="font-display text-lg text-neon-cyan">Click to capture mouse</p>
        <p className="font-mono text-[11px] text-cyan-100/60">Move the mouse to look around · 360° · Esc to release</p>
      </div>
    </div>
  )
}

function AlarmBanner() {
  const alarm = useMissionStore((s) => s.alarm)
  if (!alarm) return null
  return (
    <div className="absolute left-1/2 top-28 -translate-x-1/2">
      <div className="flex items-center gap-2 rounded-md border border-neon-red/60 bg-neon-red/10 px-4 py-1.5 animate-pulse-fast">
        <AlertTriangle size={16} className="text-neon-red" />
        <span className="font-display font-semibold uppercase tracking-[0.3em] text-neon-red">Lockdown Active</span>
      </div>
    </div>
  )
}
