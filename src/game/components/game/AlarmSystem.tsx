import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useMissionStore } from '../../../systems/missionStore'
import { useGameStore } from '../../../systems/gameStore'

// Pulsing red lockdown lighting through the facility once the alarm is raised.
export default function AlarmSystem() {
  const alarm = useMissionStore((s) => s.alarm)
  const l1 = useRef<THREE.PointLight>(null)
  const l2 = useRef<THREE.PointLight>(null)
  const l3 = useRef<THREE.PointLight>(null)

  useFrame(() => {
    if (!alarm || useGameStore.getState().phase !== 'playing') return
    const t = performance.now() * 0.006
    const pulse = 4 + Math.abs(Math.sin(t)) * 8
    if (l1.current) l1.current.intensity = pulse
    if (l2.current) l2.current.intensity = 4 + Math.abs(Math.sin(t + 1.6)) * 8
    if (l3.current) l3.current.intensity = 4 + Math.abs(Math.sin(t + 3.1)) * 8
  })

  if (!alarm) return null

  return (
    <>
      <pointLight ref={l1} position={[0, 4, -38]} color="#ff2d3b" intensity={6} distance={26} decay={2} />
      <pointLight ref={l2} position={[0, 4, -20]} color="#ff2d3b" intensity={6} distance={24} decay={2} />
      <pointLight ref={l3} position={[6, 4, -8]} color="#ff2d3b" intensity={6} distance={20} decay={2} />
      <ambientLight intensity={0.15} color="#ff3040" />
    </>
  )
}
