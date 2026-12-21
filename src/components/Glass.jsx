/**
 * Frosted glass pane. The cursor spotlight and tilt are driven by one
 * document-level listener (see useGlassPointer) through CSS variables.
 */
export default function Glass({ className = '', tilt = false, reveal = false, children, ...rest }) {
  const cls = ['glass', tilt && 'tilt', reveal && 'rv', className].filter(Boolean).join(' ')
  return (
    <div className={cls} {...rest}>
      {children}
    </div>
  )
}

export function PaneHeader({ left, right, accent = false }) {
  return (
    <div className="pane-h mono">
      <span>{left}</span>
      <span className={accent ? 'acc' : undefined}>{right}</span>
    </div>
  )
}
