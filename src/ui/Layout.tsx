import React from 'react'
import PhaseNavigation from './navigation/PhaseNavigation'

import CustomCursor from './overlay/CustomCursor'
import LandingFooter from './LandingFooter'
import CVMenu from './CVMenu'
import { useExperience } from '../stores/useExperience'

import AboutPhaseUI from './phases/AboutPhaseUI'
import WorksPhaseUI from './phases/WorksPhaseUI'
import ContactPhaseUI from './phases/ContactPhaseUI'

const Layout: React.FC = () => {
  const intro = useExperience(state => state.currentPhase === 0 && !state.isTransitioning)
  return (
    <>
    <PhaseNavigation />
    <div id="dom-root" className="pointer-events-none relative z-10">
      <CustomCursor />
      <main className="story-flow">

        {intro && <CVMenu />}
        <LandingFooter />

        <div className="story-intro" aria-hidden="true" />
        <AboutPhaseUI />
        <div className="story-dive" aria-hidden="true" />
        <WorksPhaseUI />
        <div className="story-end" aria-hidden="true" />
        <ContactPhaseUI />

      </main>
    </div>
    </>
  )
}

export default Layout
