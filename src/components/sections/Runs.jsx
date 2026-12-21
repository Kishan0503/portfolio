import Glass, { PaneHeader } from '../Glass'
import Heading from '../Heading'
import Scene from '../Scene'
import { timeline } from '../../data/content'

export default function Runs() {
  const runs = [...timeline].reverse() // newest first
  return (
    <Scene id="runs" wide>
      <div className="copy">
        <p className="eyebrow mono rv">
          <b>04</b> Run history
        </p>
        <Heading className="rv">{runs.length === 2 ? 'Two companies, two promotions.' : 'Every run, promoted.'}</Heading>
        <div className="runs">
          {runs.map((run) => {
            const live = /present/i.test(run.period)
            return (
              <Glass key={run.company} className="run" tilt reveal>
                <PaneHeader left={run.period} right={live ? 'running' : 'completed'} accent={live} />
                <div className="pane-b">
                  <h3>{run.company.replace(/\s*Pvt\. Ltd\.$/, '')}</h3>
                  <span className="pill">{run.growth}</span>
                  <p className="mute">{run.highlight}</p>
                </div>
              </Glass>
            )
          })}
        </div>
      </div>
    </Scene>
  )
}
