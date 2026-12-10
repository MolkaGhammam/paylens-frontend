import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { api, token } from '../api'
import { HOME_BY_ROLE, type Person, type Role } from './types'

interface Session {
  person: Person | null
  /** False while a saved token is being checked, so a reload does not flash the sign-in page. */
  ready: boolean
  signIn: (username: string, password: string) => Promise<Person>
  signOut: () => void
}

const SessionContext = createContext<Session | null>(null)

export function SessionProvider({
  initial = null,
  children,
}: {
  initial?: Person | null
  children: ReactNode
}) {
  const [person, setPerson] = useState<Person | null>(initial)
  const [ready, setReady] = useState(initial !== null || !token.get())

  useEffect(() => {
    if (ready) return
    api<Person>('/api/me')
      .then(setPerson)
      .catch(() => token.clear())
      .finally(() => setReady(true))
  }, [ready])

  const value = useMemo<Session>(
    () => ({
      person,
      ready,
      signIn: async (username, password) => {
        const { token: jwt, user } = await api<{ token: string; user: Person }>('/api/auth/login', {
          body: { username, password },
        })
        token.set(jwt)
        setPerson(user)
        return user
      },
      signOut: () => {
        token.clear()
        setPerson(null)
      },
    }),
    [person, ready],
  )
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSession(): Session {
  const session = useContext(SessionContext)
  if (!session) throw new Error('useSession must be used inside SessionProvider')
  return session
}

export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { person, ready } = useSession()
  if (!ready) return null
  if (!person) return <Navigate to="/sign-in" replace />
  if (person.role !== role) return <Navigate to={HOME_BY_ROLE[person.role]} replace />
  return children
}
