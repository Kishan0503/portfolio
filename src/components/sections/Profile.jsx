import { useEffect, useRef } from 'react'
import Glass, { PaneHeader } from '../Glass'
import Heading from '../Heading'
import Scene from '../Scene'
import { identity, stats, timeline } from '../../data/content'

/** Counts a figure up from zero the first time it scrolls into view. */
function Stat({ value, suffix, label, reduced }) {
  const el = useRef(null)
  const decimals = value % 1 ? 1 : 0

  useEffect(() => {
    const node = el.current
    if (!node || reduced || !('IntersectionObserver' in window)) return
    let raf = 0
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return
        io.disconnect()
        const t0 = performance.now()
        const step = (t) => {
          const k = Math.min(1, (t - t0) / 1200)
          node.textContent = (value * (1 - Math.pow(1 - k, 3))).toFixed(decimals) + suffix
          if (k < 1) raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
      },
      { threshold: 0.6 },
    )
    io.observe(node)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      node.textContent = value.toFixed(decimals) + suffix
    }
  }, [value, suffix, decimals, reduced])

  return (
    <div className="num">
      <b ref={el}>
        {value.toFixed(decimals)}
        {suffix}
      </b>
      <span>{label}</span>
    </div>
  )
}

export default function Profile({ reduced }) {
  const current = timeline[timeline.length - 1]
  return (
    <Scene id="profile">
      <div className="copy">
        <p className="eyebrow mono rv">
          <b>01</b> Model card
        </p>
        <Heading className="rv">Four years in, leading the build.</Heading>
        <Glass tilt reveal>
          <PaneHeader left={`kishan-panchal · v${parseInt(identity.experience, 10)}.x`} right="stable" accent />
          <div className="pane-b">
            <dl className="kv">
              <dt>role</dt>
              <dd>{current.growth}</dd>
              <dt>focus</dt>
              <dd>{identity.focus}</dd>
              <dt>region</dt>
              <dd>
                {identity.location.split(',')[0]}, India · {identity.timezone.split('·')[1].trim()}
              </dd>
              <dt>status</dt>
              <dd className="acc">open to opportunities</dd>
            </dl>
            <div className="nums">
              {stats.map((s) => (
                <Stat key={s.label} {...s} reduced={reduced} />
              ))}
            </div>
          </div>
        </Glass>
      </div>
    </Scene>
  )
}
