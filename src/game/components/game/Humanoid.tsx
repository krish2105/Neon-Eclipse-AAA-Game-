import { useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { animateHumanoid, type HumanoidRefs, type HumanoidState } from '../../anim/humanoidAnim'

export interface HumanoidDriver {
  state: HumanoidState
  speed: number
  aiming: boolean
  hitPulse: number
}

export function createHumanoidDriver(): HumanoidDriver {
  return { state: 'idle', speed: 0, aiming: false, hitPulse: 0 }
}

interface HumanoidProps {
  colorPrimary: string
  colorSecondary: string
  skin: string
  driver: MutableRefObject<HumanoidDriver>
  weapon?: boolean
  weaponColor?: string
  castShadow?: boolean
}

// An original, code-built articulated humanoid. Grouped meshes are posed every
// frame by animateHumanoid via a mutable driver the parent updates (no re-renders).
export default function Humanoid({
  colorPrimary,
  colorSecondary,
  skin,
  driver,
  weapon = false,
  weaponColor = '#05070d',
  castShadow = true,
}: HumanoidProps) {
  const refs = useRef<HumanoidRefs>({
    root: null, hips: null, torso: null, head: null,
    armL: null, armR: null, legL: null, legR: null,
  })
  const phase = useRef(0)
  const deadT = useRef(0)
  const hitT = useRef(5)
  const lastHit = useRef(0)

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const d = driver.current
    const rate = d.state === 'run' ? 13 : 9
    phase.current += dt * (d.speed > 0.05 ? rate * Math.max(0.4, d.speed) : 2.0)

    if (d.state === 'dead') deadT.current += dt
    else deadT.current = 0

    if (d.hitPulse !== lastHit.current) {
      lastHit.current = d.hitPulse
      hitT.current = 0
    } else {
      hitT.current += dt
    }

    animateHumanoid(refs.current, {
      state: d.state,
      speed: d.speed,
      aiming: d.aiming,
      phase: phase.current,
      deadT: deadT.current,
      hitT: hitT.current,
    })
  })

  const bodyMat = { roughness: 0.55, metalness: 0.45 }

  return (
    <group ref={(g) => { refs.current.root = g }}>
      {/* left leg */}
      <group ref={(g) => { refs.current.legL = g }} position={[0.17, 0.95, 0]}>
        <mesh position={[0, -0.46, 0]} castShadow={castShadow}>
          <boxGeometry args={[0.2, 0.92, 0.22]} />
          <meshStandardMaterial color={colorPrimary} {...bodyMat} />
        </mesh>
        <mesh position={[0, -0.94, 0.05]}>
          <boxGeometry args={[0.22, 0.12, 0.34]} />
          <meshStandardMaterial color="#05070d" roughness={0.6} metalness={0.5} />
        </mesh>
      </group>
      {/* right leg */}
      <group ref={(g) => { refs.current.legR = g }} position={[-0.17, 0.95, 0]}>
        <mesh position={[0, -0.46, 0]} castShadow={castShadow}>
          <boxGeometry args={[0.2, 0.92, 0.22]} />
          <meshStandardMaterial color={colorPrimary} {...bodyMat} />
        </mesh>
        <mesh position={[0, -0.94, 0.05]}>
          <boxGeometry args={[0.22, 0.12, 0.34]} />
          <meshStandardMaterial color="#05070d" roughness={0.6} metalness={0.5} />
        </mesh>
      </group>

      {/* torso (carries head + arms) */}
      <group ref={(g) => { refs.current.torso = g }} position={[0, 0.95, 0]}>
        <mesh position={[0, 0.3, 0]} castShadow={castShadow}>
          <boxGeometry args={[0.52, 0.64, 0.3]} />
          <meshStandardMaterial color={colorPrimary} {...bodyMat} />
        </mesh>
        {/* chest accent (emissive) */}
        <mesh position={[0, 0.32, 0.16]}>
          <boxGeometry args={[0.16, 0.42, 0.03]} />
          <meshBasicMaterial color={colorSecondary} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.62, 0]}>
          <boxGeometry args={[0.56, 0.12, 0.34]} />
          <meshStandardMaterial color={colorSecondary} emissive={colorSecondary} emissiveIntensity={0.4} roughness={0.4} />
        </mesh>

        {/* head */}
        <group ref={(g) => { refs.current.head = g }} position={[0, 0.72, 0]}>
          <mesh position={[0, 0.14, 0]} castShadow={castShadow}>
            <boxGeometry args={[0.28, 0.3, 0.3]} />
            <meshStandardMaterial color={skin} roughness={0.5} metalness={0.15} />
          </mesh>
          {/* visor */}
          <mesh position={[0, 0.16, 0.15]}>
            <boxGeometry args={[0.26, 0.09, 0.04]} />
            <meshBasicMaterial color={colorSecondary} toneMapped={false} />
          </mesh>
        </group>

        {/* left arm */}
        <group ref={(g) => { refs.current.armL = g }} position={[0.34, 0.6, 0]}>
          <mesh position={[0, -0.3, 0]} castShadow={castShadow}>
            <boxGeometry args={[0.14, 0.64, 0.14]} />
            <meshStandardMaterial color={colorPrimary} {...bodyMat} />
          </mesh>
        </group>

        {/* right arm (+ optional weapon) */}
        <group ref={(g) => { refs.current.armR = g }} position={[-0.34, 0.6, 0]}>
          <mesh position={[0, -0.3, 0]} castShadow={castShadow}>
            <boxGeometry args={[0.14, 0.64, 0.14]} />
            <meshStandardMaterial color={colorPrimary} {...bodyMat} />
          </mesh>
          {weapon && (
            <group position={[0, -0.62, 0.02]}>
              <mesh position={[0, 0, 0.22]}>
                <boxGeometry args={[0.1, 0.14, 0.5]} />
                <meshStandardMaterial color={weaponColor} roughness={0.4} metalness={0.7} emissive={colorSecondary} emissiveIntensity={0.25} />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  )
}
