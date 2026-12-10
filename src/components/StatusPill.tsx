import type { ReactNode } from 'react'
import './StatusPill.css'

export type PillTone = 'ready' | 'attention' | 'neutral' | 'strong' | 'admin'

export function StatusPill({ tone, children }: { tone: PillTone; children: ReactNode }) {
  return <span className={`pill pill--${tone}`}>{children}</span>
}
