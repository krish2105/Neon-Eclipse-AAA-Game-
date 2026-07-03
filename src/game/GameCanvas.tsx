import { Canvas } from '@react-three/fiber'
import { useMemo, Suspense, lazy } from 'react'
import { useSettingsStore } from '../systems/settingsStore'
import { PRESET_PROFILES } from '../data/settings'
import { effectiveDpr } from '../systems/performanceSystem'
import { CAMERA } from './constants'
import GameRoot from './GameRoot'

const PostFX = lazy(() => import('./components/game/PostFX'))

// The single WebGL surface. Renderer quality is driven entirely by the graphics
// preset + resolution-scale so the game can scale from a MacBook Air to a Pro.
export default function GameCanvas() {
  const preset = useSettingsStore((s) => s.graphics.preset)
  const resolutionScale = useSettingsStore((s) => s.graphics.resolutionScale)
  const profile = PRESET_PROFILES[preset]

  const dpr = useMemo(
    () => effectiveDpr(preset, resolutionScale),
    [preset, resolutionScale],
  )

  return (
    <Canvas
      className="absolute inset-0"
      dpr={dpr}
      shadows={profile.shadows}
      gl={{
        antialias: profile.antialias,
        powerPreference: 'high-performance',
        stencil: false,
        depth: true,
        preserveDrawingBuffer: true, // enables Photo Mode canvas capture
      }}
      camera={{ fov: CAMERA.fov, near: 0.1, far: 220, position: [0, 3, 26] }}
    >
      <GameRoot />
      <Suspense fallback={null}>
        <PostFX />
      </Suspense>
    </Canvas>
  )
}
