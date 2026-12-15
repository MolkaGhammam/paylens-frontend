import { useEffect, useState } from 'react'
import { api, ApiError } from './api'

interface Loaded<T> {
  path: string
  data?: T
  error?: ApiError
}

/** Reads one resource. Until it arrives both fields are undefined, so screens keep their layout. */
export function useApi<T>(path: string): { data?: T; error?: ApiError } {
  const [loaded, setLoaded] = useState<Loaded<T>>({ path: '' })
  useEffect(() => {
    let current = true
    api<T>(path).then(
      (data) => current && setLoaded({ path, data }),
      (error: unknown) =>
        current && setLoaded({ path, error: error instanceof ApiError ? error : new ApiError(0, 'UNKNOWN') }),
    )
    return () => {
      current = false
    }
  }, [path])
  return loaded.path === path ? loaded : {}
}
