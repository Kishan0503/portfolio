import { useEffect, useMemo, useRef, useState } from 'react'
import { scenes } from '../data/content'
import { nav } from '../engine/scroll'

/** "Jump to" command palette. Ctrl/Cmd+K toggles it, Enter takes the first match. */
export default function Palette({ open, setOpen }) {
  const [query, setQuery] = useState('')
  const input = useRef(null)

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    return scenes.filter((s) => `${s.label} ${s.form} ${s.id}`.toLowerCase().includes(q))
  }, [query])

  const jump = (id) => {
    setOpen(false)
    nav.go(id)
  }

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((v) => !v)
      } else if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [setOpen])

  useEffect(() => {
    if (!open) return
    setQuery('')
    input.current?.focus()
  }, [open])

  return (
    <div
      className={`pal${open ? ' open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Jump to section"
      onClick={(e) => e.target === e.currentTarget && setOpen(false)}
    >
      <div className="glass">
        <input
          ref={input}
          type="text"
          value={query}
          placeholder="Jump to a section…"
          autoComplete="off"
          aria-label="Filter sections"
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && matches[0] && jump(matches[0].id)}
        />
        <ul data-lenis-prevent>
          {matches.map((s, i) => (
            <li key={s.id}>
              <button type="button" className={i === 0 ? 'first' : undefined} onClick={() => jump(s.id)}>
                <span>{s.label}</span>
                <span className="mono mute">{s.form}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
