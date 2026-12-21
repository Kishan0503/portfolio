import { useRef } from 'react'
import Heading from '../Heading'
import useReveal from '../../hooks/useReveal'
import { pipeline, scenes } from '../../data/content'

const scene = scenes.find((s) => s.id === 'pipeline')

/**
 * Pinned scene: the section is several screens tall and its content sticks
 * in place while App advances `step` from the scroll position. The progress
 * track (#track) is driven directly by App.
 */
export default function Pipeline({ step }) {
  const el = useRef(null)
  useReveal(el)
  return (
    <section ref={el} className="pipe" id="pipeline" style={{ '--acc': scene.a, '--acc2': scene.b }}>
      <div className="pin">
        <div className="copy">
          <p className="eyebrow mono">
            <b>03</b> The stack as one request
          </p>
          <Heading>One request, through the whole stack.</Heading>
          <div className="track" aria-hidden="true">
            <i id="track" />
          </div>
          <ol className="pipe-list">
            {pipeline.map((item, i) => (
              <li key={item.title} className={i === step ? 'on' : undefined}>
                <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                <b>{item.title}</b>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
