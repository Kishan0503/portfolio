import Glass, { PaneHeader } from '../Glass'
import Heading from '../Heading'
import Scene from '../Scene'
import { skills } from '../../data/content'

export default function Tools() {
  // The two primary groups get a pane each; the rest share one.
  const primary = skills.filter((s) => s.primary)
  const rest = skills.filter((s) => !s.primary)
  const panes = [
    ...primary.map((s) => ({ name: s.category, level: 'primary', items: s.items })),
    { name: rest.map((s) => s.category).join(' · '), level: 'core', items: rest.flatMap((s) => s.items) },
  ]

  return (
    <Scene id="tools" wide>
      <div className="copy">
        <p className="eyebrow mono rv">
          <b>02</b> Tool registry
        </p>
        <Heading className="rv">The stack behind the work.</Heading>
        <div className="grid">
        {panes.map((pane) => (
          <Glass key={pane.name} className="card" reveal>
            <PaneHeader left={pane.name} right={pane.level} accent={pane.level === 'primary'} />
            <div className="pane-b">
              <div className="tags">
                {pane.items.map((item) => (
                  <span className="tag" key={item}>
                    {item}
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
