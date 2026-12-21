import { useRef } from 'react'
import { scenes } from '../data/content'
import useReveal from '../hooks/useReveal'

/**
 * One full-height scene. It carries its particle form's two colours as
 * --acc / --acc2 so the headings and highlights inside take the colour of the
 * form behind them, and it replays its reveal each time it scrolls into view.
 *
 * layout: 'L' copy on the left (hero), 'C' copy centred over the form.
 */
export default function Scene({ id, layout = 'C', wide = false, className = '', children }) {
  const el = useRef(null)
  useReveal(el)
  const scene = scenes.find((s) => s.id === id)
  const cls = ['scene', layout, wide && 'wide', className].filter(Boolean).join(' ')
  return (
    <section ref={el} className={cls} id={id} style={{ '--acc': scene.a, '--acc2': scene.b }}>
      {children}
    </section>
  )
}
