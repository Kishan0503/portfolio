import { useRef, useState } from 'react'
import Heading from '../Heading'
import Scene from '../Scene'
import { identity, socials } from '../../data/content'

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

const icons = {
  mail: (
    <g {...stroke}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.5 7.5 8.5 6 8.5-6" />
    </g>
  ),
  copy: (
    <g {...stroke}>
      <rect x="9" y="9" width="11" height="11" rx="2.5" />
      <path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" />
    </g>
  ),
  check: <path {...stroke} strokeWidth="2" d="m5 12.5 4.5 4.5L19 7.5" />,
  download: (
    <g {...stroke}>
      <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5" />
      <path d="M4.5 17.5v1A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-1" />
    </g>
  ),
  phone: (
    <path
      {...stroke}
      d="M8.4 4H6a2 2 0 0 0-2 2.1c.5 7.3 6.6 13.4 13.9 13.9a2 2 0 0 0 2.1-2v-2.4a1 1 0 0 0-.7-.95l-3.6-1.2a1 1 0 0 0-1.05.3l-1.45 1.65a11 11 0 0 1-4.6-4.6l1.65-1.45a1 1 0 0 0 .3-1.05L9.35 4.7A1 1 0 0 0 8.4 4Z"
    />
  ),
  github: (
    <path
      fill="currentColor"
      transform="scale(1.5)"
      d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
    />
  ),
  linkedin: (
    <path
      fill="currentColor"
      d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.6h.06c.53-1 1.83-1.9 3.76-1.9 4.02 0 4.76 2.5 4.76 5.9V21h-4v-4.9c0-1.3-.03-2.9-1.8-2.9-1.8 0-2.08 1.37-2.08 2.8V21h-4V9.75Z"
    />
  ),
}

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      {icons[name]}
    </svg>
  )
}

export default function Contact() {
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  const timer = useRef(0)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(socials.email)
      setCopied(true)
      setFailed(false)
    } catch {
      setFailed(true)
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setCopied(false)
      setFailed(false)
    }, 2200)
  }
  const copyTip = copied ? 'Copied' : failed ? 'Copy failed' : 'Copy email address'

  return (
    <Scene id="contact" wide className="end">
      <div className="copy">
        <p className="eyebrow mono rv">
          <b>08</b> Deploy
        </p>
        <Heading className="rv">Need a backend that thinks? Let's talk.</Heading>
        <div className="icons rv">
          <a className="ico pri" href={`mailto:${socials.email}`} aria-label={`Email ${socials.email}`} data-tip="Email me">
            <Icon name="mail" />
          </a>
          <button className="ico" type="button" onClick={copy} aria-label={copyTip} data-tip={copyTip}>
            <Icon name={copied ? 'check' : 'copy'} />
          </button>
          <a className="ico" href={`tel:${socials.phone.replace(/\s/g, '')}`} aria-label={`Call ${socials.phone}`} data-tip="Call me">
            <Icon name="phone" />
          </a>
          <a className="ico" href={identity.resume} download aria-label="Download CV" data-tip="Download CV">
            <Icon name="download" />
          </a>
          <a className="ico" href={socials.github} target="_blank" rel="noreferrer" aria-label="GitHub" data-tip="GitHub">
            <Icon name="github" />
          </a>
          <a className="ico" href={socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" data-tip="LinkedIn">
            <Icon name="linkedin" />
          </a>
        </div>
        <span className="sr" aria-live="polite">
          {copied ? 'Email address copied' : failed ? 'Copy failed' : ''}
        </span>
        <div className="foot mono">
          <span>{identity.name}</span>
          <span>
            {identity.location.split(',')[0]}, India · {identity.timezone}
          </span>
        </div>
      </div>
    </Scene>
  )
}
