import { useEffect, useRef } from 'react'
import Glass, { PaneHeader } from '../Glass'
import Scene from '../Scene'
import { hero, identity } from '../../data/content'
import { nav } from '../../engine/scroll'

/** Types the hero answer out after the load sequence has finished. */
function useStream(text, reduced) {
  const el = useRef(null)
  useEffect(() => {
    const node = el.current
    if (!node || reduced) return
    node.textContent = ''
    const caret = document.createElement('span')
    caret.className = 'caret'
    let i = 0
    let timer = setTimeout(function run() {
      i += 2
      node.textContent = text.slice(0, i)
      node.appendChild(caret)
      if (i < text.length) timer = setTimeout(run, 22)
    }, 2900)
    return () => {
      clearTimeout(timer)
      node.textContent = text
    }
  }, [text, reduced])
  return el
}

export default function Core({ reduced }) {
  const stream = useStream(hero.answer, reduced)
  const [first, ...rest] = identity.name.split(' ')
  const jump = (id) => (e) => {
    e.preventDefault()
    nav.go(id)
  }

  return (
    <Scene id="core" layout="L">
      <div className="copy">
        <p className="eyebrow mono">
          <b>00</b> {hero.eyebrow}
        </p>
        <h1>
          <span>{first}</span>
          <span className="thin">{rest.join(' ')}</span>
        </h1>
        <p className="lede">{identity.tagline}</p>
        <Glass className="term">
          <PaneHeader left="session · profile.run" right="live" accent />
          <div className="pane-b">
            <div className="q">{hero.query}</div>
            <div ref={stream} aria-live="polite">
              {hero.answer}
            </div>
          </div>
        </Glass>
        <div className="cta">
          <a className="btn pri" href="#kairos" onClick={jump('kairos')}>
            Open featured run
          </a>
          <a className="btn" href={identity.resume} download>
            Download CV
          </a>
        </div>
        <div className="hint mono">
          <i aria-hidden="true" />
          Scroll. The form reshapes for every scene.
        </div>
      </div>
    </Scene>
  )
}
