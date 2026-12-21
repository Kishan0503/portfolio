import { useEffect, useRef, useState } from 'react'
import { scenes } from './data/content'
import { createScroll, nav } from './engine/scroll'
import { createStage } from './engine/stage'
import useGlassPointer from './hooks/useGlassPointer'

import Loader from './components/Loader'
import Cursor from './components/Cursor'
import Shell from './components/Shell'
import Palette from './components/Palette'
import Core from './components/sections/Core'
import Profile from './components/sections/Profile'
import Tools from './components/sections/Tools'
import Pipeline from './components/sections/Pipeline'
import Runs from './components/sections/Runs'
import Kairos from './components/sections/Kairos'
import Agents from './components/sections/Agents'
import Chat from './components/sections/Chat'
import Contact from './components/sections/Contact'

export default function App() {
  // Motion is always on. The engine and sections still accept `reduced`, so a
  // reduced-motion mode can be wired back in here.
  const reduced = false
  const canvas = useRef(null)
  const [active, setActive] = useState(scenes[0].id)
  const [step, setStep] = useState(0)
  const [paletteOpen, setPaletteOpen] = useState(false)

  useGlassPointer(reduced)

  // Wire the scroll controller, the 3D stage and the scroll-driven UI.
  useEffect(() => {
    const sections = scenes.map((s) => document.getElementById(s.id))
    const scroll = createScroll(sections, reduced)
    nav.go = scroll.go

    const stage = createStage(canvas.current, {
      scenes,
      blend: scroll.blend,
      reduced,
    })

    const root = document.documentElement
    const progress = document.getElementById('prog')
    const track = document.getElementById('track')
    const pipe = document.getElementById('pipeline')
    let lastId = ''
    let lastStep = -1

    const update = () => {
      const y = window.scrollY
      const max = root.scrollHeight - scroll.vh
      const depth = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0
      progress.style.transform = `scaleX(${depth})`

      // Active scene: drives the breadcrumb, the rail and the accent colour.
      const { k, t } = scroll.blend(y)
      const current = scenes[t > 0.5 ? k + 1 : k]
      if (current.id !== lastId) {
        lastId = current.id
        root.style.setProperty('--acc', current.a)
        setActive(current.id)
      }

      // Pinned pipeline: four steps across the section's scroll length.
      const rect = pipe.getBoundingClientRect()
      const span = rect.height - scroll.vh
      const p = span > 0 ? Math.min(1, Math.max(0, -rect.top / span)) : 0
      const nextStep = Math.min(3, Math.floor(p * 4))
      track.style.transform = `scaleX(${Math.max(0.25, Math.min(1, (p * 4 + 1) / 4)).toFixed(3)})`
      if (nextStep !== lastStep) {
        lastStep = nextStep
        setStep(nextStep)
      }
    }
    const remeasure = () => {
      scroll.measure()
      update()
    }

    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', remeasure)
    window.addEventListener('load', remeasure)
    // Web fonts change text height, which moves every scene boundary.
    if (document.fonts?.ready) document.fonts.ready.then(remeasure)
    update()

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', remeasure)
      window.removeEventListener('load', remeasure)
      stage.destroy()
      scroll.destroy()
    }
  }, [reduced])

  return (
    <>
      <Loader reduced={reduced} />
      <Cursor reduced={reduced} />
      <div className="aura" aria-hidden="true" />
      <canvas id="gl" ref={canvas} aria-hidden="true" />
      <div className="vig" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      <Shell
        active={active}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main>
        <Core reduced={reduced} />
        <Profile reduced={reduced} />
        <Tools />
        <Pipeline step={step} />
        <Runs />
        <Kairos />
        <Agents />
        <Chat reduced={reduced} />
        <Contact />
      </main>

      <Palette open={paletteOpen} setOpen={setPaletteOpen} />
    </>
  )
}
