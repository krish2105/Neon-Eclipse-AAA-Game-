import { usePlayerStore } from '../../../systems/playerStore'

export default function InteractionPrompt() {
  const prompt = usePlayerStore((s) => s.prompt)
  const show = prompt.visible && !prompt.holding && prompt.progress === 0
  if (!show) return null

  return (
    <div className="pointer-events-none absolute left-1/2 top-[58%] -translate-x-1/2 text-center">
      <div className="flex items-center gap-3 rounded-md border border-neon-cyan/50 bg-black/60 px-5 py-2.5 backdrop-blur">
        <kbd className="flex h-8 w-8 items-center justify-center rounded border border-neon-cyan/70 bg-neon-cyan/10 font-mono text-lg font-bold text-neon-cyan shadow-neon">
          {prompt.key}
        </kbd>
        <span className="font-display text-lg tracking-wide text-cyan-100">
          Hold to <span className="text-neon-cyan">{prompt.label}</span>
        </span>
      </div>
    </div>
  )
}
