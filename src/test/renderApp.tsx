import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { PEOPLE, type Person } from '../fixtures/people'
import { AppRoutes } from '../routes'
import { SessionProvider } from '../session/SessionContext'

export function person(id: Person['id']): Person {
  return PEOPLE.find((p) => p.id === id)!
}

/** Renders the real routes at a path, optionally already signed in as one of the demo people. */
export function renderApp(path: string, signedInAs?: Person['id']) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <SessionProvider initial={signedInAs ? person(signedInAs) : null}>
        <AppRoutes />
      </SessionProvider>
    </MemoryRouter>,
  )
}
