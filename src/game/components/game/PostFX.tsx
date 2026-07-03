import * as THREE from 'three'
import { EffectComposer, Bloom, Vignette, ChromaticAberration, SSAO } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { useSettingsStore } from '../../../systems/settingsStore'
import SafeBoundary from './SafeBoundary'

const CA_OFFSET = new THREE.Vector2(0.0006, 0.0006)

// Premium post stack. Gated by preset: Low renders nothing (zero cost), Medium
// gets bloom + vignette + subtle chromatic aberration, High can add SSAO.
// Wrapped in SafeBoundary so a shader/driver hiccup can never crash the game.
export default function PostFX() {
  const preset = useSettingsStore((s) => s.graphics.preset)
  const bloom = useSettingsStore((s) => s.graphics.bloom)
  const ssao = useSettingsStore((s) => s.graphics.ssao)

  if (preset === 'low') return null
  const useSSAO = ssao && preset === 'high'

  return (
    <SafeBoundary>
      <EffectComposer multisampling={preset === 'high' ? 4 : 0} enableNormalPass={useSSAO}>
        {useSSAO ? (
          <SSAO
            blendFunction={BlendFunction.MULTIPLY}
            samples={16}
            radius={0.08}
            intensity={18}
            luminanceInfluence={0.5}
            worldDistanceThreshold={20}
            worldDistanceFalloff={5}
            worldProximityThreshold={0.4}
            worldProximityFalloff={0.1}
          />
        ) : (
          <></>
        )}
        {bloom ? (
          <Bloom intensity={0.7} luminanceThreshold={0.2} luminanceSmoothing={0.9} mipmapBlur radius={0.6} />
        ) : (
          <></>
        )}
        <ChromaticAberration offset={CA_OFFSET} radialModulation={false} modulationOffset={0} />
        <Vignette eskil={false} offset={0.28} darkness={0.72} />
      </EffectComposer>
    </SafeBoundary>
  )
}
