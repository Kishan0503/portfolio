import { useEffect } from 'react'

/**
 * Adds the class `in` to a scene once it reaches the middle of the screen and
 * removes it when the scene has left the screen, so the reveal animations in
 * globals.css play again every time the visitor arrives at the scene.
 */
export default function useReveal(ref) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      el.classList.add('in')
      return
    }
    const enter = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && el.classList.add('in'),
      { rootMargin: '-30% 0px -30% 0px' },
    )
    const leave = new IntersectionObserver(([entry]) => !entry.isIntersecting && el.classList.remove('in'))
    enter.observe(el)
    leave.observe(el)
    return () => {
      enter.disconnect()
      leave.disconnect()
    }
  }, [ref])
}
