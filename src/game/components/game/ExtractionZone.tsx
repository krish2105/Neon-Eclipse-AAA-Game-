import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

import { world } from '../../../systems/world'
import { useGameStore } from '../../../systems/gameStore'
import { useMissionStore } from '../../../systems/missionStore'
import { usePlayerStore } from '../../../systems/playerStore'
import { audio } from '../../../systems/audioManager'
import { computeScore } from '../../../systems/scoringSystem'
import { saveBestScore, clearCheckpoint } from '../../../systems/saveSystem'
import { useSettingsStore } from '../../../systems/settingsStore'
import { difficultyById } from '../../../data/difficulty'
import { EXTRACTION_POS, EXTRACTION_RADIUS } from '../../../data/missionData'

// The final extraction pad. Only "armed" after lockdown (objective >= 6).
// Standing on it while armed completes the mission and computes the score.
export default function ExtractionZone() {
  const ring = useRef<THREE.Mesh>(null)
  const beam = useRef<THREE.Mesh>(null)
  const done = useRef(false)

  useFrame((_, rawDt) => {
    if (useGameStore.getState().phase !== 'playing') return
    const dt = Math.min(rawDt, 0.05)
    const armed = useMissionStore.getState().objectiveIndex >= 6
    const t = performance.now() * 0.001

    if (ring.current) {
      ring.current.rotation.z += dt * (armed ? 1.6 : 0.3)
      const mat = ring.current.material as THREE.MeshBasicMaterial
      mat.color.set(armed ? '#4dffa6' : '#334')
      mat.opacity = armed ? 0.6 + Math.sin(t * 4) * 0.3 : 0.25
    }
    if (beam.current) {
      beam.current.visible = armed
      const mat = beam.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.15 + Math.sin(t * 3) * 0.1
    }

    if (armed && !done.current) {
      const d = Math.hypot(world.playerPos.x - EXTRACTION_POS[0], world.playerPos.z - EXTRACTION_POS[2])
      if (d < EXTRACTION_RADIUS) {
        done.current = true
        completeMission()
      }
    }
  })

  function completeMission() {
    const health = usePlayerStore.getState().health
    const m = useMissionStore.getState()
    m.finalize(performance.now(), health)
    const mult = difficultyById(useSettingsStore.getState().difficulty).scoreMultiplier
    const result = computeScore(useMissionStore.getState().stats, health, mult)
    saveBestScore({ grade: result.grade, score: result.score, timeSeconds: result.timeSeconds })
    clearCheckpoint()
    audio.stopAlarm()
    audio.play('missionComplete')
    useGameStore.getState().missionComplete()
  }

  return (
    <group position={[EXTRACTION_POS[0], 0, EXTRACTION_POS[2]]}>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[EXTRACTION_RADIUS - 0.5, EXTRACTION_RADIUS, 40]} />
        <meshBasicMaterial color="#4dffa6" toneMapped={false} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[EXTRACTION_RADIUS - 0.5, 32]} />
        <meshBasicMaterial color="#0a2a1e" toneMapped={false} transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={beam} position={[0, 6, 0]}>
        <cylinderGeometry args={[EXTRACTION_RADIUS - 0.6, EXTRACTION_RADIUS - 0.6, 12, 20, 1, true]} />
        <meshBasicMaterial color="#4dffa6" toneMapped={false} transparent opacity={0.2} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  )
}
