import { useEffect, useRef } from 'react'

/**
 * Load cover: a counter runs to 100, then the cover wipes upward (the wipe
 * itself is the `lift` animation in globals.css, so it clears even if this
 * script never runs).
 */
export default function Loader({ reduced }) {
  const num = useRef(null)

  useEffect(() => {
    if (reduced) return
    const t0 = performance.now()
    let raf = 0
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1150)
      if (num.current) num.current.textContent = Math.round(100 * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [reduced])

  if (reduced) return null
  return (
    <div className="loader" aria-hidden="true">
      <span className="mono">
        KP / workspace
        <br />
        <span className="mute">assembling particles</span>
      </span>
      <b ref={num}>100</b>
    </div>
  )
}
