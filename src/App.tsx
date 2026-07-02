import { useGameStore } from './systems/gameStore'
import GameCanvas from './game/GameCanvas'
import MainMenu from './game/components/ui/MainMenu'
import LoadingScreen from './game/components/ui/LoadingScreen'
import HUD from './game/components/ui/HUD'
import ObjectiveTracker from './game/components/ui/ObjectiveTracker'
import InteractionPrompt from './game/components/ui/InteractionPrompt'
import HackingProgress from './game/components/ui/HackingProgress'
import DamageOverlay from './game/components/ui/DamageOverlay'
import PauseMenu from './game/components/ui/PauseMenu'
import GameOver from './game/components/ui/GameOver'
import MissionComplete from './game/components/ui/MissionComplete'

export default function App() {
  const phase = useGameStore((s) => s.phase)
  const sessionId = useGameStore((s) => s.sessionId)

  const worldMounted = phase === 'playing' || phase === 'paused'

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#04050c] text-white">
      {worldMounted && <GameCanvas key={sessionId} />}

      {phase === 'menu' && <MainMenu />}
      {phase === 'loading' && <LoadingScreen />}

      {phase === 'playing' && (
        <>
          <HUD />
          <ObjectiveTracker />
          <InteractionPrompt />
          <HackingProgress />
          <DamageOverlay />
        </>
      )}

      {phase === 'paused' && <PauseMenu />}
      {phase === 'gameOver' && <GameOver />}
      {phase === 'missionComplete' && <MissionComplete />}
    </div>
  )
}
