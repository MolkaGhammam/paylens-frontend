import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { PEOPLE, type DemoPerson } from '../fixtures/people'
import { AppRoutes } from '../routes'
import { SessionProvider } from '../session/SessionContext'

export function person(id: DemoPerson['id']): DemoPerson {
  return PEOPLE.find((p) => p.id === id)!
}

export function renderApp(path: string, signedInAs?: DemoPerson['id']) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <SessionProvider initial={signedInAs ? person(signedInAs) : null}>
        <AppRoutes />
      </SessionProvider>
    </MemoryRouter>,
  )
}
