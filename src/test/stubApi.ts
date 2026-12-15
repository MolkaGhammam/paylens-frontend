import { vi } from 'vitest'

type Reply = { status?: number; body: unknown }
type Handler = Reply | ((body: unknown) => Reply)

/** Stubs fetch with replies keyed by "METHOD /path". Returns the mock to inspect calls. */
export function stubApi(routes: Record<string, Handler>) {
  const fetchMock = vi.fn(async (path: string, init?: RequestInit) => {
    const key = `${init?.method ?? 'GET'} ${path}`
    const handler = routes[key]
    if (!handler) return Response.json({ code: 'NOT_STUBBED' }, { status: 500 })
    const body = init?.body ? JSON.parse(String(init.body)) : undefined
    const reply = typeof handler === 'function' ? handler(body) : handler
    return Response.json(reply.body, { status: reply.status ?? 200 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
