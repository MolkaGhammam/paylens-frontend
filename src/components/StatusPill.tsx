import type { ReactNode } from 'react'
import './StatusPill.css'

export type PillTone = 'ready' | 'attention' | 'neutral' | 'strong' | 'admin'

/** A small rounded label. Ready is lavender and blue; "to fix" is warm; never green. */
export function StatusPill({ tone, children }: { tone: PillTone; children: ReactNode }) {
  return <span className={`pill pill--${tone}`}>{children}</span>
}
