import Glass, { PaneHeader } from '../Glass'
import Heading from '../Heading'
import Scene from '../Scene'
import { projects } from '../../data/content'

export default function Agents() {
  return (
    <Scene id="agents" wide>
      <div className="copy">
        <p className="eyebrow mono rv">
          <b>06</b> More runs
        </p>
        <Heading className="rv">{projects.length === 3 ? 'Three more worth a look.' : 'More worth a look.'}</Heading>
        <div className="grid">
          {projects.map((p) => (
            <Glass key={p.name} className="card" tilt reveal>
              <PaneHeader left={p.tag} right={p.role} />
              <div className="pane-b">
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <div className="tags">
                  {p.stack.map((s) => (
                    <span className="tag" key={s}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </Glass>
          ))}
        </div>
      </div>
    </Scene>
  )
}
