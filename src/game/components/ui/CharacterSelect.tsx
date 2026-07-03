import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { useFrame } from '@react-three/fiber'
import { ChevronLeft, Play, User, Zap, Shield, Eye, Gauge } from 'lucide-react'
import { useGameStore } from '../../../systems/gameStore'
import { useSettingsStore } from '../../../systems/settingsStore'
import { audio } from '../../../systems/audioManager'
import { CHARACTERS, characterById } from '../../../data/characters'
import { DIFFICULTIES } from '../../../data/difficulty'
import Humanoid, { createHumanoidDriver } from '../game/Humanoid'

export default function CharacterSelect() {
  const selectedId = useGameStore((s) => s.selectedCharacterId)
  const setCharacter = useGameStore((s) => s.setCharacter)
  const beginLoading = useGameStore((s) => s.beginLoading)
  const goHub = useGameStore((s) => s.goHub)
  const difficulty = useSettingsStore((s) => s.difficulty)
  const setDifficulty = useSettingsStore((s) => s.setDifficulty)

  const character = characterById(selectedId)
  const click = () => audio.play('uiClick')

  const deploy = () => {
    audio.unlock()
    click()
    beginLoading('start')
  }

  return (
    <div className="absolute inset-0 flex flex-col bg-[#05060d]">
      <MenuBackdrop />

      <div className="relative z-10 flex items-center justify-between px-6 py-4 sm:px-10">
        <button className="neon-btn flex items-center gap-2 px-4 py-2 text-sm" onClick={() => { click(); goHub() }}>
          <ChevronLeft size={16} /> Back
        </button>
        <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-[0.3em] title-glow">Select Operative</h1>
        <div className="w-20" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col gap-4 overflow-hidden px-6 pb-6 sm:px-10 lg:flex-row">
        {/* roster */}
        <div className="flex flex-row gap-3 overflow-x-auto lg:w-72 lg:flex-col lg:overflow-y-auto slim-scroll">
          {CHARACTERS.map((c) => {
            const active = c.id === selectedId
            return (
              <button
                key={c.id}
                onMouseEnter={() => audio.play('uiHover')}
                onClick={() => { click(); setCharacter(c.id) }}
                className={`shrink-0 rounded-lg border p-3 text-left transition-all lg:shrink ${
                  active ? 'border-neon-cyan bg-neon-cyan/10 shadow-neon' : 'border-white/10 bg-black/40 hover:border-white/30'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ background: c.colorSecondary, boxShadow: `0 0 8px ${c.colorSecondary}` }} />
                  <span className={`font-display text-lg ${active ? 'text-white' : 'text-cyan-100/70'}`}>{c.name}</span>
                  {c.human && <User size={14} className="text-neon-green" />}
                </div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-100/40">{c.archetype}</p>
              </button>
            )
          })}
        </div>

        {/* preview */}
        <div className="relative min-h-[240px] flex-1 rounded-lg border border-white/10 bg-black/30">
          <Canvas dpr={[1, 1.5]} camera={{ position: [0, 1.4, 4], fov: 42 }}>
            <color attach="background" args={['#080a14']} />
            <ambientLight intensity={0.7} color="#5566aa" />
            <pointLight position={[3, 4, 4]} intensity={60} color={character.colorSecondary} distance={20} />
            <pointLight position={[-3, 2, 2]} intensity={30} color="#3a4d8a" distance={20} />
            <PreviewFigure key={character.id} character={character} />
          </Canvas>
          <div className="pointer-events-none absolute bottom-3 left-4 font-mono text-[10px] uppercase tracking-[0.3em] text-cyan-100/40">
            live model · original procedural rig
          </div>
        </div>

        {/* dossier + difficulty */}
        <div className="flex w-full flex-col gap-4 lg:w-80">
          <div className="hud-panel p-4">
            <h2 className="font-display text-2xl font-bold text-neon-cyan">{character.name}</h2>
            <p className="font-mono text-[10px] uppercase tracking-widest text-neon-pink/80">{character.archetype}</p>
            <p className="mt-2 font-display text-sm text-cyan-100/70">{character.bio}</p>
            <div className="mt-3 space-y-1.5">
              <PerkBar icon={<Shield size={13} />} label="Armor" value={character.perks.healthMod} />
              <PerkBar icon={<Zap size={13} />} label="Shield" value={character.perks.shieldMod} />
              <PerkBar icon={<Gauge size={13} />} label="Speed" value={character.perks.speedMod} />
              <PerkBar icon={<Eye size={13} />} label="Stealth" value={2 - character.perks.detectionMod} />
            </div>
            <p className="mt-2 font-mono text-[11px] text-neon-amber/80">{character.perkBlurb}</p>
          </div>

          <div className="hud-panel p-4">
            <p className="mb-2 font-mono text-xs uppercase tracking-[0.3em] text-neon-pink/80">Threat Level</p>
            <div className="grid grid-cols-2 gap-1.5">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.id}
                  onClick={() => { click(); setDifficulty(d.id) }}
                  className={`rounded px-2 py-1.5 text-left transition-colors ${
                    difficulty === d.id ? 'bg-neon-cyan text-black' : 'bg-white/5 text-cyan-100/70 hover:bg-white/10'
                  }`}
                >
                  <span className="block font-display text-sm font-semibold">{d.name}</span>
                  <span className="block font-mono text-[9px] opacity-70">×{d.scoreMultiplier.toFixed(2)} score</span>
                </button>
              ))}
            </div>
            <p className="mt-2 font-display text-xs text-cyan-100/60">{DIFFICULTIES.find((d) => d.id === difficulty)?.blurb}</p>
          </div>

          <button className="neon-btn neon-btn-primary flex items-center justify-center gap-3 text-lg" onClick={deploy}>
            <Play size={20} /> Deploy
          </button>
        </div>
      </div>
    </div>
  )
}

function PreviewFigure({ character }: { character: ReturnType<typeof characterById> }) {
  const group = useRef<any>(null)
  const driver = useRef(createHumanoidDriver())
  driver.current.state = 'idle'
  useFrame((_, dt) => {
    if (group.current) group.current.rotation.y += dt * 0.5
  })
  return (
    <group ref={group}>
      <Humanoid
        colorPrimary={character.colorPrimary}
        colorSecondary={character.colorSecondary}
        skin={character.skin}
        driver={driver}
        weapon
        castShadow={false}
      />
    </group>
  )
}

function PerkBar({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  const pct = Math.max(0.05, Math.min(1, value / 1.6))
  return (
    <div className="flex items-center gap-2">
      <span className="w-4 text-cyan-100/60">{icon}</span>
      <span className="w-14 font-mono text-[10px] uppercase tracking-wider text-cyan-100/50">{label}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/50">
        <div className="h-full rounded-full" style={{ width: `${pct * 100}%`, background: value >= 1 ? '#4dffa6' : '#ffb43d' }} />
      </div>
    </div>
  )
}

function MenuBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a0618] via-[#05070f] to-[#0a0212]" />
      <div className="absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-neon-violet/20 blur-[120px]" />
      <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-neon-cyan/20 blur-[120px]" />
    </div>
  )
}
