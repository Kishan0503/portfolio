import { useEffect, useRef } from 'react'

/**
 * Cursor follower (a dot and a trailing ring) plus magnetic buttons.
 * Only runs for fine pointers; touch devices and reduced motion get neither.
 */
export default function Cursor({ reduced }) {
  const dot = useRef(null)
  const ring = useRef(null)

  useEffect(() => {
    if (reduced || !window.matchMedia('(pointer:fine)').matches) return
    let x = 0
    let y = 0
    let rx = 0
    let ry = 0
    let seen = false
    let pulled = null
    let raf = 0

    const release = (el) => {
      el.style.setProperty('--tx', '0px')
      el.style.setProperty('--ty', '0px')
    }
    const onMove = (e) => {
      x = e.clientX
      y = e.clientY
      if (!seen) {
        seen = true
        rx = x
        ry = y
        document.body.classList.add('has-cur')
      }
      dot.current.style.transform = `translate(${x}px,${y}px)`
      const target = e.target.closest ? e.target : null
      ring.current.classList.toggle('hot', !!(target && target.closest('a,button,.tag,.ask')))

      const magnet = target && target.closest('.btn,.kbd')
      if (magnet) {
        const r = magnet.getBoundingClientRect()
        magnet.style.setProperty('--tx', `${((x - r.left - r.width / 2) * 0.28).toFixed(1)}px`)
        magnet.style.setProperty('--ty', `${((y - r.top - r.height / 2) * 0.38).toFixed(1)}px`)
        if (pulled && pulled !== magnet) release(pulled)
        pulled = magnet
      } else if (pulled) {
        release(pulled)
        pulled = null
      }
    }
    const onLeave = () => {
      document.body.classList.remove('has-cur')
      seen = false
    }
    const follow = () => {
      rx += (x - rx) * 0.16
      ry += (y - ry) * 0.16
      if (ring.current) ring.current.style.transform = `translate(${rx.toFixed(1)}px,${ry.toFixed(1)}px)`
      raf = requestAnimationFrame(follow)
    }

    document.addEventListener('pointermove', onMove)
    document.documentElement.addEventListener('pointerleave', onLeave)
    raf = requestAnimationFrame(follow)
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
      document.body.classList.remove('has-cur')
    }
  }, [reduced])

  return (
    <>
      <div className="cur" ref={dot} aria-hidden="true" />
      <div className="cur-r" ref={ring} aria-hidden="true" />
    </>
  )
}
