import { useExperience, MODES } from '../../stores/useExperience'
import { worldState } from '../../world/worldState'
import { introComposition, INTRO_ROTATION } from '../../world/introComposition'
import { aboutComposition } from '../../world/aboutComposition'

type Pose = typeof worldState
const smooth = (n: number) => n * n * (3 - 2 * n)
const outside = { ...INTRO_ROTATION, cubeX: 0, particleRush: 0, aboutFocus: 0 }
function path(mobile: boolean): Pose[] {
  const intro = { ...outside, ...introComposition(mobile) }
  const center = { ...intro, cameraY: mobile ? 1.1 : .7, cameraZ: mobile ? 6.6 : 4.4, targetX: 0, targetY: 0 }
  const work = { ...outside, cameraX: 0, cameraY: 0, cameraZ: -4, targetX: 0, targetY: 0, targetZ: -20 }
  return [
    intro,
    { ...intro, cameraX: -1.15, targetX: 0, targetY: .1, cubeRotY: -.19, cubeRotX: .14, particleRush: .85 },
    { ...outside, ...aboutComposition(mobile), aboutFocus: 1 },
    { ...center, cubeRotY: -1.48, particleRush: .5 },
    work, { ...work, cameraZ: -8 },
  ]
}
const desktop = path(false)
const phone = path(true)
const keys = Object.keys(worldState) as (keyof Pose)[]
let navigate: ((index: number) => void) | undefined
let refresh: (() => void) | undefined

export function connectScroll(go: typeof navigate, sync: typeof refresh) {
  navigate = go
  refresh = sync
  return () => { navigate = undefined; refresh = undefined }
}
export const syncCameraToLayout = () => {
  if (refresh) refresh()
  else Object.assign(worldState, introComposition(useExperience.getState().isMobile))
}
export function jumpToPhase(index: number) {
  if (Number.isInteger(index) && index >= 0 && index <= 3) navigate?.(index)
}
export const goDeeper = () => jumpToPhase(useExperience.getState().currentPhase + 1)

// A single reversible playhead. No clock or competing tweens on a direction change.
export function seekJourney(position: number) {
  const state = useExperience.getState()
  const poses = state.isMobile ? phone : desktop
  const p = Math.min(3, Math.max(0, position))
  const phase = p < .69 ? 0 : p < 1.45 ? 1 : p < 2.62 ? 2 : 3
  const still = state.reducedMotion
  const t = still ? phase : p
  const segment = t < .32 ? 0 : t < 1 ? 1 : t < 1.44 ? 2 : t < 2 ? 3 : 4
  const stops = [0, .32, 1, 1.44, 2, 3]
  const mix = smooth((t - stops[segment]) / (stops[segment + 1] - stops[segment]))
  const a = poses[segment], b = poses[segment + 1]
  for (const key of keys) worldState[key] = a[key] + (b[key] - a[key]) * mix
  const reading = phase === 1 ? t <= 1.12 : phase === 2 ? t >= 1.86 : phase === 3
  const mode = reading ? MODES.EXPLORE : t < .29 ? MODES.LANDING : MODES.TRAVERSAL
  const moving = mode === MODES.TRAVERSAL
  if (state.currentPhase !== phase || state.mode !== mode || state.isTransitioning !== moving) {
    useExperience.setState({ currentPhase: phase, mode, isTransitioning: moving })
  }
  return phase
}
