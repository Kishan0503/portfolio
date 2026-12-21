import { useEffect, useRef, useState } from 'react'
import Glass from '../Glass'
import Heading from '../Heading'
import Scene from '../Scene'
import { chatbot } from '../../data/content'

/**
 * Scripted assistant: preset questions, preset answers. A short "typing"
 * pause, then the answer streams in word by word.
 */
export default function Chat({ reduced }) {
  const [messages, setMessages] = useState([{ role: 'bot', text: chatbot.intro }])
  const [busy, setBusy] = useState(false)
  const log = useRef(null)
  const timers = useRef([])

  useEffect(() => {
    const el = log.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const ask = ({ q, a }) => {
    if (busy) return
    if (reduced) {
      setMessages((m) => [...m, { role: 'me', text: q }, { role: 'bot', text: a }])
      return
    }
    setBusy(true)
    setMessages((m) => [...m, { role: 'me', text: q }, { role: 'bot', text: '', typing: true }])
    const words = a.split(' ')
    let i = 0
    const step = () => {
      i++
      const text = words.slice(0, i).join(' ')
      setMessages((m) => [...m.slice(0, -1), { role: 'bot', text }])
      if (i < words.length) timers.current.push(setTimeout(step, 34))
      else setBusy(false)
    }
    timers.current.push(setTimeout(step, 750))
  }

  return (
    <Scene id="chat">
      <div className="copy">
        <p className="eyebrow mono rv">
          <b>07</b> Assistant · scripted
        </p>
        <Heading className="rv">Ask about the work.</Heading>
        <Glass className="chat" reveal>
          <div className="pane-h mono">
            <span>answers from Kishan's CV</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span className="dot" aria-hidden="true" />
              ready
            </span>
          </div>
          <div className="log" ref={log} aria-live="polite" data-lenis-prevent>
            {messages.map((m, i) => (
              <div className={`msg ${m.role}`} key={i}>
                {m.typing ? (
                  <span className="typing" aria-label="Typing">
                    <i />
                    <i />
                    <i />
                  </span>
                ) : (
                  m.text
                )}
              </div>
            ))}
          </div>
          <div className="asks">
            {chatbot.qa.map((pair) => (
              <button type="button" className="ask" key={pair.q} onClick={() => ask(pair)}>
                {pair.q}
              </button>
            ))}
          </div>
        </Glass>
      </div>
    </Scene>
  )
}
