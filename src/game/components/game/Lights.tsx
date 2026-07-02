import { useMemo } from 'react'
import { useSettingsStore } from '../../../systems/settingsStore'
import { PRESET_PROFILES } from '../../../data/settings'
import { POINT_LIGHTS } from '../../../data/levelConfig'

// Lighting scales with the graphics preset: fewer dynamic point lights on Low,
// optional shadow-casting key light on High. Most "glow" is faked with emissive
// materials in the level so we keep real light count tiny.
export default function Lights() {
  const preset = useSettingsStore((s) => s.graphics.preset)
  const profile = PRESET_PROFILES[preset]

  const lights = useMemo(() => POINT_LIGHTS.slice(0, profile.maxLights), [profile.maxLights])

  return (
    <>
      <ambientLight intensity={0.55} color="#3a4a7a" />
      <hemisphereLight args={['#3a4d7a', '#0a0812', 0.7]} />
      {/* soft key fill for form; cheap, no shadows */}
      <directionalLight position={[6, 16, 10]} intensity={0.6} color="#9fc0ff" />

      {profile.shadows && (
        <directionalLight
          position={[8, 20, 6]}
          intensity={0.7}
          color="#8fb8ff"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-far={80}
          shadow-camera-left={-40}
          shadow-camera-right={40}
          shadow-camera-top={40}
          shadow-camera-bottom={-40}
        />
      )}

      {lights.map((l, i) => (
        <pointLight
          key={i}
          position={l.pos}
          color={l.color}
          intensity={l.intensity}
          distance={l.distance}
          decay={2}
        />
      ))}
    </>
  )
}
