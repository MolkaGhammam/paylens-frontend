const TOKEN_KEY = 'paylens.token'

export const token = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (value: string) => sessionStorage.setItem(TOKEN_KEY, value),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    /** The people an error is about, when the API names them (NEGATIVE_NET). */
    readonly employees: string[] = [],
  ) {
    super(code)
  }
}

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const jwt = token.get()
  const response = await fetch(path, {
    method: init.method ?? (init.body ? 'POST' : 'GET'),
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}),
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
  })
  if (!response.ok) {
    const problem = (await response.json().catch(() => ({}))) as {
      code?: string
      employees?: { fullName: string }[]
    }
    throw new ApiError(
      response.status,
      problem.code ?? 'UNKNOWN',
      problem.employees?.map((e) => e.fullName),
    )
  }
  return response.json() as Promise<T>
}
