import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { HOME_BY_ROLE, type Person, type Role } from '../fixtures/people'

interface Session {
  person: Person | null
  signIn: (person: Person) => void
  signOut: () => void
}

const SessionContext = createContext<Session | null>(null)

/**
 * Phase 0 session: the signed-in person lives in memory only. There is no password check and
 * nothing is stored. Real authentication arrives with US-01 in Phase 1.
 */
export function SessionProvider({ initial = null, children }: { initial?: Person | null; children: ReactNode }) {
  const [person, setPerson] = useState<Person | null>(initial)
  const value = useMemo<Session>(
    () => ({ person, signIn: setPerson, signOut: () => setPerson(null) }),
    [person],
  )
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSession(): Session {
  const session = useContext(SessionContext)
  if (!session) throw new Error('useSession must be used inside SessionProvider')
  return session
}

/** Lets a route through only for one role. Anyone else is sent to sign in, or to their own home. */
export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { person } = useSession()
  if (!person) return <Navigate to="/sign-in" replace />
  if (person.role !== role) return <Navigate to={HOME_BY_ROLE[person.role]} replace />
  return children
}
