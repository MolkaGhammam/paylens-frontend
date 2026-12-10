import type { ReactNode } from 'react'
import { doorStuds } from './doorStuds'
import './Door.css'

interface Props {
  width: number
  height: number
  /** Distance from the top of the door to the text block. */
  textTop: number
  tone?: 'blue' | 'muted' | 'admin'
  /** The phone payslip uses a slightly tighter stud pattern. */
  compact?: boolean
  children: ReactNode
}

/** The big blue studded door. It appears on four screens only: Welcome, Sign in, Payslip, Run. */
export function Door({ width, height, textTop, tone = 'blue', compact = false, children }: Props) {
  const studs = doorStuds(width, height, compact)
  return (
    <div
      className={`door door--${tone}`}
      style={{ width, height, borderRadius: `${width / 2}px ${width / 2}px 10px 10px` }}
    >
      <svg
        aria-hidden="true"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="door__studs"
        data-testid="door-studs"
      >
        {studs.map((stud, index) => (
          <circle key={index} cx={stud.x.toFixed(1)} cy={stud.y.toFixed(1)} r="4" />
        ))}
      </svg>
      <div className="door__text" style={{ top: textTop }}>
        {children}
      </div>
    </div>
  )
}
