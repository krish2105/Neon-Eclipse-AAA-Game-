import { useEffect, useRef, useState } from 'react'
import { usePlayerStore } from '../../../systems/playerStore'

export default function DamageOverlay() {
  const damagePulse = usePlayerStore((s) => s.damagePulse)
  const health = usePlayerStore((s) => s.health)
  const [flash, setFlash] = useState(0)
  const timeout = useRef<number | undefined>(undefined)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) { first.current = false; return }
    setFlash(1)
    window.clearTimeout(timeout.current)
    timeout.current = window.setTimeout(() => setFlash(0), 90)
    return () => window.clearTimeout(timeout.current)
  }, [damagePulse])

  const lowHealth = health <= 30
  const lowOpacity = lowHealth ? 0.35 - (health / 30) * 0.2 : 0

  return (
    <div className="pointer-events-none absolute inset-0">
      {/* hit flash */}
      <div
        className="absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: flash,
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(255,40,60,0.55) 100%)',
        }}
      />
      {/* low-health persistent vignette */}
      {lowHealth && (
        <div
          className="absolute inset-0 animate-pulse-fast"
          style={{
            opacity: lowOpacity,
            background: 'radial-gradient(ellipse at center, transparent 45%, rgba(255,20,40,0.8) 100%)',
          }}
        />
      )}
    </div>
  )
}
