import { useEffect, useState } from 'react'

/** The window width, kept up to date. Used for the phone layout of the payslip. */
export function useViewportWidth(): number {
  const [width, setWidth] = useState(() => window.innerWidth)
  useEffect(() => {
    const update = () => setWidth(window.innerWidth)
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return width
}

export const PHONE_MAX_WIDTH = 520
