import Lenis from 'lenis'

/**
 * Scroll controller. Owns Lenis (inertial scrolling) and maps a scroll offset
 * to "which two scenes are we between, and how far".
 *
 * For each scene, `a` is the offset where its form should be fully assembled
 * and `b` the offset where it starts leaving. Between one scene's `b` and the
 * next scene's `a` the stage morphs; inside [a, b] it holds.
 */
export function createScroll(sections, reduced) {
  let keys = []
  let vh = window.innerHeight

  const measure = () => {
    vh = window.innerHeight
    keys = sections.map((s) => {
      const a = s.offsetTop - vh * 0.32
      const b = Math.max(a, s.offsetTop + s.offsetHeight - vh * 0.72)
      return { a, b }
    })
  }

  /** @returns {{k:number,t:number}} k = index of the earlier scene, t = 0..1 toward the next */
  const blend = (y) => {
    const n = keys.length
    for (let k = 0; k < n - 1; k++) {
      if (y < keys[k + 1].a) {
        const span = keys[k + 1].a - keys[k].b
        const t = span > 0 ? (y - keys[k].b) / span : 0
        return { k, t: Math.max(0, Math.min(1, t)) }
      }
    }
    return { k: n - 2, t: 1 }
  }

  let lenis = null
  let raf = 0
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true })
    const loop = (time) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
  }

  const go = (id) => {
    const el = document.getElementById(id)
    if (!el) return
    if (lenis) lenis.scrollTo(el, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) })
    else el.scrollIntoView({ behavior: 'auto', block: 'start' })
  }

  measure()

  return {
    measure,
    blend,
    go,
    get vh() {
      return vh
    },
    get smooth() {
      return !!lenis
    },
    destroy() {
      cancelAnimationFrame(raf)
      if (lenis) lenis.destroy()
    },
  }
}

/**
 * Lets any component scroll to a scene without prop drilling. App points
 * `go` at the live scroll controller once it exists.
 */
export const nav = {
  go: (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ block: 'start' })
  },
}
