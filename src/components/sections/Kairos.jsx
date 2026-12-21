import Glass, { PaneHeader } from '../Glass'
import Heading from '../Heading'
import Scene from '../Scene'
import { featuredProject } from '../../data/content'

export default function Kairos() {
  const p = featuredProject
  return (
    <Scene id="kairos">
      <div className="copy">
        <p className="eyebrow mono rv">
          <b>05</b> Featured run · {p.role}
        </p>
        <Heading className="rv">{p.name}</Heading>
        <p className="lede rv">{p.tagline}</p>
        <Glass reveal>
          <PaneHeader left="one platform · 12+ services" right="active" accent />
          <div className="pane-b">
            <ul className="checks">
              {p.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <div className="tags" style={{ marginTop: 16 }}>
              {p.stack.map((s) => (
                <span className="tag" key={s}>
                  {s}
                </span>
              ))}
            </div>
          </div>
        </Glass>
      </div>
    </Scene>
  )
}
