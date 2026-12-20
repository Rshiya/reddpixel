import { useLayoutEffect, useRef } from 'react'
import { useExperience } from '../../stores/useExperience'
import { connectScroll, jumpToPhase, seekJourney } from '../../core/timeline/cinematicController'
import './journey.css'

const phases = ['intro', 'about', 'work', 'contact']
const clamp = (x: number) => Math.max(0, Math.min(1, x))

export default function PhaseNavigation() {
  const phase = useExperience(s => s.currentPhase)
  const open = useExperience(s => s.workCollectionOpen)
  const meter = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const html = document.documentElement
    const story = document.querySelector<HTMLElement>('.story-flow')!
    const about = story.querySelector<HTMLElement>('.about-phase')!
    const work = story.querySelector<HTMLElement>('.works-phase')!
    const oldRestoration = history.scrollRestoration
    history.scrollRestoration = 'manual'
    html.classList.add('journey')
    let stops: number[] = []
    let anchors: number[] = []
    let frame = 0, settle = 0, previousTime = 0
    let camera = 0, immediate = true
    let previousY = 0, previousWidth = 0
    const position = (y: number) => {
      const i = stops.findIndex(end => y <= end)
      return i < 0 ? 5 : i === 0 ? 0 : i - 1 + clamp((y - stops[i-1]) / (stops[i] - stops[i-1]))
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(render) }
    function render(time: number) {
      frame = 0
      const state = useExperience.getState()
      if (state.isContentView || !stops.length) return
      previousY = window.scrollY
      const x = position(previousY)
      meter.current!.style.transform = 'scaleX(' + clamp(previousY / stops[5]) + ')'
      if (!state.isCubeReady) return
      const goal = x < 1 ? x : x < 2 ? 1 : x < 3 ? x - 1 : x < 4 ? 2 : x - 2
      const dt = previousTime ? Math.min(50,time - previousTime) : 16
      const delta = goal - camera
      if (immediate || state.reducedMotion || Math.abs(delta) < .0005) camera = goal
      else camera += delta * (1 - Math.exp(-dt / 74))
      const current = seekJourney(camera)
      if (immediate || delta !== 0) {
        if (!state.isSceneSettling) state.setSceneSettling(true)
        clearTimeout(settle)
        settle = window.setTimeout(() => state.setSceneSettling(false), 850)
      }
      immediate = false
      previousTime = camera === goal ? 0 : time
      if (camera !== goal) schedule()
      const hash = '#' + phases[current]
      if (location.hash !== hash && (location.hash || current)) history.replaceState(null, '', hash)
    }
    const go = (index: number, direct = false) => {
      const state = useExperience.getState()
      if (state.workCollectionOpen) state.requestWorkClose()
      immediate = direct || state.reducedMotion
      window.scrollTo({ top: anchors[index], behavior: immediate ? 'instant' : 'smooth' })
      previousY = window.scrollY
      schedule()
    }
    const read = () => {
      const index = phases.indexOf(location.hash.slice(1) || 'intro')
      if (index >= 0) go(index, true)
    }
    const measure = () => {
      const old = stops.length ? position(previousY) : 0
      const oldAnchor = anchors.findIndex(y => Math.abs(y - previousY) < 3)
      const h = html.clientHeight
      const width = window.innerWidth
      const top = (node: HTMLElement) => node.getBoundingClientRect().top + scrollY
      const a = top(about), w = top(work)
      const end = Math.max(1,story.offsetHeight - h)
      const b = a + about.offsetHeight
      const d = w + work.offsetHeight
      stops = [0, a - h * .62, b - h * .29, Math.max(b - h * .28, w - h * .96), d - h * .52, end]
      anchors = [0, a - h * .07, w - h * .055, end]
      if (previousWidth && previousWidth !== width) {
        const i = Math.min(4,Math.floor(old))
        window.scrollTo({ top: oldAnchor >= 0 ? anchors[oldAnchor] : stops[i] + (old-i)*(stops[i+1]-stops[i]), behavior:'instant' })
        immediate = true
      }
      previousWidth = width
      previousY = scrollY
      schedule()
    }
    const disconnect = connectScroll(go, measure)
    const observer = new ResizeObserver(measure)
    for (const node of [story,about,work]) observer.observe(node)
    const unsubscribe = useExperience.subscribe((s, prev) => {
      if (s.isCubeReady !== prev.isCubeReady || s.reducedMotion !== prev.reducedMotion || s.isContentView !== prev.isContentView) {
        immediate = true
        schedule()
      }
      if (s.workCollectionOpen !== prev.workCollectionOpen) html.classList.toggle('collection-open', s.workCollectionOpen)
    })
    measure()
    read()

    window.addEventListener('resize', measure)
    window.addEventListener('scroll', schedule, { passive:true })
    window.addEventListener('hashchange', read)
    window.addEventListener('popstate', read)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      window.removeEventListener('hashchange', read)
      window.removeEventListener('popstate', read)
      disconnect()
      unsubscribe()
      observer.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(settle)
      useExperience.getState().setSceneSettling(false)
      history.scrollRestoration = oldRestoration
      html.classList.remove('journey','collection-open')
    }
  }, [])

  return <>
    <nav className="journey-nav" hidden={open} aria-label="Portfolio">
      <div className="journey-meter" ref={meter} />
      {phases.map((name,index) => <a key={name} href={'#'+name} aria-current={index === phase ? 'location' : undefined}
        onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          jumpToPhase(index)
        }}>{name}</a>)}
      <a href={'/blog/'+location.search}>Blog ↗</a>
    </nav>
  </>
}
