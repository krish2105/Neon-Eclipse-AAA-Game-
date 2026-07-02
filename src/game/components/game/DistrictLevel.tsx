import { useMemo } from 'react'
import { Text } from '@react-three/drei'
import { BUILDINGS, NEON_SIGNS } from '../../../data/levelConfig'
import { useSettingsStore } from '../../../systems/settingsStore'
import { PRESET_PROFILES } from '../../../data/settings'

// Cover crates rendered to match the street cover colliders in levelConfig.
const CRATES: { pos: [number, number, number]; size: [number, number, number]; color: string }[] = [
  { pos: [-8, 0.75, -2], size: [2, 1.5, 2], color: '#141c2e' },
  { pos: [4, 0.6, -4], size: [2, 1.2, 2], color: '#141c2e' },
  { pos: [0, 0.9, 2], size: [2, 1.8, 2], color: '#101826' },
]

export default function DistrictLevel() {
  const preset = useSettingsStore((s) => s.graphics.preset)
  const shadows = PRESET_PROFILES[preset].shadows

  const signs = useMemo(() => NEON_SIGNS, [])

  return (
    <group>
      {/* rain-slick ground: dark, low-roughness so neon lights reflect */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -15]} receiveShadow>
        <planeGeometry args={[90, 120]} />
        <meshStandardMaterial color="#070912" roughness={0.35} metalness={0.7} />
      </mesh>

      {/* vault floor accent */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -38]}>
        <ringGeometry args={[2.6, 3.4, 48]} />
        <meshBasicMaterial color="#b16bff" toneMapped={false} transparent opacity={0.5} />
      </mesh>

      {/* buildings */}
      {BUILDINGS.map((bld, i) => (
        <mesh key={i} position={bld.center} castShadow={shadows} receiveShadow={shadows}>
          <boxGeometry args={bld.size} />
          <meshStandardMaterial
            color={bld.color}
            emissive={bld.emissive ?? '#000000'}
            emissiveIntensity={bld.emissiveIntensity ?? 0}
            roughness={0.85}
            metalness={0.2}
          />
        </mesh>
      ))}

      {/* emissive window strips on the alley buildings for depth */}
      {[-11, 11].map((x) =>
        [10, 14, 18].map((y) => (
          <mesh key={`${x}-${y}`} position={[x + (x < 0 ? 5.05 : -5.05), y, 15]}>
            <planeGeometry args={[0.1, 1.6]} />
            <meshBasicMaterial color={x < 0 ? '#00e5ff' : '#b16bff'} toneMapped={false} />
          </mesh>
        )),
      )}

      {/* cover crates */}
      {CRATES.map((c, i) => (
        <group key={i} position={c.pos}>
          <mesh castShadow={shadows}>
            <boxGeometry args={c.size} />
            <meshStandardMaterial color={c.color} roughness={0.6} metalness={0.4} />
          </mesh>
          <mesh position={[0, c.size[1] / 2 + 0.01, 0]}>
            <boxGeometry args={[c.size[0] * 1.01, 0.04, c.size[2] * 1.01]} />
            <meshBasicMaterial color="#00e5ff" toneMapped={false} transparent opacity={0.7} />
          </mesh>
        </group>
      ))}

      {/* neon signage */}
      {signs.map((s, i) => (
        <Text
          key={i}
          position={s.pos}
          rotation={[0, s.rotationY, 0]}
          fontSize={s.size ?? 1}
          color={s.color}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor={s.color}
          material-toneMapped={false}
        >
          {s.text}
        </Text>
      ))}

      {/* subtle ground fog planes near start for the alley mood (cheap) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 14]}>
        <planeGeometry args={[10, 20]} />
        <meshBasicMaterial color="#0a1830" transparent opacity={0.25} depthWrite={false} />
      </mesh>
    </group>
  )
}
