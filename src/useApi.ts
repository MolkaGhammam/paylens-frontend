import { useCallback, useEffect, useState } from 'react'
import { api, ApiError } from './api'

interface Loaded<T> {
  path: string
  data?: T
  error?: ApiError
}

/**
 * Reads one resource. Until it arrives both fields are undefined, so screens keep their layout;
 * on reload the last data stays on screen until the new data arrives. A null path reads nothing.
 */
export function useApi<T>(path: string | null): { data?: T; error?: ApiError; reload: () => void } {
  const [loaded, setLoaded] = useState<Loaded<T>>({ path: '' })
  const [version, setVersion] = useState(0)
  useEffect(() => {
    if (path === null) return
    let current = true
    api<T>(path).then(
      (data) => current && setLoaded({ path, data }),
      (error: unknown) =>
        current && setLoaded({ path, error: error instanceof ApiError ? error : new ApiError(0, 'UNKNOWN') }),
    )
    return () => {
      current = false
    }
  }, [path, version])
  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return path !== null && loaded.path === path ? { ...loaded, reload } : { reload }
}
