import { useEffect } from 'react'

/**
 * Feeds the cursor position to whichever glass pane is under it, as CSS
 * variables: --mx/--my for the spotlight, --rx/--ry for panes that tilt.
 */
export default function useGlassPointer(reduced) {
  useEffect(() => {
    let tilted = null
    const flatten = (el) => {
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
    }
    const onMove = (e) => {
      const glass = e.target.closest && e.target.closest('.glass')
      if (tilted && tilted !== glass) {
        flatten(tilted)
        tilted = null
      }
      if (!glass) return
      const r = glass.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      glass.style.setProperty('--mx', `${x}px`)
      glass.style.setProperty('--my', `${y}px`)
      if (glass.classList.contains('tilt') && !reduced) {
        glass.style.setProperty('--ry', `${(x / r.width - 0.5) * 8}deg`)
        glass.style.setProperty('--rx', `${(0.5 - y / r.height) * 8}deg`)
        tilted = glass
      }
    }
    document.addEventListener('pointermove', onMove)
    return () => document.removeEventListener('pointermove', onMove)
  }, [reduced])
}
