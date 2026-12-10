import type { ReactNode } from 'react'
import { Header } from './Header'
import './AppShell.css'

export function AppShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="shell">
      <Header />
      <main className={wide ? 'shell__main shell__main--wide' : 'shell__main'}>{children}</main>
    </div>
  )
}
