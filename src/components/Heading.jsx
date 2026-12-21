import { Fragment } from 'react'

/**
 * Section headline, split into words so each one can rise from behind a mask
 * as the headline scrolls into view (see `h2 .w` in globals.css).
 */
export default function Heading({ children, className }) {
  const words = String(children).trim().split(/\s+/)
  return (
    <h2 className={className}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="w">
            <span style={{ '--i': i }}>{word}</span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </h2>
  )
}
