import { useEffect, useState } from 'react'
import { scenes } from '../data/content'
import { nav } from '../engine/scroll'

const clockFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
})

function useClock() {
  const [time, setTime] = useState(() => clockFormat.format(new Date()))
  useEffect(() => {
    const id = setInterval(() => setTime(clockFormat.format(new Date())), 30000)
    return () => clearInterval(id)
  }, [])
  return time
}

/**
 * The workspace frame around the scenes: top bar, section rail and
 * scroll progress. The progress element is updated directly by App on every
 * scroll, so it carries an id.
 */
export default function Shell({ active, onOpenPalette }) {
  const time = useClock()
  const jump = (id) => (e) => {
    e.preventDefault()
    nav.go(id)
  }

  return (
    <>
      <div className="prog" id="prog" aria-hidden="true" />

      <header className="bar">
        <div className="crumb mono">
          <b>KP</b>
          <span className="mute">/</span>
          <span>workspace</span>
          <span className="mute">/</span>
          <span className="acc">{active}</span>
        </div>
        <div className="status mono">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <span className="dot" aria-hidden="true" />
            available
          </span>
          <span className="clock mute">Ahmedabad {time}</span>
          <button className="kbd jump mono" type="button" aria-haspopup="dialog" onClick={onOpenPalette}>
            Jump <span className="mute">Ctrl K</span>
          </button>
        </div>
      </header>

      <nav className="rail mono" aria-label="Sections">
        {scenes.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-label={s.label}
            className={s.id === active ? 'on' : undefined}
            onClick={jump(s.id)}
          >
            <span>{s.label}</span>
            <i />
          </a>
        ))}
      </nav>

    </>
  )
}
