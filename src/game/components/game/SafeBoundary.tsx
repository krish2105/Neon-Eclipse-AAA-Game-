import { Component, type ReactNode } from 'react'

// Isolates an optional subsystem (e.g. the Rapier physics layer). If it ever
// throws at render/mount, we render nothing instead of taking down the game.
export default class SafeBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err: unknown) {
    console.warn('[SafeBoundary] subsystem disabled:', err)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
